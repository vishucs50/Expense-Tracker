import { EXPENSE_CATEGORIES, type ExpenseRecord } from "@/types/record";
import { createSeedExpenses } from "@/lib/seed-expenses";

export const EXPENSES_STORAGE_KEY = "pennywise-expenses";
const EXPENSES_CHANGED_EVENT = "pennywise-expenses-changed";

export interface ExpenseSnapshot {
  expenses: ExpenseRecord[];
  error: string;
  readOnly: boolean;
}

const EMPTY_SNAPSHOT: ExpenseSnapshot = {
  expenses: [],
  error: "",
  readOnly: false,
};

let cachedRaw: string | null | undefined;
let cachedSnapshot = EMPTY_SNAPSHOT;
let storageReadFailed = false;

export function getExpenseSnapshot(): ExpenseSnapshot {
  if (typeof window === "undefined") return EMPTY_SNAPSHOT;
  if (storageReadFailed) return cachedSnapshot;

  let raw: string | null;
  try {
    raw = window.localStorage.getItem(EXPENSES_STORAGE_KEY);
  } catch (error) {
    console.error("Could not load saved expenses.", error);
    storageReadFailed = true;
    cachedSnapshot = {
      expenses: [],
      error:
        "Your saved expenses could not be read. They have not been overwritten.",
      readOnly: true,
    };
    return cachedSnapshot;
  }

  if (raw === cachedRaw) return cachedSnapshot;
  cachedRaw = raw;

  try {
    cachedSnapshot = {
      expenses: raw ? parseExpenses(raw) : [],
      error: "",
      readOnly: false,
    };
  } catch (error) {
    console.error("Saved expenses are invalid.", error);
    cachedSnapshot = {
      expenses: [],
      error:
        error instanceof Error
          ? error.message
          : "Saved expenses could not be read. They have not been overwritten.",
      readOnly: true,
    };
  }

  return cachedSnapshot;
}

export function subscribeToExpenses(onChange: () => void) {
  const notifyFromAnotherTab = () => {
    cachedRaw = undefined;
    storageReadFailed = false;
    onChange();
  };

  window.addEventListener(EXPENSES_CHANGED_EVENT, onChange);
  window.addEventListener("storage", notifyFromAnotherTab);
  return () => {
    window.removeEventListener(EXPENSES_CHANGED_EVENT, onChange);
    window.removeEventListener("storage", notifyFromAnotherTab);
  };
}

export function getServerExpenseSnapshot() {
  return EMPTY_SNAPSHOT;
}

export function updateExpenses(
  updater: (current: ExpenseRecord[]) => ExpenseRecord[],
  { rollbackOnError = false } = {},
) {
  const current = getExpenseSnapshot();
  if (current.readOnly) return current.error;

  const expenses = updater(current.expenses);
  const raw = JSON.stringify(expenses);

  try {
    window.localStorage.setItem(EXPENSES_STORAGE_KEY, raw);
    cachedRaw = raw;
    cachedSnapshot = { expenses, error: "", readOnly: false };
  } catch (error) {
    console.error("Could not save expenses in this browser.", error);
    cachedSnapshot = {
      expenses: rollbackOnError ? current.expenses : expenses,
      error:
        "Your browser could not save changes. Check available storage and privacy settings.",
      readOnly: false,
    };
  }

  const error = cachedSnapshot.error;
  window.dispatchEvent(new Event(EXPENSES_CHANGED_EVENT));
  return error;
}

export function seedExpensesIfEmpty(todayDate: string) {
  if (typeof window === "undefined") return;

  try {
    if (window.localStorage.getItem(EXPENSES_STORAGE_KEY) !== null) return;
  } catch {
    return;
  }

  loadSeedExpenses(todayDate);
}

export function loadSeedExpenses(todayDate: string) {
  const current = getExpenseSnapshot();
  if (current.readOnly || current.expenses.length > 0) return;

  const seed = createSeedExpenses(todayDate);
  updateExpenses(() => seed);
}

export function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);
}

export function getMonthKey(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${date.getFullYear()}-${month}`;
}

export function parseExpenses(value: string): ExpenseRecord[] {
  const parsed: unknown = JSON.parse(value);

  if (!Array.isArray(parsed)) {
    throw new Error("Saved expenses are not in the expected format.");
  }

  return parsed.map((item: unknown) => {
    if (
      typeof item !== "object" ||
      item === null ||
      !("id" in item) ||
      !("title" in item) ||
      !("amount" in item) ||
      !("category" in item) ||
      !("date" in item) ||
      typeof item.id !== "string" ||
      item.id.length === 0 ||
      typeof item.title !== "string" ||
      item.title.trim().length === 0 ||
      typeof item.amount !== "number" ||
      !Number.isFinite(item.amount) ||
      item.amount <= 0 ||
      typeof item.category !== "string" ||
      !EXPENSE_CATEGORIES.includes(
        item.category as (typeof EXPENSE_CATEGORIES)[number],
      ) ||
      typeof item.date !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(item.date)
    ) {
      throw new Error("A saved expense is invalid. Your data was not changed.");
    }

    const [year, month, day] = item.date.split("-").map(Number);
    const parsedDate = new Date(year, month - 1, day);
    if (
      parsedDate.getFullYear() !== year ||
      parsedDate.getMonth() !== month - 1 ||
      parsedDate.getDate() !== day
    ) {
      throw new Error("A saved expense has an invalid date. Your data was not changed.");
    }

    return {
      id: item.id,
      title: item.title,
      amount: item.amount,
      category: item.category as ExpenseRecord["category"],
      date: item.date,
    };
  });
}

export function createExpensesCsv(expenses: ExpenseRecord[]) {
  const escapeCell = (value: string | number) =>
    `"${String(value).replaceAll('"', '""')}"`;
  const rows = [
    ["Date", "Description", "Category", "Amount (INR)"],
    ...expenses.map((expense) => [
      expense.date,
      expense.title,
      expense.category,
      expense.amount.toFixed(2),
    ]),
  ];

  return rows.map((row) => row.map(escapeCell).join(",")).join("\r\n");
}
