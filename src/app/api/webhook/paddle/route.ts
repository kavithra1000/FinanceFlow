import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { projectPaddleEvent } from "@/lib/paddle-sync";
import {
  getPaddleEnvironment,
  MAX_PADDLE_WEBHOOK_BYTES,
  parsePaddleEvent,
  verifyPaddleSignature,
} from "@/lib/paddle-webhook";

function isUniqueConstraintError(error: unknown): boolean {
  return (
    error !== null &&
    typeof error === "object" &&
    "code" in error &&
    (error as { code?: unknown }).code === "P2002"
  );
}

export async function POST(req: NextRequest) {
  const requestId = randomUUID();
  const headers = { "Cache-Control": "no-store", "X-Request-ID": requestId };

  try {
    const secret = process.env.PADDLE_WEBHOOK_SECRET?.trim() ?? "";
    if (!secret) {
      console.error("paddle.webhook_unconfigured", { requestId });
      return NextResponse.json(
        { code: "WEBHOOK_UNCONFIGURED", requestId },
        { status: 503, headers },
      );
    }

    const declaredLength = Number(req.headers.get("content-length"));
    if (Number.isFinite(declaredLength) && declaredLength > MAX_PADDLE_WEBHOOK_BYTES) {
      return NextResponse.json({ code: "PAYLOAD_TOO_LARGE", requestId }, { status: 413, headers });
    }

    const rawBody = await req.text();
    if (Buffer.byteLength(rawBody, "utf8") > MAX_PADDLE_WEBHOOK_BYTES) {
      return NextResponse.json({ code: "PAYLOAD_TOO_LARGE", requestId }, { status: 413, headers });
    }

    const signatureHeader = req.headers.get("paddle-signature");
    if (!verifyPaddleSignature(rawBody, signatureHeader, secret)) {
      return NextResponse.json({ code: "INVALID_SIGNATURE", requestId }, { status: 401, headers });
    }

    const event = parsePaddleEvent(rawBody);
    if (!event) {
      return NextResponse.json({ code: "INVALID_EVENT", requestId }, { status: 400, headers });
    }

    const environment = getPaddleEnvironment();

    try {
      const outcome = await db.$transaction(async (tx) => {
        await tx.billingEvent.create({
          data: {
            environment,
            eventId: event.eventId,
            eventType: event.eventType,
            occurredAt: event.occurredAt,
            entityId: event.entityId,
            processingStatus: "pending",
          },
        });
        return projectPaddleEvent(tx, event, environment);
      });

      return NextResponse.json(
        { ok: true, status: outcome.status, requestId },
        { status: 200, headers },
      );
    } catch (error) {
      if (isUniqueConstraintError(error)) {
        return NextResponse.json(
          { ok: true, duplicate: true, requestId },
          { status: 200, headers },
        );
      }
      console.error("paddle.webhook_persist_failed", {
        requestId,
        eventType: event.eventType,
      });
      return NextResponse.json({ code: "PERSISTENCE_FAILED", requestId }, { status: 500, headers });
    }
  } catch {
    console.error("paddle.webhook_failed", { requestId });
    return NextResponse.json({ code: "WEBHOOK_FAILED", requestId }, { status: 500, headers });
  }
}
