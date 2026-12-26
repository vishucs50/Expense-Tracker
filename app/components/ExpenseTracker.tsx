"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import {
  Plus,
  ArrowDownRight,
  ArrowUpRight,
  CarFront,
  Clapperboard,
  Download,
  Ellipsis,
  HeartPulse,
  House,
  ReceiptText,
  Search,
  ShoppingBag,
  Trash2,
  Utensils,
  Wallet,
  WalletCards,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import MetricCard from "@/app/components/MetricCard";
import ExpenseForm from "@/app/components/ExpenseForm";
import {
  createExpensesCsv,
  formatCurrency,
  getExpenseSnapshot,
  getServerExpenseSnapshot,
  getMonthKey,
  loadSeedExpenses,
  seedExpensesIfEmpty,
  subscribeToExpenses,
  updateExpenses,
} from "@/lib/expenses";
import {
  EXPENSE_CATEGORIES,
  type ExpenseCategory,
  type ExpenseRecord,
} from "@/types/record";

const categoryStyles: Record<
  ExpenseCategory,
  { icon: LucideIcon; color: string; track: string }
> = {
  "Food & dining": {
    icon: Utensils,
    color: "bg-[#6d9d75]",
    track: "bg-[#e7f0e8]",
  },
  Transport: {
    icon: CarFront,
    color: "bg-[#7194c4]",
    track: "bg-[#e8eef7]",
  },
  Housing: {
    icon: House,
    color: "bg-[#d19b54]",
    track: "bg-[#f7efe3]",
  },
  Shopping: {
    icon: ShoppingBag,
    color: "bg-[#b57c9a]",
    track: "bg-[#f4eaf0]",
  },
  Health: {
    icon: HeartPulse,
    color: "bg-[#ca7770]",
    track: "bg-[#f7eae8]",
  },
  Bills: {
    icon: ReceiptText,
    color: "bg-[#8491a6]",
    track: "bg-[#edf0f4]",
  },
  Entertainment: {
    icon: Clapperboard,
    color: "bg-[#8e7cb3]",
    track: "bg-[#efebf5]",
  },
  Other: {
    icon: Ellipsis,
    color: "bg-[#8c9990]",
    track: "bg-[#edf0ed]",
  },
};

function focusExpenseForm(event: React.MouseEvent<HTMLAnchorElement>) {
  event.preventDefault();
  document.getElementById("add-expense")?.scrollIntoView({ block: "center" });
  document.getElementById("expense-title")?.focus({ preventScroll: true });
}

function getLocalDate() {
  const today = new Date();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${today.getFullYear()}-${month}-${day}`;
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(`${value}T12:00:00`));
}

function getMonthDate(monthKey: string) {
  const [year, month] = monthKey.split("-").map(Number);
  return new Date(year, month - 1, 1);
}

function formatMonth(monthKey: string, options?: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat("en-IN", {
    month: "long",
    year: "numeric",
    ...options,
  }).format(getMonthDate(monthKey));
}

function getMonthRange(monthKey: string, todayDate: string) {
  const month = getMonthDate(monthKey);
  const end = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const dayCount = todayDate.slice(0, 7) === monthKey
    ? Number(todayDate.slice(8, 10))
    : end;

  return Math.max(dayCount, 1);
}

interface ExpenseTrackerProps {
  initialMonth: string;
  todayDate: string;
}

const INITIAL_VISIBLE_TRANSACTIONS = 5;

function ExpenseTracker({ initialMonth, todayDate }: ExpenseTrackerProps) {
  const { expenses, error: storageError } = useSyncExternalStore(
    subscribeToExpenses,
    getExpenseSnapshot,
    getServerExpenseSnapshot,
  );
  const [selectedMonth, setSelectedMonth] = useState(initialMonth);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All categories");
  const [showAllTransactions, setShowAllTransactions] = useState(false);

  useEffect(() => {
    seedExpensesIfEmpty(todayDate);
  }, [todayDate]);

  const monthExpenses = useMemo(
    () =>
      expenses.filter(
        (expense) => expense.date.slice(0, 7) === selectedMonth,
      ),
    [expenses, selectedMonth],
  );
  const totalSpent = monthExpenses.reduce(
    (total, expense) => total + expense.amount,
    0,
  );
  const averagePerDay = totalSpent / getMonthRange(selectedMonth, todayDate);
  const categoryTotals = useMemo(
    () =>
      EXPENSE_CATEGORIES.map((category) => ({
        category,
        total: monthExpenses
          .filter((expense) => expense.category === category)
          .reduce((total, expense) => total + expense.amount, 0),
      }))
        .filter((entry) => entry.total > 0)
        .sort((a, b) => b.total - a.total),
    [monthExpenses],
  );
  const chartMonths = useMemo(() => {
    const selected = getMonthDate(selectedMonth);
    return Array.from({ length: 6 }, (_, index) => {
      const date = new Date(
        selected.getFullYear(),
        selected.getMonth() - (5 - index),
        1,
      );
      const key = getMonthKey(date);
      return {
        key,
        label: new Intl.DateTimeFormat("en-IN", { month: "short" }).format(
          date,
        ),
        total: expenses
          .filter((expense) => expense.date.slice(0, 7) === key)
          .reduce((total, expense) => total + expense.amount, 0),
      };
    });
  }, [expenses, selectedMonth]);
  const chartMaximum = Math.max(...chartMonths.map((month) => month.total), 1);
  const filteredExpenses = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();
    return [...monthExpenses]
      .filter(
        (expense) =>
          selectedCategory === "All categories" ||
          expense.category === selectedCategory,
      )
      .filter(
        (expense) =>
          !normalizedSearch ||
          expense.title.toLowerCase().includes(normalizedSearch) ||
          expense.category.toLowerCase().includes(normalizedSearch),
      )
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [monthExpenses, search, selectedCategory]);

  function addExpense(expense: Omit<ExpenseRecord, "id">) {
    // randomUUID is unavailable on plain HTTP outside localhost.
    const id = crypto.randomUUID?.() ??
      Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) =>
        byte.toString(16).padStart(2, "0"),
      ).join("");
    // The form retains the draft on failure, so a retry must not duplicate it.
    const error = updateExpenses(
      (current) => [{ ...expense, id }, ...current],
      { rollbackOnError: true },
    );
    if (error) return error;

    setSelectedMonth(expense.date.slice(0, 7));
    setSearch("");
    setSelectedCategory("All categories");
    if (expenses.filter((item) => item.date.slice(0, 7) === expense.date.slice(0, 7) &&
      item.date > expense.date).length >= INITIAL_VISIBLE_TRANSACTIONS) {
      setShowAllTransactions(true);
    }
    return "";
  }

  function removeExpense(id: string) {
    updateExpenses((current) =>
      current.filter((expense) => expense.id !== id),
    );
  }

  function exportExpenses() {
    if (expenses.length === 0) return;
    const file = new Blob([createExpensesCsv(expenses)], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = `pennywise-expenses-${getLocalDate()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  const largestCategory = categoryTotals[0]?.category;
  const hasActiveFilter =
    search.trim().length > 0 || selectedCategory !== "All categories";
  const isTruncated =
    !hasActiveFilter &&
    !showAllTransactions &&
    filteredExpenses.length > INITIAL_VISIBLE_TRANSACTIONS;
  const visibleExpenses = isTruncated
    ? filteredExpenses.slice(0, INITIAL_VISIBLE_TRANSACTIONS)
    : filteredExpenses;

  return (
    <div className="min-h-screen bg-[#f7f8f5] text-[#26372c]">
      <main id="overview" className="dashboard mx-auto max-w-[1200px] px-4 sm:px-8">
        <nav aria-label="Main navigation" className="sticky top-0 z-20 -mx-4 flex flex-wrap items-center justify-between gap-2 bg-[#f7f8f5]/95 px-4 py-3 backdrop-blur-sm sm:-mx-8 sm:px-8">
          <a href="#overview" className="flex items-center gap-2 text-lg font-semibold tracking-tight">
            <span className="grid size-8 place-items-center rounded-full bg-[#184c39] text-[#cdf7ad]"><WalletCards size={18} /></span>
            pennywise
          </a>
          <div className="order-last flex w-full justify-center rounded-full bg-[#e8eee8] p-1 text-xs font-medium sm:order-none sm:w-auto sm:text-sm">
            <a className="rounded-full px-3 py-1.5 hover:bg-white" href="#overview">Overview</a>
            <a className="rounded-full px-3 py-1.5 hover:bg-white" href="#spending-breakdown">Categories</a>
            <a className="rounded-full px-3 py-1.5 hover:bg-white" href="#transactions">Transactions</a>
          </div>
          <a href="#add-expense" onClick={focusExpenseForm} className="flex items-center gap-1 rounded-full bg-[#184c39] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#256247] sm:text-sm">
            <Plus size={15} /> Add expense
          </a>
        </nav>
        <header className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <h1 className="text-2xl font-semibold tracking-tight">Overview</h1>
          <div className="flex items-center gap-2.5">
            <label htmlFor="month-filter" className="sr-only">
              Select month
            </label>
            <Input
              id="month-filter"
              type="month"
              value={selectedMonth}
              onChange={(event) => setSelectedMonth(event.target.value || initialMonth)}
              className="h-9 w-full px-3.5 rounded-full border-[#e7ebe7] bg-[#fbfcfa] text-sm text-[#4c5d51] shadow-none focus-visible:border-[#5b9468] focus-visible:ring-[#5b9468]/15 sm:w-auto"
            />
            <Button
              type="button"
              variant="outline"
              onClick={exportExpenses}
              disabled={expenses.length === 0}
              className="h-9 gap-1.5 rounded-full border-[#e7ebe7] bg-white px-3 text-xs font-medium text-[#526258] shadow-none hover:bg-[#f5f8f4]"
            >
              <Download size={14} aria-hidden="true" />
              <span className="hidden sm:inline">Export CSV</span>
              <span className="sm:hidden">Export</span>
            </Button>
          </div>
        </header>

        <div className="space-y-4 py-3.5">
          {storageError && (
            <p
              role="alert"
              className="rounded-full border border-[#f0d7d1] bg-[#fff7f5] px-4 py-2.5 text-sm text-[#a94e43]"
            >
              {storageError}
            </p>
          )}

          <section aria-label="Monthly summary">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
              <MetricCard
                title="Total spent"
                value={formatCurrency(totalSpent)}
                detail={`in ${formatMonth(selectedMonth, { month: "long" })}`}
                icon={<Wallet size={17} aria-hidden="true" />}
                tone="green"
              />
              <MetricCard
                title="Transactions"
                value={String(monthExpenses.length)}
                detail={
                  monthExpenses.length === 1
                    ? "expense recorded"
                    : "expenses recorded"
                }
                icon={<ReceiptText size={17} aria-hidden="true" />}
                tone="blue"
              />
              <MetricCard
                title="Daily average"
                value={formatCurrency(averagePerDay)}
                detail={`${getMonthRange(selectedMonth, todayDate)} days counted`}
                icon={<ArrowDownRight size={17} aria-hidden="true" />}
                tone="amber"
              />
            </div>
          </section>

          <div className="grid items-stretch gap-4 lg:grid-cols-[minmax(0,1.55fr)_minmax(340px,1fr)]">
            <Card className="flex h-full flex-col gap-3 border-0 bg-white p-4 ring-0 sm:p-5">
              <CardHeader className="flex flex-row items-start justify-between gap-3 p-0">
                <div>
                  <CardTitle className="text-base font-semibold tracking-tight">
                    Spending overview
                  </CardTitle>
                  <p className="mt-0.5 text-xs text-[#617368]">
                    Select a month to view its expenses
                  </p>
                </div>
                <span className="rounded-full bg-[#f4f7f3] px-2.5 py-1 text-xs font-medium text-[#617368]">
                  INR
                </span>
              </CardHeader>
              <CardContent className="flex flex-1 flex-col p-0">
                <div
                  className="grid flex-1 min-h-[155px] grid-cols-6 items-end gap-3 border-b border-[#edf0ec] pb-2 sm:gap-5"
                  role="group"
                  aria-label={`Spending chart for the six months ending ${formatMonth(selectedMonth)}`}
                >
                  {chartMonths.map((month) => {
                    const height =
                      month.total === 0
                        ? 5
                        : Math.max((month.total / chartMaximum) * 115, 8);
                    const isSelected = month.key === selectedMonth;
                    return (
                      <button
                        key={month.key}
                        type="button"
                        onClick={() => setSelectedMonth(month.key)}
                        aria-pressed={isSelected}
                        aria-label={`${formatMonth(month.key)}: ${formatCurrency(month.total)}`}
                        className="flex h-full cursor-pointer flex-col items-center justify-end gap-1.5 rounded-full hover:bg-[#f3f7f2]"
                        title={`${formatMonth(month.key)}: ${formatCurrency(month.total)}`}
                      >
                        <div className="flex h-[120px] w-full max-w-10 items-end justify-center rounded-full bg-[#f1f5ef]">
                          <div
                            className={`w-full max-w-[38px] rounded-full transition-all ${
                              isSelected ? "bg-[#4b8057]" : "bg-[#a5cbb0]"
                            }`}
                            style={{ height: `${height}px` }}
                          />
                        </div>
                        <span
                          className={`text-xs ${
                            isSelected
                              ? "font-semibold text-[#4b8057]"
                              : "text-[#617368]"
                          }`}
                        >
                          {month.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <div className="mt-3 flex items-center justify-between text-xs">
                  <span className="text-[#617368]">Selected month</span>
                  <span className="font-semibold text-[#405847]">
                    {formatCurrency(totalSpent)}
                  </span>
                </div>
              </CardContent>
            </Card>

            <Card
              id="add-expense"
              className="order-first h-full lg:order-last gap-3 border-0 bg-white p-4 ring-0 sm:p-5"
            >
              <CardHeader className="p-0">
                <div className="flex items-center gap-2.5">
                  <span className="flex size-8 items-center justify-center rounded-full bg-[#edf4eb] text-[#4d8058]">
                    <ArrowUpRight size={16} aria-hidden="true" />
                  </span>
                  <div>
                    <CardTitle className="text-base font-semibold tracking-tight">
                      Add an expense
                    </CardTitle>
                    <p className="text-xs text-[#617368]">
                      Keep your spending up to date
                    </p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <ExpenseForm
                  key={selectedMonth}
                  onAdd={addExpense}
                  initialDate={
                    selectedMonth === todayDate.slice(0, 7)
                      ? todayDate
                      : `${selectedMonth}-01`
                  }
                />
              </CardContent>
            </Card>
          </div>

          <Card
            id="spending-breakdown"
            className="gap-3.5 border-0 bg-white p-4 ring-0 sm:p-5"
          >
            <CardHeader className="flex flex-row items-start justify-between gap-3 p-0">
              <div>
                <CardTitle className="text-base font-semibold tracking-tight">
                  Where it goes
                </CardTitle>
                <p className="mt-0.5 text-xs text-[#617368]">
                  Spending by category in {formatMonth(selectedMonth)}
                </p>
              </div>
              {largestCategory ? (
                <p className="text-xs text-[#617368]">
                  Top:{" "}
                  <span className="font-semibold text-[#405847]">
                    {largestCategory}
                  </span>
                </p>
              ) : (
                <Wallet size={17} className="text-[#617368]" aria-hidden="true" />
              )}
            </CardHeader>
            <CardContent className="p-0">
              {categoryTotals.length === 0 ? (
                <p className="rounded-full bg-[#f8faf7] px-4 py-4 text-center text-xs text-[#617368]">
                  Your category breakdown will appear after your first
                  expense.
                </p>
              ) : (
                <div className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
                  {categoryTotals.map(({ category, total }) => {
                    const { icon: CategoryIcon, color, track } =
                      categoryStyles[category];
                    const percentage =
                      totalSpent > 0 ? (total / totalSpent) * 100 : 0;
                    return (
                      <div key={category} className="space-y-1.5">
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2">
                            <span
                              className={`flex size-7 items-center justify-center rounded-full ${track}`}
                            >
                              <CategoryIcon
                                size={14}
                                className="text-[#65766a]"
                                aria-hidden="true"
                              />
                            </span>
                            <span className="text-xs font-medium text-[#56645a]">
                              {category}
                            </span>
                          </div>
                          <span className="text-xs font-semibold text-[#48584d]">
                            {formatCurrency(total)}
                            <span className="ml-1.5 font-normal text-[#78887d]">
                              {Math.round(percentage)}%
                            </span>
                          </span>
                        </div>
                        <div
                          className={`h-1.5 overflow-hidden rounded-full ${track}`}
                          role="progressbar"
                          aria-label={`${category} share of spending`}
                          aria-valuenow={Math.round(percentage)}
                          aria-valuemin={0}
                          aria-valuemax={100}
                        >
                          <div
                            className={`h-full rounded-full ${color}`}
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          <Card
            id="transactions"
            className="gap-0 overflow-hidden border-0 bg-white p-0 ring-0"
          >
            <CardHeader className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-4">
              <div>
                <CardTitle className="text-base font-semibold tracking-tight">
                  Recent transactions
                </CardTitle>
                <p className="mt-0.5 text-xs text-[#617368]">
                  {filteredExpenses.length}{" "}
                  {filteredExpenses.length === 1 ? "expense" : "expenses"} in{" "}
                  {formatMonth(selectedMonth)}
                </p>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <div className="relative">
                  <Search
                    size={15}
                    className="absolute top-1/2 left-3 -translate-y-1/2 text-[#617368]"
                    aria-hidden="true"
                  />
                  <Input
                    aria-label="Search transactions"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search expenses"
                    className="h-9 rounded-full border-[#e7ebe7] bg-[#fbfcfa] pl-9 text-xs shadow-none placeholder:text-[#617368] focus-visible:border-[#5b9468] focus-visible:ring-[#5b9468]/15 sm:w-[190px]"
                  />
                </div>
                <label htmlFor="category-filter" className="sr-only">
                  Filter by category
                </label>
                <select
                  id="category-filter"
                  value={selectedCategory}
                  onChange={(event) => setSelectedCategory(event.target.value)}
                  className="h-9 rounded-full border border-[#e7ebe7] bg-[#fbfcfa] px-3 text-xs text-[#68766c] outline-none focus:border-[#5b9468] focus:ring-3 focus:ring-[#5b9468]/15"
                >
                  <option>All categories</option>
                  {EXPENSE_CATEGORIES.map((category) => (
                    <option key={category}>{category}</option>
                  ))}
                </select>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {filteredExpenses.length === 0 ? (
                <div className="border-t border-[#edf0ec] px-5 py-9 text-center sm:px-6">
                  <span className="mx-auto flex size-10 items-center justify-center rounded-full bg-[#f1f5ef] text-[#719178]">
                    <ReceiptText size={18} aria-hidden="true" />
                  </span>
                  <p className="mt-2.5 text-sm font-medium text-[#58675c]">
                    {monthExpenses.length === 0
                      ? "Nothing recorded this month"
                      : "No matching expenses"}
                  </p>
                  <p className="mt-1 text-xs text-[#617368]">
                    {monthExpenses.length === 0
                      ? "Add an expense to start seeing your spending here."
                      : "Try a different search or category filter."}
                  </p>
                  {monthExpenses.length === 0 && (
                    <div className="mt-3.5 flex flex-wrap items-center justify-center gap-3">
                      <a
                        href="#add-expense" onClick={focusExpenseForm}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#4d8058] hover:text-[#315c3d]"
                      >
                        Add your first expense{" "}
                        <ArrowUpRight size={13} aria-hidden="true" />
                      </a>
                      {expenses.length === 0 && (
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => loadSeedExpenses(todayDate)}
                          className="h-8 rounded-full border-[#dce6dd] bg-white px-3 text-xs font-medium text-[#4d8058] shadow-none hover:bg-[#f3f7f2]"
                        >
                          Load sample data
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[620px] border-collapse text-left">
                    <thead>
                      <tr className="border-y border-[#edf0ec] bg-[#fbfcfa] text-xs font-medium tracking-wide text-[#617368] uppercase">
                        <th className="px-5 py-2.5">Description</th>
                        <th className="px-4 py-2.5">Category</th>
                        <th className="px-4 py-2.5">Date</th>
                        <th className="px-4 py-2.5 text-right">Amount</th>
                        <th className="w-12 px-4 py-2.5">
                          <span className="sr-only">Actions</span>
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {visibleExpenses.map((expense) => {
                        const { icon: CategoryIcon, track } =
                          categoryStyles[expense.category];
                        return (
                          <tr
                            key={expense.id}
                            className="border-b border-[#f0f2ef] last:border-0 hover:bg-[#fcfdfb]"
                          >
                            <td className="px-5 py-2.5">
                              <div className="flex items-center gap-2.5">
                                <span
                                  className={`flex size-7 shrink-0 items-center justify-center rounded-full ${track}`}
                                >
                                  <CategoryIcon
                                    size={14}
                                    className="text-[#65766a]"
                                    aria-hidden="true"
                                  />
                                </span>
                                <span className="max-w-[260px] truncate text-xs font-medium text-[#4b5c50]">
                                  {expense.title}
                                </span>
                              </div>
                            </td>
                            <td className="px-4 py-2.5 text-xs text-[#617368]">
                              {expense.category}
                            </td>
                            <td className="px-4 py-2.5 text-xs text-[#617368]">
                              {formatDate(expense.date)}
                            </td>
                            <td className="px-4 py-2.5 text-right text-xs font-semibold text-[#435448]">
                              {formatCurrency(expense.amount)}
                            </td>
                            <td className="px-4 py-2.5 text-right">
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon-sm"
                                aria-label={`Delete ${expense.title}`}
                                title={`Delete ${expense.title}`}
                                onClick={() => removeExpense(expense.id)}
                                className="text-[#617368] hover:bg-[#fff1ef] hover:text-[#ad584c]"
                              >
                                <Trash2 size={14} aria-hidden="true" />
                              </Button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
            {expenses.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#edf0ec] px-4 py-3 sm:px-5">
                <div className="flex items-center gap-3">
                  <span className="text-xs text-[#617368]">
                    Showing {visibleExpenses.length} of {filteredExpenses.length}{" "}
                    this month
                  </span>
                  {!hasActiveFilter &&
                    filteredExpenses.length > INITIAL_VISIBLE_TRANSACTIONS && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setShowAllTransactions((prev) => !prev)}
                        className="h-7 rounded-full px-2.5 text-xs font-medium text-[#4d8058] hover:bg-[#f1f6f1] hover:text-[#315c3d]"
                      >
                        {showAllTransactions
                          ? "Show less"
                          : `Show all ${filteredExpenses.length}`}
                      </Button>
                    )}
                </div>
                <span className="text-xs font-semibold text-[#66766a]">
                  Total: {formatCurrency(totalSpent)}
                </span>
              </div>
            )}
          </Card>

          <footer className="flex flex-col gap-1 pb-2 text-center text-xs text-[#a2aba4] sm:flex-row sm:justify-between sm:text-left">
            <span>Made for mindful spending.</span>
            <span>Your entries are saved locally on this device.</span>
          </footer>
        </div>
      </main>
    </div>
  );
}

export default ExpenseTracker;
