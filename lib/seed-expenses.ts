import type { ExpenseCategory, ExpenseRecord } from "@/types/record";

interface SeedEntry {
  monthsAgo: number;
  day: number;
  title: string;
  amount: number;
  category: ExpenseCategory;
}

const SEED_ENTRIES: SeedEntry[] = [
  // Current month (covers all 8 categories)
  { monthsAgo: 0, day: 1, title: "Apartment rent", amount: 18500, category: "Housing" },
  { monthsAgo: 0, day: 3, title: "Fiber broadband plan", amount: 999, category: "Bills" },
  { monthsAgo: 0, day: 4, title: "Weekly groceries", amount: 2340, category: "Food & dining" },
  { monthsAgo: 0, day: 6, title: "Metro card recharge", amount: 800, category: "Transport" },
  { monthsAgo: 0, day: 8, title: "Electricity bill", amount: 2480, category: "Bills" },
  { monthsAgo: 0, day: 10, title: "Coffee & brunch", amount: 740, category: "Food & dining" },
  { monthsAgo: 0, day: 12, title: "Pharmacy & checkup", amount: 920, category: "Health" },
  { monthsAgo: 0, day: 14, title: "Running shoes", amount: 3499, category: "Shopping" },
  { monthsAgo: 0, day: 16, title: "Movie tickets & snacks", amount: 780, category: "Entertainment" },
  { monthsAgo: 0, day: 18, title: "Fresh vegetables & fruit", amount: 680, category: "Food & dining" },
  { monthsAgo: 0, day: 20, title: "Cab to railway station", amount: 640, category: "Transport" },
  { monthsAgo: 0, day: 21, title: "Dinner with friends", amount: 1850, category: "Food & dining" },
  { monthsAgo: 0, day: 22, title: "Birthday gift", amount: 1200, category: "Other" },

  // 1 month ago
  { monthsAgo: 1, day: 1, title: "Apartment rent", amount: 18500, category: "Housing" },
  { monthsAgo: 1, day: 4, title: "Electricity & water bill", amount: 2190, category: "Bills" },
  { monthsAgo: 1, day: 7, title: "Monthly groceries", amount: 4620, category: "Food & dining" },
  { monthsAgo: 1, day: 11, title: "Fuel refill", amount: 2100, category: "Transport" },
  { monthsAgo: 1, day: 15, title: "Winter jacket", amount: 3299, category: "Shopping" },
  { monthsAgo: 1, day: 19, title: "Streaming subscriptions", amount: 649, category: "Entertainment" },
  { monthsAgo: 1, day: 24, title: "Dental cleaning", amount: 1500, category: "Health" },

  // 2 months ago
  { monthsAgo: 2, day: 1, title: "Apartment rent", amount: 18500, category: "Housing" },
  { monthsAgo: 2, day: 5, title: "Broadband & mobile plan", amount: 1598, category: "Bills" },
  { monthsAgo: 2, day: 9, title: "Groceries & pantry", amount: 3980, category: "Food & dining" },
  { monthsAgo: 2, day: 13, title: "Festival gifts", amount: 4200, category: "Other" },
  { monthsAgo: 2, day: 18, title: "Auto & metro fares", amount: 1150, category: "Transport" },
  { monthsAgo: 2, day: 22, title: "Home decor & lights", amount: 2650, category: "Shopping" },
  { monthsAgo: 2, day: 26, title: "Concert tickets", amount: 2400, category: "Entertainment" },

  // 3 months ago
  { monthsAgo: 3, day: 1, title: "Apartment rent", amount: 18500, category: "Housing" },
  { monthsAgo: 3, day: 4, title: "Electricity bill", amount: 2860, category: "Bills" },
  { monthsAgo: 3, day: 8, title: "Supermarket run", amount: 4120, category: "Food & dining" },
  { monthsAgo: 3, day: 14, title: "Cab & fuel", amount: 1840, category: "Transport" },
  { monthsAgo: 3, day: 20, title: "Gym membership", amount: 1800, category: "Health" },
  { monthsAgo: 3, day: 25, title: "Weekend dinner", amount: 1620, category: "Food & dining" },

  // 4 months ago
  { monthsAgo: 4, day: 1, title: "Apartment rent", amount: 18500, category: "Housing" },
  { monthsAgo: 4, day: 6, title: "Broadband & utilities", amount: 2740, category: "Bills" },
  { monthsAgo: 4, day: 10, title: "Groceries & coffee", amount: 3750, category: "Food & dining" },
  { monthsAgo: 4, day: 15, title: "Train tickets", amount: 1960, category: "Transport" },
  { monthsAgo: 4, day: 21, title: "Headphones", amount: 4999, category: "Shopping" },
  { monthsAgo: 4, day: 27, title: "Movie night", amount: 650, category: "Entertainment" },

  // 5 months ago
  { monthsAgo: 5, day: 1, title: "Apartment rent", amount: 18500, category: "Housing" },
  { monthsAgo: 5, day: 5, title: "Electricity bill", amount: 3120, category: "Bills" },
  { monthsAgo: 5, day: 10, title: "Monthly groceries", amount: 4380, category: "Food & dining" },
  { monthsAgo: 5, day: 16, title: "Metro & cab rides", amount: 1320, category: "Transport" },
  { monthsAgo: 5, day: 22, title: "Annual health checkup", amount: 2800, category: "Health" },
  { monthsAgo: 5, day: 28, title: "Books & stationery", amount: 950, category: "Other" },
];

function formatDateKey(year: number, monthIndex: number, day: number) {
  const month = String(monthIndex + 1).padStart(2, "0");
  const dateDay = String(day).padStart(2, "0");
  return `${year}-${month}-${dateDay}`;
}

export function createSeedExpenses(todayDate: string): ExpenseRecord[] {
  const [todayYear, todayMonth, todayDay] = todayDate.split("-").map(Number);

  return SEED_ENTRIES.map((entry, index) => {
    const targetDate = new Date(todayYear, todayMonth - 1 - entry.monthsAgo, 1);
    const year = targetDate.getFullYear();
    const monthIndex = targetDate.getMonth();
    const lastDayOfMonth = new Date(year, monthIndex + 1, 0).getDate();
    const maxDay = entry.monthsAgo === 0 ? Math.min(todayDay, lastDayOfMonth) : lastDayOfMonth;
    const clampedDay = Math.max(1, Math.min(entry.day, maxDay));

    return {
      id: `seed-${entry.monthsAgo}-${index + 1}`,
      title: entry.title,
      amount: entry.amount,
      category: entry.category,
      date: formatDateKey(year, monthIndex, clampedDay),
    };
  });
}
