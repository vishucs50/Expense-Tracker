import { Suspense } from "react";
import { connection } from "next/server";
import ExpenseTracker from "./components/ExpenseTracker";

export default function Home() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#f7f8f5] text-sm text-[#748078]">
          Getting your tracker ready…
        </main>
      }
    >
      <CurrentMonthTracker />
    </Suspense>
  );
}

async function CurrentMonthTracker() {
  await connection();
  const today = new Date();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const todayDate = `${today.getFullYear()}-${month}-${String(
    today.getDate(),
  ).padStart(2, "0")}`;

  return (
    <ExpenseTracker
      initialMonth={`${today.getFullYear()}-${month}`}
      todayDate={todayDate}
    />
  );
}
