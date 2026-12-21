// src/app/api/convert/route.ts
import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { processFilesBatch } from "@/services/batch-processor";
import { auth, clerkClient } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import type { ConversionSummary } from "@/types/conversion";
import { pdfUploadFailure } from "@/lib/pdf-upload-limits";
import { realConversionEnabled } from "@/lib/conversion-config";
import { readPdfUpload } from "./read-pdf-upload";

const MAX_FREE_FILES = 5;

async function releaseFreeQuota(userId: string, count: number) {
  if (count <= 0) return;
  await db.userUsage.updateMany({
    where: { userId, filesProcessed: { gte: count } },
    data: { filesProcessed: { decrement: count } },
  });
}

export async function POST(req: NextRequest) {
  const requestId = randomUUID();
  const headers = {
    "Cache-Control": "no-store",
    "X-Request-ID": requestId,
  };
  const failure = (status: number, code: string, error: string) =>
    NextResponse.json({ code, error, requestId }, { status, headers });

  try {
    const { userId } = await auth();
    if (!userId) {
      return failure(401, "AUTH_REQUIRED", "Sign in to convert statements.");
    }

    if (!realConversionEnabled()) {
      return failure(503, "CONVERSION_DISABLED", "Statement conversion is currently disabled.");
    }

    const upload = await readPdfUpload(req);
    if (upload.code) {
      const { status, code, message } = pdfUploadFailure(upload.code);
      return failure(status, code, message);
    }
    const { files } = upload;

    const client = await clerkClient();
    const user = await client.users.getUser(userId);
    const isPro = user.publicMetadata?.isPro === true;

    let reservedFreeFiles = 0;
    if (!isPro) {
      await db.userUsage.upsert({
        where: { userId },
        create: { userId, filesProcessed: 0 },
        update: {},
      });

      const reservation = await db.userUsage.updateMany({
        where: { userId, filesProcessed: { lte: MAX_FREE_FILES - files.length } },
        data: { filesProcessed: { increment: files.length } },
      });

      if (reservation.count === 0) {
        const usage = await db.userUsage.findUnique({ where: { userId } });
        const remaining = Math.max(0, MAX_FREE_FILES - (usage?.filesProcessed ?? MAX_FREE_FILES));
        return failure(
          403,
          "FREE_LIMIT_EXCEEDED",
          remaining > 0
            ? `Your free allowance has room for ${remaining} more ${remaining === 1 ? "PDF" : "PDFs"}. Remove files and try again.`
            : "You've used all your free conversions.",
        );
      }
      reservedFreeFiles = files.length;
    }

    let success: Awaited<ReturnType<typeof processFilesBatch>>["success"];
    let failed: Awaited<ReturnType<typeof processFilesBatch>>["failed"];
    try {
      ({ success, failed } = await processFilesBatch(files));
    } catch (error) {
      if (reservedFreeFiles > 0) {
        await releaseFreeQuota(userId, reservedFreeFiles).catch(() => {});
      }
      throw error;
    }

    for (const { code, fileNumber } of failed) {
      console.warn("conversion.file_failed", { requestId, code, fileNumber });
    }

    // Refund quota for files that failed to convert.
    if (reservedFreeFiles > 0 && failed.length > 0) {
      await releaseFreeQuota(userId, Math.min(reservedFreeFiles, failed.length));
    }

    // Return the JSON response for UI preview
    const summary: ConversionSummary = {
      requestId,
      successCount: files.length - failed.length,
      failedCount: failed.length,
      failedFiles: failed,
    };
    return NextResponse.json({ transactions: success, summary }, { headers });
  } catch {
    const code = "CONVERSION_FAILED";
    console.error("conversion.request_failed", { requestId, code });
    return failure(500, code, "We couldn't process your files. Please try again.");
  }
}
