# Pennywise Expense Tracker

A responsive personal expense tracker built with Next.js, React, TypeScript, and Tailwind CSS.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Use `npm run lint` and `npx tsc --noEmit` to check the code.

## What it does

- Add expenses with a description, amount, date, and category.
- Review monthly totals, daily average, a six-month spending chart, and category breakdown.
- Search and filter transactions, or delete an entry.
- Export all recorded expenses as a CSV file.
- Save expenses in this browser's local storage. No account or server database is used.

## File guide

### App and user interface

- `app/page.tsx` — the home route; renders the expense tracker.
- `app/layout.tsx` — shared HTML layout, Geist fonts, and browser-tab metadata.
- `app/globals.css` — Tailwind setup, shared theme colors, and base page styles.
- `app/components/ExpenseTracker.tsx` — dashboard, summaries, chart, filters, transaction list, local-storage subscription, and CSV download.
- `app/components/ExpenseForm.tsx` — validates and submits a new expense.
- `app/components/MetricCard.tsx` — reusable summary card used for the monthly metrics.
- `app/favicon.ico` — browser tab icon.

### Data and shared UI

- `types/record.ts` — expense and category TypeScript types.
- `lib/expenses.ts` — currency/date helpers, local-storage data validation and updates, and CSV formatting.
- `lib/utils.ts` — shared class-name utility export.
- `components/ui/badge.tsx` — small status/category label primitive.
- `components/ui/button.tsx` — styled button variants and sizes.
- `components/ui/card.tsx` — composable card, header, content, and footer primitives.
- `components/ui/dialog.tsx` — accessible modal/dialog primitives.
- `components/ui/input.tsx` — shared styled form input.
- `components/ui/label.tsx` — accessible form label.
- `components/ui/select.tsx` — accessible dropdown primitives.
- `components/ui/table.tsx` — composable responsive table primitives.

### Project configuration and assets

- `package.json` — project scripts and dependency declarations.
- `package-lock.json` — exact npm dependency versions.
- `tsconfig.json` — TypeScript compiler settings and the `@/` import alias.
- `next.config.ts` — Next.js and Turbopack options.
- `eslint.config.mjs` — ESLint rules for Next.js and TypeScript.
- `components.json` — shadcn/ui generator settings and aliases.
- `next-env.d.ts` — Next.js-generated TypeScript references.
- `AGENTS.md` — project-specific instructions for coding agents.
- `.gitignore` — files and folders Git should ignore.
- `public/file.svg`, `public/globe.svg`, `public/next.svg`, `public/vercel.svg`, and `public/window.svg` — static starter SVG assets; the tracker does not currently use them.
- `models/` and `tests/` — currently empty; there is no database model or test suite yet.

## Data storage

Expenses are stored under the `pennywise-expenses` key in the browser's local storage. They are not synced to another device and can be removed by clearing this site's browser data.
