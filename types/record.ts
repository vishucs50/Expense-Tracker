export const EXPENSE_CATEGORIES = [
  "Food & dining",
  "Transport",
  "Housing",
  "Shopping",
  "Health",
  "Bills",
  "Entertainment",
  "Other",
] as const;

export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];

export interface ExpenseRecord {
  id: string;
  title: string;
  amount: number;
  category: ExpenseCategory;
  date: string;
}

export type NewExpense = Omit<ExpenseRecord, "id">;