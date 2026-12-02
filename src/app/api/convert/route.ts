// src/app/api/convert/route.ts
import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { processFilesBatch } from "@/services/batch-processor";
import { auth, clerkClient } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import type { ConversionSummary } from "@/types/conversion";
import { pdfUploadFailure } from "@/lib/pdf-upload-limits";
import { readPdfUpload } from "./read-pdf-upload";

export async function POST(req: NextRequest) {
  const requestId = randomUUID();
  const headers = { "X-Request-ID": requestId };
  const failure = (status: number, code: string, error: string) =>
    NextResponse.json({ code, error, requestId }, { status, headers });

  try {
    const { userId } = await auth();
    if (!userId) {
      return failure(401, "AUTH_REQUIRED", "Sign in to convert statements.");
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

    // Rate Limiting Logic for Free Users
    if (!isPro) {
      let usage = await db.userUsage.findUnique({ where: { userId } });
      if (!usage) {
        usage = await db.userUsage.create({ data: { userId, filesProcessed: 0 } });
      }

      const MAX_FREE_FILES = 5;
      if (usage.filesProcessed + files.length > MAX_FREE_FILES) {
        const remaining = MAX_FREE_FILES - usage.filesProcessed;
        return failure(
          403,
          "FREE_LIMIT_EXCEEDED",
          remaining > 0
            ? `Your free allowance has room for ${remaining} more ${remaining === 1 ? "PDF" : "PDFs"}. Remove files and try again.`
            : "You've used all your free conversions.",
        );
      }
    }

    // Process the files and get success/failure data
    const { success, failed } = await processFilesBatch(files);
    for (const { code, fileNumber } of failed) {
      console.warn("conversion.file_failed", { requestId, code, fileNumber });
    }

    // Update usage
    if (!isPro) {
      await db.userUsage.update({
        where: { userId },
        data: { filesProcessed: { increment: files.length } },
      });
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
