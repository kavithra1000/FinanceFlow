import { GoogleGenAI } from "@google/genai";
import { expect, it, vi } from "vitest";
import { getStructuredData } from "./ai-service";

it("converts synthetic statement text using the mocked Gemini client", async () => {
  const rows = [
    {
      date: "2026-01-15",
      description: "Synthetic transfer",
      debit: 0,
      credit: 120.5,
      balance: 120.5,
    },
  ];
  const statement =
    "Example Bank statement: 2026-01-15 synthetic transfer, credit 120.50, closing balance 120.50.";
  const { generateContent } = new GoogleGenAI({}).models;
  const response = { text: JSON.stringify({ transactions: rows }) };
  vi.mocked(generateContent).mockResolvedValue(
    response as Awaited<ReturnType<typeof generateContent>>,
  );

  await expect(getStructuredData(statement)).resolves.toEqual(rows);
  expect(generateContent).toHaveBeenCalledOnce();
  expect(generateContent).toHaveBeenCalledWith(
    expect.objectContaining({
      contents: [
        expect.objectContaining({
          parts: [expect.any(Object), { text: "Text Content:\n" + statement }],
        }),
      ],
    }),
  );
});

it("preserves unknown balances as undefined and drops malformed rows", async () => {
  const { generateContent } = new GoogleGenAI({}).models;
  vi.mocked(generateContent).mockResolvedValue({
    text: JSON.stringify({
      transactions: [
        {
          date: "2026-01-15",
          description: "Synthetic purchase",
          debit: 25,
          credit: 0,
          balance: null,
        },
        {
          date: 12345,
          description: "Invalid row",
        },
      ],
    }),
  } as Awaited<ReturnType<typeof generateContent>>);

  const result = await getStructuredData(
    "Example Bank statement: 2026-01-15 Synthetic purchase 25.00",
  );
  expect(result).toEqual([
    {
      date: "2026-01-15",
      description: "Synthetic purchase",
      debit: 25,
      credit: 0,
      balance: undefined,
    },
  ]);
});

it("rejects malformed provider JSON payloads", async () => {
  const { generateContent } = new GoogleGenAI({}).models;
  vi.mocked(generateContent).mockResolvedValue({
    text: JSON.stringify({ unexpected: [] }),
  } as Awaited<ReturnType<typeof generateContent>>);

  await expect(getStructuredData("Example Bank statement")).rejects.toThrow(
    "Transaction extraction failed.",
  );
});

it("times out a hanging provider call", async () => {
  const { generateContent } = new GoogleGenAI({}).models;
  vi.mocked(generateContent).mockImplementation(() => new Promise(() => {}));

  await expect(getStructuredData("Example Bank statement", undefined, 0, 20)).rejects.toThrow(
    "Transaction extraction failed.",
  );
});
