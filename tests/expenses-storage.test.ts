// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ExpenseRecord } from "@/types/record";

const sampleExpense: ExpenseRecord = {
  id: "exp-1",
  title: "Lunch",
  amount: 250,
  category: "Food & dining",
  date: "2026-12-24",
};

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear: () => store.clear(),
    getItem: (key: string) => store.get(key) ?? null,
    key: (index: number) => Array.from(store.keys())[index] ?? null,
    removeItem: (key: string) => {
      store.delete(key);
    },
    setItem: (key: string, value: string) => {
      store.set(key, String(value));
    },
  };
}

let storage: Storage;

async function loadExpensesModule() {
  return import("@/lib/expenses");
}

describe("expenses localStorage helpers", () => {
  beforeEach(() => {
    storage = createMemoryStorage();
    Object.defineProperty(window, "localStorage", {
      value: storage,
      configurable: true,
    });
    vi.resetModules();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns an empty writable snapshot on the server", async () => {
    const { getServerExpenseSnapshot } = await loadExpensesModule();
    expect(getServerExpenseSnapshot()).toEqual({
      expenses: [],
      error: "",
      readOnly: false,
    });
  });

  it("returns an empty snapshot when storage key is missing or cleared", async () => {
    const { EXPENSES_STORAGE_KEY, getExpenseSnapshot } =
      await loadExpensesModule();

    expect(getExpenseSnapshot()).toEqual({
      expenses: [],
      error: "",
      readOnly: false,
    });

    window.localStorage.setItem(EXPENSES_STORAGE_KEY, "[]");
    expect(getExpenseSnapshot()).toEqual({
      expenses: [],
      error: "",
      readOnly: false,
    });
  });

  it("reads valid saved expenses and caches unchanged snapshots", async () => {
    const { EXPENSES_STORAGE_KEY, getExpenseSnapshot } =
      await loadExpensesModule();

    window.localStorage.setItem(
      EXPENSES_STORAGE_KEY,
      JSON.stringify([sampleExpense]),
    );

    const first = getExpenseSnapshot();
    const second = getExpenseSnapshot();

    expect(first.expenses).toEqual([sampleExpense]);
    expect(first.error).toBe("");
    expect(first.readOnly).toBe(false);
    expect(second).toBe(first);
  });

  it("persists updates and dispatches a change event", async () => {
    const {
      EXPENSES_STORAGE_KEY,
      getExpenseSnapshot,
      subscribeToExpenses,
      updateExpenses,
    } = await loadExpensesModule();

    const onChange = vi.fn();
    const unsubscribe = subscribeToExpenses(onChange);

    updateExpenses(() => [sampleExpense]);

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(getExpenseSnapshot().expenses).toEqual([sampleExpense]);
    expect(
      JSON.parse(window.localStorage.getItem(EXPENSES_STORAGE_KEY) ?? "[]"),
    ).toEqual([sampleExpense]);

    unsubscribe();
    updateExpenses(() => []);
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("refreshes snapshot when a storage event arrives from another tab", async () => {
    const { EXPENSES_STORAGE_KEY, getExpenseSnapshot, subscribeToExpenses } =
      await loadExpensesModule();

    expect(getExpenseSnapshot().expenses).toEqual([]);

    const onChange = vi.fn();
    const unsubscribe = subscribeToExpenses(onChange);

    window.localStorage.setItem(
      EXPENSES_STORAGE_KEY,
      JSON.stringify([sampleExpense]),
    );
    window.dispatchEvent(new Event("storage"));

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(getExpenseSnapshot().expenses).toEqual([sampleExpense]);

    unsubscribe();
  });

  it("enters readOnly mode on corrupted JSON without overwriting storage", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const { EXPENSES_STORAGE_KEY, getExpenseSnapshot, updateExpenses } =
      await loadExpensesModule();

    window.localStorage.setItem(EXPENSES_STORAGE_KEY, "{not-valid-json");

    const snapshot = getExpenseSnapshot();
    expect(snapshot.readOnly).toBe(true);
    expect(snapshot.expenses).toEqual([]);
    expect(snapshot.error.length).toBeGreaterThan(0);

    updateExpenses(() => [sampleExpense]);
    expect(window.localStorage.getItem(EXPENSES_STORAGE_KEY)).toBe(
      "{not-valid-json",
    );
    expect(errorSpy).toHaveBeenCalled();
  });

  it("handles localStorage.getItem throwing errors", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    vi.spyOn(storage, "getItem").mockImplementation(() => {
      throw new Error("storage blocked");
    });

    const { getExpenseSnapshot } = await loadExpensesModule();
    const snapshot = getExpenseSnapshot();

    expect(snapshot.readOnly).toBe(true);
    expect(snapshot.error).toMatch(/could not be read/i);
    expect(errorSpy).toHaveBeenCalled();
  });

  it("handles localStorage.setItem throwing errors without crashing", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    vi.spyOn(storage, "setItem").mockImplementation(() => {
      throw new Error("quota exceeded");
    });

    const { getExpenseSnapshot, updateExpenses } = await loadExpensesModule();
    updateExpenses(() => [sampleExpense]);

    const snapshot = getExpenseSnapshot();
    expect(snapshot.expenses).toEqual([sampleExpense]);
    expect(snapshot.error).toMatch(/could not save changes/i);
    expect(errorSpy).toHaveBeenCalled();
  });

  it("keeps a failed form submission out of the ledger until retry succeeds", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const { getExpenseSnapshot, updateExpenses } = await loadExpensesModule();
    const existing = { ...sampleExpense, id: "existing" };
    updateExpenses(() => [existing]);
    vi.spyOn(storage, "setItem").mockImplementationOnce(() => {
      throw new Error("quota exceeded");
    });
    const submit = () => updateExpenses(
      (current) => [sampleExpense, ...current],
      { rollbackOnError: true },
    );
    expect(submit()).toMatch(/could not save changes/i);
    expect(getExpenseSnapshot().expenses).toEqual([existing]);
    expect(submit()).toBe("");
    expect(getExpenseSnapshot().expenses).toEqual([sampleExpense, existing]);
  });

  it("auto-seeds only when the storage key is missing", async () => {
    const { EXPENSES_STORAGE_KEY, getExpenseSnapshot, seedExpensesIfEmpty } =
      await loadExpensesModule();

    seedExpensesIfEmpty("2026-12-24");
    expect(getExpenseSnapshot().expenses).toHaveLength(45);

    window.localStorage.setItem(EXPENSES_STORAGE_KEY, "[]");
    vi.resetModules();
    const fresh = await loadExpensesModule();
    fresh.seedExpensesIfEmpty("2026-12-24");
    expect(fresh.getExpenseSnapshot().expenses).toEqual([]);
  });

  it("loadSeedExpenses populates when empty and never overwrites existing data", async () => {
    const { EXPENSES_STORAGE_KEY, getExpenseSnapshot, loadSeedExpenses } =
      await loadExpensesModule();

    window.localStorage.setItem(EXPENSES_STORAGE_KEY, "[]");
    loadSeedExpenses("2026-12-24");
    expect(getExpenseSnapshot().expenses).toHaveLength(45);

    window.localStorage.setItem(
      EXPENSES_STORAGE_KEY,
      JSON.stringify([sampleExpense]),
    );
    vi.resetModules();
    const fresh = await loadExpensesModule();
    fresh.loadSeedExpenses("2026-12-24");
    expect(fresh.getExpenseSnapshot().expenses).toEqual([sampleExpense]);
  });
});
