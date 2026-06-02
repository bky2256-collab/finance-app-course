import { useState } from 'react'
import { KeyRound, Check } from 'lucide-react'
import { Card, CardBody, CardHeader } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { useAppData } from '../context/AppDataContext'

export function Settings() {
  const { apiKey, setApiKey, holdings, transactions } = useAppData()
  const [draft, setDraft] = useState(apiKey)
  const [saved, setSaved] = useState(false)

  function onSave(e: React.FormEvent) {
    e.preventDefault()
    setApiKey(draft)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  function onClearKey() {
    setApiKey('')
    setDraft('')
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Settings</h1>
        <p className="text-sm text-slate-500">Configure your stock data source.</p>
      </div>

      <Card>
        <CardHeader
          title="Stock API key"
          subtitle="Finnhub.io free key for live quotes. Stored in your browser only."
        />
        <CardBody>
          <form onSubmit={onSave} className="space-y-4">
            <div className="flex items-end gap-3">
              <div className="flex-1">
                <Input
                  label="Finnhub API key"
                  type="password"
                  name="apiKey"
                  placeholder="Paste your key…"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                />
              </div>
              <Button type="submit">
                {saved ? <Check size={16} /> : <KeyRound size={16} />}
                {saved ? 'Saved' : 'Save key'}
              </Button>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
                  apiKey
                    ? 'bg-green-50 text-green-700'
                    : 'bg-amber-50 text-amber-700'
                }`}
              >
                {apiKey ? 'Live quotes enabled' : 'Using simulated prices'}
              </span>
              {apiKey && (
                <button
                  type="button"
                  onClick={onClearKey}
                  className="text-slate-500 hover:text-red-600 hover:underline"
                >
                  Clear key
                </button>
              )}
            </div>
          </form>

          <p className="mt-4 text-xs text-slate-400">
            Get a free key at{' '}
            <a
              href="https://finnhub.io/"
              target="_blank"
              rel="noreferrer"
              className="text-brand-600 hover:underline"
            >
              finnhub.io
            </a>
            . Without a key, the portfolio uses deterministic mock prices so the app stays usable.
          </p>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Data" subtitle="Everything is stored locally under the key fpt_data." />
        <CardBody>
          <div className="grid grid-cols-2 gap-4 text-sm sm:max-w-sm">
            <div className="rounded-lg border border-slate-100 px-4 py-3">
              <div className="text-2xl font-semibold text-slate-900">{transactions.length}</div>
              <div className="text-slate-500">Transactions</div>
            </div>
            <div className="rounded-lg border border-slate-100 px-4 py-3">
              <div className="text-2xl font-semibold text-slate-900">{holdings.length}</div>
              <div className="text-slate-500">Holdings</div>
            </div>
          </div>
        </CardBody>
      </Card>
    </div>
  )
}
