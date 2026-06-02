import { useEffect, useState } from 'react'
import { Plus, RefreshCw, Trash2, Info } from 'lucide-react'
import { Card, CardBody, CardHeader } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Table, TBody, Td, Th, THead, EmptyRow } from '../components/ui/Table'
import { useAppData } from '../context/AppDataContext'
import { formatCurrency, formatDate } from '../lib/format'
import { portfolioValue } from '../lib/calculations'

export function Portfolio() {
  const {
    holdings,
    apiKey,
    isRefreshing,
    addOrUpdateHolding,
    deleteHolding,
    refreshPrices,
  } = useAppData()

  const [symbol, setSymbol] = useState('')
  const [shares, setShares] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [status, setStatus] = useState('')

  // Fetch live prices once on mount when a key is configured.
  useEffect(() => {
    if (apiKey && holdings.length > 0) {
      void refreshPrices()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    const sharesNum = Number(shares)
    if (!symbol.trim()) {
      setError('Enter a ticker symbol.')
      return
    }
    if (!Number.isFinite(sharesNum) || sharesNum <= 0) {
      setError('Enter a share count greater than 0.')
      return
    }
    setError('')
    setSubmitting(true)
    try {
      await addOrUpdateHolding(symbol, sharesNum)
      setSymbol('')
      setShares('')
    } finally {
      setSubmitting(false)
    }
  }

  async function onRefresh() {
    const result = await refreshPrices()
    if (result.updated === 0) {
      setStatus('No holdings to refresh.')
    } else if (result.anyLive) {
      setStatus(`Updated ${result.updated} holding(s) with live prices.`)
    } else {
      setStatus('Updated with manual prices (add a Finnhub key in Settings for live data).')
    }
  }

  const total = portfolioValue(holdings)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Portfolio</h1>
        <p className="text-sm text-slate-500">Track your stock holdings and their value.</p>
      </div>

      {!apiKey && (
        <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <Info size={16} className="mt-0.5 flex-shrink-0" />
          <span>
            No stock API key set — prices are simulated. Add a free Finnhub key in{' '}
            <span className="font-medium">Settings</span> for live quotes.
          </span>
        </div>
      )}

      <Card>
        <CardHeader title="Add / update holding" />
        <CardBody>
          <form onSubmit={onSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Input
              label="Ticker symbol"
              name="symbol"
              placeholder="AAPL"
              value={symbol}
              onChange={(e) => setSymbol(e.target.value.toUpperCase())}
            />
            <Input
              label="Shares"
              type="number"
              name="shares"
              min="0"
              step="any"
              placeholder="0"
              value={shares}
              onChange={(e) => setShares(e.target.value)}
            />
            <div className="flex items-end">
              <Button type="submit" disabled={submitting}>
                <Plus size={16} /> {submitting ? 'Fetching…' : 'Save holding'}
              </Button>
            </div>
            {error && (
              <span className="text-sm text-red-600 sm:col-span-3">{error}</span>
            )}
          </form>
          <p className="mt-3 text-xs text-slate-400">
            Adding an existing ticker overwrites its share count.
          </p>
        </CardBody>
      </Card>

      <Card>
        <CardHeader
          title="Holdings"
          subtitle={`Total value ${formatCurrency(total)}`}
          action={
            <Button variant="secondary" onClick={onRefresh} disabled={isRefreshing}>
              <RefreshCw size={16} className={isRefreshing ? 'animate-spin' : ''} />
              {isRefreshing ? 'Refreshing…' : 'Refresh prices'}
            </Button>
          }
        />
        {status && (
          <div className="border-b border-slate-100 bg-slate-50 px-5 py-2 text-xs text-slate-500">
            {status}
          </div>
        )}
        <Table>
          <THead>
            <tr>
              <Th>Symbol</Th>
              <Th className="text-right">Shares</Th>
              <Th className="text-right">Price</Th>
              <Th className="text-right">Value</Th>
              <Th>Updated</Th>
              <Th className="text-right">Actions</Th>
            </tr>
          </THead>
          <TBody>
            {holdings.length === 0 ? (
              <EmptyRow colSpan={6}>No holdings yet. Add a ticker above.</EmptyRow>
            ) : (
              [...holdings]
                .sort((a, b) => a.symbol.localeCompare(b.symbol))
                .map((h) => (
                  <tr key={h.symbol} className="hover:bg-slate-50">
                    <Td className="font-semibold text-slate-900">{h.symbol}</Td>
                    <Td className="text-right">{h.shares}</Td>
                    <Td className="text-right">{formatCurrency(h.lastPrice)}</Td>
                    <Td className="text-right font-medium text-slate-900">
                      {formatCurrency(h.shares * h.lastPrice)}
                    </Td>
                    <Td className="whitespace-nowrap text-xs text-slate-400">
                      {formatDate(h.lastUpdated)}
                    </Td>
                    <Td className="text-right">
                      <button
                        onClick={() => deleteHolding(h.symbol)}
                        className="rounded-md p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                        aria-label={`Delete ${h.symbol}`}
                      >
                        <Trash2 size={16} />
                      </button>
                    </Td>
                  </tr>
                ))
            )}
          </TBody>
        </Table>
      </Card>
    </div>
  )
}
