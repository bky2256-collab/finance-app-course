export interface QuoteResult {
  symbol: string
  price: number
  /** true when the price came from the live API, false when mocked/fallback. */
  live: boolean
}

interface FinnhubQuote {
  c: number // current price
  d: number | null // change
  pc: number // previous close
}

/**
 * Deterministic pseudo-price so the same ticker always mocks to the same value.
 * Keeps the UI sensible when no API key is configured.
 */
function mockPrice(symbol: string): number {
  let hash = 0
  for (let i = 0; i < symbol.length; i++) {
    hash = (hash * 31 + symbol.charCodeAt(i)) >>> 0
  }
  // Range roughly $20–$520.
  return Math.round((20 + (hash % 50000) / 100) * 100) / 100
}

/**
 * Resolve a quote for `symbol`. Uses the Finnhub API when a key is available
 * and the request succeeds; otherwise falls back to a deterministic mock price
 * (optionally seeded by the last known price) so the app stays usable.
 */
export async function fetchQuote(
  symbol: string,
  apiKey?: string,
  fallbackPrice?: number,
): Promise<QuoteResult> {
  const ticker = symbol.trim().toUpperCase()
  const key = apiKey?.trim() || (import.meta.env.VITE_STOCK_API_KEY as string | undefined)

  if (key) {
    try {
      const res = await fetch(
        `https://finnhub.io/api/v1/quote?symbol=${encodeURIComponent(ticker)}&token=${encodeURIComponent(key)}`,
      )
      if (res.ok) {
        const data = (await res.json()) as FinnhubQuote
        if (data && typeof data.c === 'number' && data.c > 0) {
          return { symbol: ticker, price: data.c, live: true }
        }
      }
    } catch (err) {
      console.warn(`fetchQuote: live request failed for ${ticker}`, err)
    }
  }

  return {
    symbol: ticker,
    price: fallbackPrice && fallbackPrice > 0 ? fallbackPrice : mockPrice(ticker),
    live: false,
  }
}
