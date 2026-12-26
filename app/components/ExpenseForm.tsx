"use client";

import { useState, type FormEvent } from "react";
import { ArrowUpRight, CircleCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  EXPENSE_CATEGORIES,
  type ExpenseCategory,
  type NewExpense,
} from "@/types/record";

interface ExpenseFormProps {
  onAdd: (expense: NewExpense) => string;
  initialDate: string;
}

export default function ExpenseForm({ onAdd, initialDate }: ExpenseFormProps) {
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState<ExpenseCategory>("Food & dining");
  const [date, setDate] = useState(initialDate);
  const [error, setError] = useState("");
  const [added, setAdded] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const numericAmount = Number(amount);

    if (!title.trim() || !Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError("Enter a description and an amount greater than zero.");
      setAdded(false);
      return;
    }

    if (!date || Number.isNaN(new Date(`${date}T12:00:00`).getTime())) {
      setError("Choose a valid date for this expense.");
      setAdded(false);
      return;
    }

    const saveError = onAdd({
      title: title.trim(),
      amount: numericAmount,
      category,
      date,
    });
    if (saveError) {
      setError(saveError);
      setAdded(false);
      return;
    }
    setTitle("");
    setAmount("");
    setError("");
    setAdded(true);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="space-y-1.5">
        <Label htmlFor="expense-title" className="text-xs text-[#59675d]">
          What did you spend on?
        </Label>
        <Input
          id="expense-title"
          value={title}
          onChange={(event) => {
            setTitle(event.target.value);
            setAdded(false);
          }}
          placeholder="e.g. Weekly groceries"
          maxLength={80}
          required
          className="h-9 rounded-full border-[#e7ebe7] bg-[#fbfcfa] px-4 text-sm shadow-none placeholder:text-[#617368] focus-visible:border-[#5b9468] focus-visible:ring-[#5b9468]/15"
        />
      </div>

      <div className="grid min-[400px]:grid-cols-2 gap-2.5">
        <div className="space-y-1.5">
          <Label htmlFor="expense-amount" className="text-xs text-[#59675d]">
            Amount
          </Label>
          <div className="relative">
            <span className="absolute top-1/2 left-3 -translate-y-1/2 text-sm text-[#617368]">
              ₹
            </span>
            <Input
              id="expense-amount"
              type="number"
              min="0.01"
              step="0.01"
              value={amount}
              onChange={(event) => {
                setAmount(event.target.value);
                setAdded(false);
              }}
              placeholder="0.00"
              required
              className="h-9 rounded-full border-[#e7ebe7] bg-[#fbfcfa] pr-3 pl-7 text-sm shadow-none focus-visible:border-[#5b9468] focus-visible:ring-[#5b9468]/15"
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="expense-date" className="text-xs text-[#59675d]">
            Date
          </Label>
          <Input
            id="expense-date"
            type="date"
            value={date}
            onChange={(event) => {
              setDate(event.target.value);
              setAdded(false);
            }}
            required
            className="h-9 rounded-full border-[#e7ebe7] bg-[#fbfcfa] px-3.5 text-sm text-[#59675d] shadow-none focus-visible:border-[#5b9468] focus-visible:ring-[#5b9468]/15"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="expense-category" className="text-xs text-[#59675d]">
          Category
        </Label>
        <select
          id="expense-category"
          value={category}
          onChange={(event) => {
            setCategory(event.target.value as ExpenseCategory);
            setAdded(false);
          }}
          className="h-9 w-full rounded-full border border-[#e7ebe7] bg-[#fbfcfa] px-4 text-sm text-[#59675d] outline-none transition-colors focus:border-[#5b9468] focus:ring-3 focus:ring-[#5b9468]/15"
        >
          {EXPENSE_CATEGORIES.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <p role="alert" className="text-xs text-[#b54f45]">
          {error}
        </p>
      )}
      {added && (
        <p role="status" className="flex items-center gap-1.5 text-xs text-[#4a8256]">
          <CircleCheck size={14} aria-hidden="true" />
          Expense added to your ledger.
        </p>
      )}

      <Button
        type="submit"
        className="h-9 w-full rounded-full bg-[#184c39] text-sm font-medium text-white shadow-none hover:bg-[#254b30]"
      >
        Save expense
        <ArrowUpRight size={16} aria-hidden="true" />
      </Button>
    </form>
  );
}
