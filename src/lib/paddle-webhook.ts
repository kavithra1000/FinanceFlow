import { createHmac, timingSafeEqual } from "node:crypto";

export const PADDLE_SIGNATURE_MAX_AGE_SECONDS = 300;
export const MAX_PADDLE_WEBHOOK_BYTES = 256_000;

export type PaddleEnvironment = "sandbox" | "production";

export function getPaddleEnvironment(): PaddleEnvironment {
  return process.env.PADDLE_ENV === "production" ? "production" : "sandbox";
}

/**
 * Verifies Paddle's `Paddle-Signature` header (`ts=<unix>;h1=<hex>`)
 * against the raw request body and enforces a replay timestamp window.
 */
export function verifyPaddleSignature(
  rawBody: string,
  signatureHeader: string | null,
  secret: string,
  nowSeconds = Math.floor(Date.now() / 1000),
): boolean {
  if (!signatureHeader || !secret) return false;

  let timestampRaw = "";
  const signatures: string[] = [];

  for (const part of signatureHeader.split(";")) {
    const [key, value] = part.split("=", 2).map((segment) => segment.trim());
    if (key === "ts" && value) timestampRaw = value;
    if (key === "h1" && value) signatures.push(value);
  }

  if (!timestampRaw || signatures.length === 0) return false;
  if (!/^\d+$/.test(timestampRaw)) return false;

  const timestamp = Number.parseInt(timestampRaw, 10);
  if (!Number.isFinite(timestamp)) return false;
  if (Math.abs(nowSeconds - timestamp) > PADDLE_SIGNATURE_MAX_AGE_SECONDS) {
    return false;
  }

  const signedPayload = `${timestampRaw}:${rawBody}`;
  const expectedHex = createHmac("sha256", secret).update(signedPayload, "utf8").digest("hex");
  const expectedBytes = Buffer.from(expectedHex, "hex");

  return signatures.some((candidate) => {
    if (!/^[a-f0-9]+$/i.test(candidate)) return false;
    const candidateBytes = Buffer.from(candidate, "hex");
    if (candidateBytes.length !== expectedBytes.length) return false;
    return timingSafeEqual(candidateBytes, expectedBytes);
  });
}

export interface ParsedPaddleEvent {
  eventId: string;
  eventType: string;
  occurredAt: Date;
  entityId: string | null;
  data: Record<string, unknown> | null;
}

export function parsePaddleEvent(rawBody: string): ParsedPaddleEvent | null {
  let payload: unknown;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return null;
  }

  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return null;
  }

  const record = payload as Record<string, unknown>;
  const eventId = typeof record.event_id === "string" ? record.event_id.trim() : "";
  const eventType = typeof record.event_type === "string" ? record.event_type.trim() : "";
  const occurredRaw = typeof record.occurred_at === "string" ? record.occurred_at.trim() : "";

  if (!eventId || !eventType || !occurredRaw) return null;
  const occurredAt = new Date(occurredRaw);
  if (Number.isNaN(occurredAt.getTime())) return null;

  const data =
    record.data && typeof record.data === "object" && !Array.isArray(record.data)
      ? (record.data as Record<string, unknown>)
      : null;
  const entityId = data && typeof data.id === "string" ? data.id : null;

  return { eventId, eventType, occurredAt, entityId, data };
}
