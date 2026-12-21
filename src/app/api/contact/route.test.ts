import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { POST } from "./route";

function contactRequest(body: unknown) {
  return new NextRequest("http://localhost/api/contact", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("POST /api/contact", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  it("rejects invalid payloads with 400", async () => {
    const res = await POST(contactRequest({ name: "", email: "bad", description: "short" }));
    expect(res.status).toBe(400);
    expect((await res.json()).code).toBe("INVALID_CONTACT");
  });

  it("returns 503 in production when RESEND_API_KEY is not configured", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("RESEND_API_KEY", "");
    delete process.env.RESEND_API_KEY;

    const res = await POST(
      contactRequest({
        name: "Alex",
        email: "alex@example.com",
        description: "Need help with a statement export.",
      }),
    );

    expect(res.status).toBe(503);
    expect((await res.json()).code).toBe("CONTACT_UNAVAILABLE");
  });

  it("forwards valid messages via Resend when configured", async () => {
    vi.stubEnv("RESEND_API_KEY", "re_test_key");
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(new Response(JSON.stringify({ id: "email_1" }), { status: 200 }));

    const res = await POST(
      contactRequest({
        name: "Alex",
        email: "alex@example.com",
        description: "Need help with a statement export.",
      }),
    );

    expect(res.status).toBe(200);
    expect(fetchSpy).toHaveBeenCalledOnce();
  });
});
