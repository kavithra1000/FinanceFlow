import { describe, expect, it } from "vitest";
import { extractOpeningBalance, reconcileTransactionDirections } from "./reconcile";

describe("extractOpeningBalance", () => {
  it("extracts opening balance amounts from statement headers", () => {
    expect(extractOpeningBalance("Opening balance $2,418.36\nDeposits $6,500.00")).toBe(2418.36);
    expect(extractOpeningBalance("Beginning Balance: -$120.50")).toBe(-120.5);
    expect(extractOpeningBalance("Statement summary without balance")).toBeUndefined();
  });
});

describe("reconcileTransactionDirections", () => {
  it("swaps debit and credit when opening or running balance proves the opposite direction", () => {
    const rows = reconcileTransactionDirections(
      [
        { date: "2026-09-01", description: "Payroll", debit: 3250, credit: 0, balance: 5668.36 },
        { date: "2026-09-03", description: "Rent", debit: 1450, credit: 0, balance: 4218.36 },
        { date: "2026-09-14", description: "ATM", debit: 200, credit: 0, balance: 3819.64 },
        { date: "2026-09-15", description: "Payroll", debit: 3250, credit: 0, balance: 7069.64 },
      ],
      2418.36,
    );

    expect(rows[0]).toMatchObject({ debit: 0, credit: 3250, needsReview: false });
    expect(rows[1]).toMatchObject({ debit: 1450, credit: 0, needsReview: false });
    expect(rows[2]).toMatchObject({ needsReview: true });
    expect(rows[3]).toMatchObject({ debit: 0, credit: 3250, needsReview: false });
  });

  it("leaves rows unchanged when balances are missing", () => {
    const input = [
      { date: "2026-09-01", description: "Payroll", debit: 0, credit: 3250 },
      { date: "2026-09-03", description: "Rent", debit: 1450, credit: 0 },
    ];
    expect(reconcileTransactionDirections(input)).toEqual(input);
  });
});
