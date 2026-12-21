import { getPaddleEnvironment } from "@/lib/paddle-webhook";

export type BillingInterval = "monthly" | "yearly";

export function paddleCheckoutEnabled(): boolean {
  return process.env.ENABLE_PADDLE_CHECKOUT === "true";
}

export function getPaddleApiBaseUrl(): string {
  return getPaddleEnvironment() === "production"
    ? "https://api.paddle.com"
    : "https://sandbox-api.paddle.com";
}

export function getPaddlePriceId(billing: BillingInterval): string | null {
  const raw =
    billing === "monthly"
      ? process.env.PADDLE_PRO_MONTHLY_PRICE_ID
      : process.env.PADDLE_PRO_ANNUAL_PRICE_ID;
  const trimmed = raw?.trim();
  return trimmed ? trimmed : null;
}

function getPaddleApiKey(): string {
  const key = process.env.PADDLE_API_KEY?.trim();
  if (!key) throw new Error("Missing PADDLE_API_KEY");
  return key;
}

export async function createPaddleTransaction(params: {
  priceId: string;
  checkoutIntentId: string;
  paddleCustomerId?: string;
}): Promise<{ transactionId: string; checkoutUrl: string | null }> {
  const response = await fetch(`${getPaddleApiBaseUrl()}/transactions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${getPaddleApiKey()}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      items: [{ price_id: params.priceId, quantity: 1 }],
      ...(params.paddleCustomerId ? { customer_id: params.paddleCustomerId } : {}),
      custom_data: { checkoutIntentId: params.checkoutIntentId },
    }),
    signal: AbortSignal.timeout(10_000),
  });

  if (!response.ok) {
    throw new Error(`Paddle transaction failed (${response.status})`);
  }

  const json = (await response.json()) as {
    data?: { id?: string; checkout?: { url?: string | null } };
  };
  const transactionId = json?.data?.id;
  if (!transactionId) {
    throw new Error("Missing Paddle transaction ID");
  }

  return {
    transactionId,
    checkoutUrl: json?.data?.checkout?.url ?? null,
  };
}

export async function createPaddlePortalSession(paddleCustomerId: string): Promise<string> {
  const response = await fetch(
    `${getPaddleApiBaseUrl()}/customers/${encodeURIComponent(paddleCustomerId)}/portal-sessions`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${getPaddleApiKey()}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({}),
      signal: AbortSignal.timeout(10_000),
    },
  );

  if (!response.ok) {
    throw new Error(`Paddle portal session failed (${response.status})`);
  }

  const json = (await response.json()) as {
    data?: { urls?: { general?: { overview?: string } } };
  };
  const url = json?.data?.urls?.general?.overview;
  if (!url) {
    throw new Error("Missing Paddle portal URL");
  }

  return url;
}
