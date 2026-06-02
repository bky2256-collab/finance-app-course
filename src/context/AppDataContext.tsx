import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { fetchQuote } from '../lib/stockApi'
import type { AppData, StockHolding, Transaction } from '../types'

const STORAGE_KEY = 'fpt_data'

const EMPTY: AppData = { transactions: [], holdings: [], apiKey: '' }

interface RefreshResult {
  updated: number
  anyLive: boolean
}

interface AppDataContextValue {
  transactions: Transaction[]
  holdings: StockHolding[]
  apiKey: string
  isRefreshing: boolean
  addTransaction: (input: Omit<Transaction, 'id'>) => void
  deleteTransaction: (id: string) => void
  addOrUpdateHolding: (symbol: string, shares: number) => Promise<void>
  deleteHolding: (symbol: string) => void
  setApiKey: (key: string) => void
  refreshPrices: () => Promise<RefreshResult>
}

const AppDataContext = createContext<AppDataContextValue | null>(null)

function newId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`
}

export function AppDataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useLocalStorage<AppData>(STORAGE_KEY, EMPTY)
  const [isRefreshing, setIsRefreshing] = useState(false)

  const addTransaction = useCallback(
    (input: Omit<Transaction, 'id'>) => {
      setData((prev) => ({
        ...prev,
        transactions: [{ ...input, id: newId() }, ...prev.transactions],
      }))
    },
    [setData],
  )

  const deleteTransaction = useCallback(
    (id: string) => {
      setData((prev) => ({
        ...prev,
        transactions: prev.transactions.filter((t) => t.id !== id),
      }))
    },
    [setData],
  )

  const addOrUpdateHolding = useCallback(
    async (symbol: string, shares: number) => {
      const ticker = symbol.trim().toUpperCase()
      if (!ticker || shares <= 0) return

      const existing = data.holdings.find((h) => h.symbol === ticker)
      const quote = await fetchQuote(ticker, data.apiKey, existing?.lastPrice)
      const holding: StockHolding = {
        symbol: ticker,
        shares,
        lastPrice: quote.price,
        lastUpdated: new Date().toISOString(),
      }
      setData((prev) => {
        const others = prev.holdings.filter((h) => h.symbol !== ticker)
        return { ...prev, holdings: [...others, holding] }
      })
    },
    [data.holdings, data.apiKey, setData],
  )

  const deleteHolding = useCallback(
    (symbol: string) => {
      setData((prev) => ({
        ...prev,
        holdings: prev.holdings.filter((h) => h.symbol !== symbol),
      }))
    },
    [setData],
  )

  const setApiKey = useCallback(
    (key: string) => {
      setData((prev) => ({ ...prev, apiKey: key.trim() }))
    },
    [setData],
  )

  const refreshPrices = useCallback(async (): Promise<RefreshResult> => {
    setIsRefreshing(true)
    try {
      const current = data.holdings
      if (current.length === 0) return { updated: 0, anyLive: false }

      const quotes = await Promise.all(
        current.map((h) => fetchQuote(h.symbol, data.apiKey, h.lastPrice)),
      )
      const now = new Date().toISOString()
      const bySymbol = new Map(quotes.map((q) => [q.symbol, q]))

      setData((prev) => ({
        ...prev,
        holdings: prev.holdings.map((h) => {
          const q = bySymbol.get(h.symbol)
          return q ? { ...h, lastPrice: q.price, lastUpdated: now } : h
        }),
      }))

      return { updated: quotes.length, anyLive: quotes.some((q) => q.live) }
    } finally {
      setIsRefreshing(false)
    }
  }, [data.holdings, data.apiKey, setData])

  const value = useMemo<AppDataContextValue>(
    () => ({
      transactions: data.transactions,
      holdings: data.holdings,
      apiKey: data.apiKey ?? '',
      isRefreshing,
      addTransaction,
      deleteTransaction,
      addOrUpdateHolding,
      deleteHolding,
      setApiKey,
      refreshPrices,
    }),
    [
      data,
      isRefreshing,
      addTransaction,
      deleteTransaction,
      addOrUpdateHolding,
      deleteHolding,
      setApiKey,
      refreshPrices,
    ],
  )

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>
}

export function useAppData(): AppDataContextValue {
  const ctx = useContext(AppDataContext)
  if (!ctx) throw new Error('useAppData must be used within an AppDataProvider')
  return ctx
}
