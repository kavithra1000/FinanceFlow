// src/services/ai-service.ts
import { GoogleGenAI, type Part } from "@google/genai";
import { requiresOCR } from "@/services/ocr";
import type { TransactionRow } from "@/types/transaction";

let client: GoogleGenAI | undefined;

export const GEMINI_TIMEOUT_MS = 30_000;

const transactionSchema = {
  type: "object",
  properties: {
    transactions: {
      type: "array",
      items: {
        type: "object",
        properties: {
          date: { type: "string", description: "The transaction date in YYYY-MM-DD format." },
          description: {
            type: "string",
            description: "Details or description of the transaction.",
          },
          debit: {
            type: ["number", "null"],
            description: "Debit amount (outgoing/withdrawn money). Set to 0 or null if none.",
          },
          credit: {
            type: ["number", "null"],
            description: "Credit amount (incoming/deposited money). Set to 0 or null if none.",
          },
          balance: {
            type: ["number", "null"],
            description:
              "Running balance after the transaction. Set to null if no balance is shown.",
          },
        },
        required: ["date", "description", "debit", "credit"],
      },
    },
  },
  required: ["transactions"],
};

function isOptionalFiniteNumber(value: unknown): value is number | null | undefined {
  return (
    value === undefined || value === null || (typeof value === "number" && Number.isFinite(value))
  );
}

function parseAiTransactions(outputText: string): TransactionRow[] {
  const parsed: unknown = JSON.parse(outputText);
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("Malformed AI response");
  }
  const rawTransactions = (parsed as { transactions?: unknown }).transactions;
  if (!Array.isArray(rawTransactions)) {
    throw new Error("Missing transactions array");
  }

  const rows: TransactionRow[] = [];
  for (const item of rawTransactions) {
    if (!item || typeof item !== "object" || Array.isArray(item)) continue;
    const row = item as Record<string, unknown>;
    if (
      typeof row.date !== "string" ||
      typeof row.description !== "string" ||
      !isOptionalFiniteNumber(row.debit) ||
      !isOptionalFiniteNumber(row.credit) ||
      !isOptionalFiniteNumber(row.balance)
    ) {
      continue;
    }
    rows.push({
      date: row.date,
      description: row.description,
      debit: row.debit ?? undefined,
      credit: row.credit ?? undefined,
      balance: row.balance ?? undefined,
    });
  }
  return rows;
}

export async function getStructuredData(
  rawText: string,
  fileBuffer?: Buffer,
  retryCount = 0,
  timeoutMs = GEMINI_TIMEOUT_MS,
): Promise<TransactionRow[]> {
  try {
    client ??= new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const parts: Part[] = [
      {
        text: `You are a bank statement parser. Extract ALL transactions from the provided content into the requested schema. Column alignment is preserved with spaces: map Withdrawals/Money Out to debit and Deposits/Money In to credit. Verify direction using the running balance when present (increasing balance = credit, decreasing balance = debit). Do not invent values; leave balance as null if it is not shown.`,
      },
    ];

    // If text is poor or missing, and we have a buffer, use visual processing
    if (fileBuffer && requiresOCR(rawText)) {
      parts.push({
        inlineData: {
          data: fileBuffer.toString("base64"),
          mimeType: "application/pdf",
        },
      });
    } else {
      parts.push({ text: `Text Content:\n${rawText}` });
    }

    let timer: ReturnType<typeof setTimeout> | undefined;
    const response = await Promise.race([
      client.models.generateContent({
        model: "gemini-2.5-flash-lite", // Highly optimized for multimodal extraction
        contents: [
          {
            role: "user",
            parts: parts,
          },
        ],
        config: {
          abortSignal: AbortSignal.timeout(timeoutMs),
          responseMimeType: "application/json",
          responseJsonSchema: transactionSchema,
        },
      }),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error("AI request timed out")), timeoutMs);
      }),
    ]).finally(() => {
      if (timer) clearTimeout(timer);
    });

    const outputText = response.text;

    if (!outputText) {
      throw new Error("AI returned no content");
    }

    return parseAiTransactions(outputText);
  } catch (error: unknown) {
    if (error && typeof error === "object") {
      const err = error as { status?: number };

      if (err.status === 429 && retryCount < 3) {
        const waitTime = Math.pow(2, retryCount) * 2000;
        await new Promise((res) => setTimeout(res, waitTime));
        return getStructuredData(rawText, fileBuffer, retryCount + 1, timeoutMs);
      }
    }

    throw new Error("Transaction extraction failed.");
  }
}
