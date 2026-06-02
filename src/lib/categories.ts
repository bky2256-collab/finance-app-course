import type { TransactionType } from '../types'

export const EXPENSE_CATEGORIES = [
  'Rent/Mortgage',
  'Food',
  'Subscriptions',
  'Utilities',
  'Transport',
  'Entertainment',
  'Health',
  'Misc',
] as const

export const INCOME_CATEGORIES = [
  'Salary',
  'Dividends',
  'Side Hustle',
  'Misc',
] as const

export function categoriesFor(type: TransactionType): readonly string[] {
  return type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES
}

// Stable color palette for category charts/badges.
export const CATEGORY_COLORS: Record<string, string> = {
  'Rent/Mortgage': '#2f7df6',
  Food: '#f97316',
  Subscriptions: '#a855f7',
  Utilities: '#0ea5e9',
  Transport: '#14b8a6',
  Entertainment: '#ec4899',
  Health: '#ef4444',
  Misc: '#94a3b8',
  Salary: '#22c55e',
  Dividends: '#84cc16',
  'Side Hustle': '#eab308',
}

export function colorForCategory(category: string): string {
  return CATEGORY_COLORS[category] ?? '#94a3b8'
}
