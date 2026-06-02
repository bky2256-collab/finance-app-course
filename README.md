# Finance & Stock Tracker

A lightweight, single-user web app for tracking personal cash flow and a stock portfolio. All data lives in your browser's `localStorage` — no backend, no account.

## Stack
Vite + React + TypeScript · Tailwind CSS · react-router-dom · Recharts · lucide-react

## Getting started
```bash
npm install
npm run dev      # start the dev server (http://localhost:5173)
npm run build    # type-check + production build
npm run preview  # preview the production build
```

## Features
- **Dashboard** — Net worth, cash balance, monthly spending, portfolio value, and an expense-by-category pie chart.
- **Transactions** — Add income/expenses with categories, recurring toggle, and notes; searchable/filterable history with delete.
- **Portfolio** — Add tickers + share counts; live prices via Finnhub with a manual **Refresh** button.
- **Subscriptions** — Filtered view of recurring expenses with a running total.
- **Settings** — Paste a Finnhub API key (stored locally) to enable live quotes.

## Stock prices
The portfolio works out of the box using deterministic mock prices. For live quotes, add a free [Finnhub](https://finnhub.io/) key either:
- In the **Settings** page (stored in your browser), or
- Via a `.env` file: copy `.env.example` to `.env` and set `VITE_STOCK_API_KEY`.

The free Finnhub tier is rate-limited, so prices refresh only on load and when you click **Refresh prices**.

## Data
Everything is persisted under the `localStorage` key `fpt_data`. Currency is USD.
