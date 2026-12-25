import { describe, it, expect } from "vitest";
import {
  createExpensesCsv,
  formatCurrency,
  getMonthKey,
  parseExpenses,
} from "@/lib/expenses";

describe("getMonthKey", () => {
  it("pads single-digit months with a leading zero", () => {
    expect(getMonthKey(new Date(2026, 0, 15))).toBe("2026-01");
    expect(getMonthKey(new Date(2026, 11, 24))).toBe("2026-12");
  });
});

describe("formatCurrency", () => {
  it("formats amounts in INR", () => {
    expect(formatCurrency(1250)).toContain("1,250");
    expect(formatCurrency(1250)).toContain("₹");
  });
});

describe("parseExpenses", () => {
  it("parses valid expense JSON", () => {
    const raw = JSON.stringify([
      {
        id: "1",
        title: "Coffee",
        amount: 250,
        category: "Food & dining",
        date: "2026-12-24",
      },
    ]);

    expect(parseExpenses(raw)).toHaveLength(1);
  });

  it("throws when JSON is not an array", () => {
    expect(() => parseExpenses('{"id":"1"}')).toThrow(/expected format/i);
  });

  it("throws on invalid calendar dates like Feb 30", () => {
    const raw = JSON.stringify([
      {
        id: "1",
        title: "Rent",
        amount: 1000,
        category: "Housing",
        date: "2026-02-30",
      },
    ]);

    expect(() => parseExpenses(raw)).toThrow(/invalid date/i);
  });

  it("throws on non-positive amounts or unknown categories", () => {
    const badAmount = JSON.stringify([
      { id: "1", title: "Tea", amount: -10, category: "Food & dining", date: "2026-12-24" },
    ]);
    const badCategory = JSON.stringify([
      { id: "1", title: "Tea", amount: 10, category: "Pets", date: "2026-12-24" },
    ]);

    expect(() => parseExpenses(badAmount)).toThrow();
    expect(() => parseExpenses(badCategory)).toThrow();
  });
});

describe("createExpensesCsv", () => {
  it("escapes quotes and adds a header row", () => {
    const csv = createExpensesCsv([
      {
        id: "1",
        title: 'Mom\'s "special" lunch',
        amount: 500,
        category: "Food & dining",
        date: "2026-12-24",
      },
    ]);

    expect(csv).toContain('"Date","Description","Category","Amount (INR)"');
    expect(csv).toContain('Mom\'s ""special"" lunch');
    expect(csv).toContain('"500.00"');
  });
});