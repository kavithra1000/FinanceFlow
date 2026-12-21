import { describe, expect, it } from "vitest";
import { reconcileTransactionDirections } from "./reconcile";

describe("reconcileTransactionDirections", () => {
  it("swaps debit and credit when running balance proves the opposite direction", () => {
    const rows = reconcileTransactionDirections([
      { date: "2026-09-01", description: "Payroll", debit: 0, credit: 3250, balance: 5668.36 },
      { date: "2026-09-03", description: "Rent", debit: 1450, credit: 0, balance: 4218.36 },
      { date: "2026-09-14", description: "ATM", debit: 200, credit: 0, balance: 3819.64 },
      { date: "2026-09-15", description: "Payroll", debit: 3250, credit: 0, balance: 7069.64 },
    ]);

    expect(rows[1]).toMatchObject({ debit: 1450, credit: 0 });
    expect(rows[3]).toMatchObject({ debit: 0, credit: 3250 });
  });

  it("leaves rows unchanged when balances are missing", () => {
    const input = [
      { date: "2026-09-01", description: "Payroll", debit: 0, credit: 3250 },
      { date: "2026-09-03", description: "Rent", debit: 1450, credit: 0 },
    ];
    expect(reconcileTransactionDirections(input)).toEqual(input);
  });
});
