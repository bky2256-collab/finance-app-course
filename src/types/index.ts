export type TransactionType = 'income' | 'expense'

export interface Transaction {
  id: string
  date: string // ISO format (YYYY-MM-DD)
  amount: number
  type: TransactionType
  category: string
  isRecurring: boolean
  note?: string
}

export interface StockHolding {
  symbol: string // e.g. 'AAPL'
  shares: number
  lastPrice: number
  lastUpdated: string // ISO timestamp
}

export interface AppData {
  transactions: Transaction[]
  holdings: StockHolding[]
  apiKey?: string
}
