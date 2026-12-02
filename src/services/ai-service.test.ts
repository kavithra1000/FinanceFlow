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
