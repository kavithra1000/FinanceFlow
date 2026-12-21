import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_NAME_LENGTH = 120;
const MAX_EMAIL_LENGTH = 254;
const MIN_MESSAGE_LENGTH = 10;
const MAX_MESSAGE_LENGTH = 2_000;

interface ContactPayload {
  name: string;
  email: string;
  description: string;
}

function parseContactPayload(body: unknown): ContactPayload | { error: string } {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { error: "Invalid contact request." };
  }

  const record = body as Record<string, unknown>;
  const name = typeof record.name === "string" ? record.name.trim() : "";
  const email = typeof record.email === "string" ? record.email.trim() : "";
  const description = typeof record.description === "string" ? record.description.trim() : "";

  if (!name || name.length > MAX_NAME_LENGTH) {
    return { error: "Please enter a valid name." };
  }
  if (!email || email.length > MAX_EMAIL_LENGTH || !EMAIL_PATTERN.test(email)) {
    return { error: "Please enter a valid email address." };
  }
  if (description.length < MIN_MESSAGE_LENGTH || description.length > MAX_MESSAGE_LENGTH) {
    return { error: "Please describe your request (10 to 2,000 characters)." };
  }

  return { name, email, description };
}

export async function POST(req: NextRequest) {
  const requestId = randomUUID();
  const headers = { "Cache-Control": "no-store", "X-Request-ID": requestId };

  try {
    const body = await req.json().catch(() => null);
    const parsed = parseContactPayload(body);
    if ("error" in parsed) {
      return NextResponse.json(
        { code: "INVALID_CONTACT", error: parsed.error, requestId },
        { status: 400, headers },
      );
    }

    const resendApiKey = process.env.RESEND_API_KEY?.trim();
    const supportEmail = process.env.SUPPORT_EMAIL?.trim() || "support@finzflow.com";

    if (!resendApiKey) {
      if (process.env.NODE_ENV === "production") {
        return NextResponse.json(
          {
            code: "CONTACT_UNAVAILABLE",
            error: `Support form is temporarily unavailable. Please email ${supportEmail} directly.`,
            requestId,
          },
          { status: 503, headers },
        );
      }

      console.info("contact.dev_accepted", { requestId });
      return NextResponse.json({ ok: true, requestId }, { status: 200, headers });
    }

    const fromAddress = process.env.CONTACT_FROM_EMAIL?.trim() || "FinzFlow <noreply@finzflow.com>";
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromAddress,
        to: [supportEmail],
        reply_to: parsed.email,
        subject: `[FinzFlow Support] Message from ${parsed.name}`,
        text: `Name: ${parsed.name}\nEmail: ${parsed.email}\nRequest ID: ${requestId}\n\n${parsed.description}`,
      }),
      signal: AbortSignal.timeout(10_000),
    });

    if (!response.ok) {
      console.error("contact.delivery_failed", { requestId, status: response.status });
      return NextResponse.json(
        {
          code: "DELIVERY_FAILED",
          error: `We couldn't send your message right now. Please email ${supportEmail} directly.`,
          requestId,
        },
        { status: 502, headers },
      );
    }

    return NextResponse.json({ ok: true, requestId }, { status: 200, headers });
  } catch {
    console.error("contact.request_failed", { requestId });
    return NextResponse.json(
      {
        code: "CONTACT_FAILED",
        error: "We couldn't send your message right now. Please email support@finzflow.com.",
        requestId,
      },
      { status: 500, headers },
    );
  }
}
