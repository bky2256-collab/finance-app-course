import type { StockHolding, Transaction } from '../types'

export function totalIncome(transactions: Transaction[]): number {
  return transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0)
}

export function totalExpenses(transactions: Transaction[]): number {
  return transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0)
}

export function cashBalance(transactions: Transaction[]): number {
  return totalIncome(transactions) - totalExpenses(transactions)
}

function isSameMonth(iso: string, ref: Date): boolean {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return false
  // Parse bare dates as local to match formatDate behaviour.
  if (/^\d{4}-\d{2}-\d{2}$/.test(iso)) {
    const [y, m] = iso.split('-').map(Number)
    return y === ref.getFullYear() && m - 1 === ref.getMonth()
  }
  return d.getFullYear() === ref.getFullYear() && d.getMonth() === ref.getMonth()
}

/** Total expense amount for the current calendar month. */
export function monthlySpending(transactions: Transaction[], ref = new Date()): number {
  return transactions
    .filter((t) => t.type === 'expense' && isSameMonth(t.date, ref))
    .reduce((sum, t) => sum + t.amount, 0)
}

export function portfolioValue(holdings: StockHolding[]): number {
  return holdings.reduce((sum, h) => sum + h.shares * h.lastPrice, 0)
}

export function netWorth(transactions: Transaction[], holdings: StockHolding[]): number {
  return cashBalance(transactions) + portfolioValue(holdings)
}

export interface CategoryTotal {
  category: string
  total: number
}

/** Expenses grouped by category, sorted high → low. */
export function expensesByCategory(transactions: Transaction[]): CategoryTotal[] {
  const map = new Map<string, number>()
  for (const t of transactions) {
    if (t.type !== 'expense') continue
    map.set(t.category, (map.get(t.category) ?? 0) + t.amount)
  }
  return Array.from(map.entries())
    .map(([category, total]) => ({ category, total }))
    .sort((a, b) => b.total - a.total)
}

export function recurringExpenses(transactions: Transaction[]): Transaction[] {
  return transactions.filter((t) => t.type === 'expense' && t.isRecurring)
}
