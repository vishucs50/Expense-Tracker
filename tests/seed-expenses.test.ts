import { describe, it, expect } from "vitest";
import { createSeedExpenses } from "@/lib/seed-expenses";
import { EXPENSE_CATEGORIES } from "@/types/record";

describe("createSeedExpenses", () => {
  it("creates 45 expenses with unique IDs", () => {
    const seed = createSeedExpenses("2026-12-24");
    const uniqueIds = new Set(seed.map((item) => item.id));

    expect(seed).toHaveLength(45);
    expect(uniqueIds.size).toBe(seed.length);
  });

  it("never creates future dates", () => {
    const today = "2026-12-10";
    const seed = createSeedExpenses(today);

    expect(seed.every((item) => item.date <= today)).toBe(true);
  });

  it("covers all 8 categories in the current month", () => {
    const seed = createSeedExpenses("2026-12-24");
    const categories = new Set(
      seed
        .filter((item) => item.date.startsWith("2026-12"))
        .map((item) => item.category),
    );

    expect(categories.size).toBe(EXPENSE_CATEGORIES.length);
  });

  it("clamps dates safely across shorter months like February", () => {
    const seed = createSeedExpenses("2026-03-01");

    expect(seed.every((item) => item.date <= "2026-03-01")).toBe(true);
    expect(seed.every((item) => !Number.isNaN(Date.parse(item.date)))).toBe(true);
  });
});