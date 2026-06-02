import { useMemo, useState } from 'react'
import { Plus, Search, Trash2 } from 'lucide-react'
import { Card, CardBody, CardHeader } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Select } from '../components/ui/Select'
import { Toggle } from '../components/ui/Toggle'
import { Table, TBody, Td, Th, THead, EmptyRow } from '../components/ui/Table'
import { useAppData } from '../context/AppDataContext'
import { categoriesFor, colorForCategory } from '../lib/categories'
import { formatCurrency, formatDate, todayISO } from '../lib/format'
import type { TransactionType } from '../types'

export function Transactions() {
  const { transactions, addTransaction, deleteTransaction } = useAppData()

  const [date, setDate] = useState(todayISO())
  const [amount, setAmount] = useState('')
  const [type, setType] = useState<TransactionType>('expense')
  const [category, setCategory] = useState(categoriesFor('expense')[0])
  const [isRecurring, setIsRecurring] = useState(false)
  const [note, setNote] = useState('')
  const [error, setError] = useState('')

  const [search, setSearch] = useState('')
  const [filterType, setFilterType] = useState<'all' | TransactionType>('all')

  function onTypeChange(next: TransactionType) {
    setType(next)
    setCategory(categoriesFor(next)[0])
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    const value = Number(amount)
    if (!Number.isFinite(value) || value <= 0) {
      setError('Enter an amount greater than 0.')
      return
    }
    addTransaction({
      date,
      amount: Math.round(value * 100) / 100,
      type,
      category,
      isRecurring,
      note: note.trim() || undefined,
    })
    // Reset (keep date + type for fast repeat entry)
    setAmount('')
    setNote('')
    setIsRecurring(false)
    setError('')
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return transactions
      .filter((t) => (filterType === 'all' ? true : t.type === filterType))
      .filter((t) =>
        q
          ? t.category.toLowerCase().includes(q) ||
            (t.note ?? '').toLowerCase().includes(q)
          : true,
      )
      .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
  }, [transactions, search, filterType])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Transactions</h1>
        <p className="text-sm text-slate-500">Track income and expenses.</p>
      </div>

      <Card>
        <CardHeader title="Add transaction" />
        <CardBody>
          <form onSubmit={onSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Input
              label="Date"
              type="date"
              name="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
            <Input
              label="Amount (USD)"
              type="number"
              name="amount"
              min="0"
              step="0.01"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
            <Select
              label="Type"
              name="type"
              value={type}
              onChange={(e) => onTypeChange(e.target.value as TransactionType)}
            >
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </Select>
            <Select
              label="Category"
              name="category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {categoriesFor(type).map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
            <Input
              label="Note (optional)"
              name="note"
              placeholder="e.g. Netflix"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
            <div className="flex items-end">
              <Toggle checked={isRecurring} onChange={setIsRecurring} label="Recurring" />
            </div>

            <div className="sm:col-span-2 lg:col-span-3 flex items-center gap-3">
              <Button type="submit">
                <Plus size={16} /> Add transaction
              </Button>
              {error && <span className="text-sm text-red-600">{error}</span>}
            </div>
          </form>
        </CardBody>
      </Card>

      <Card>
        <CardHeader
          title="History"
          subtitle={`${filtered.length} of ${transactions.length} shown`}
          action={
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="relative">
                <Search
                  size={16}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  className="w-44 rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
                  placeholder="Search…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <select
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
                value={filterType}
                onChange={(e) => setFilterType(e.target.value as 'all' | TransactionType)}
              >
                <option value="all">All</option>
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>
            </div>
          }
        />
        <Table>
          <THead>
            <tr>
              <Th>Date</Th>
              <Th>Category</Th>
              <Th>Note</Th>
              <Th className="text-right">Amount</Th>
              <Th className="text-right">Actions</Th>
            </tr>
          </THead>
          <TBody>
            {filtered.length === 0 ? (
              <EmptyRow colSpan={5}>No transactions yet. Add one above.</EmptyRow>
            ) : (
              filtered.map((t) => (
                <tr key={t.id} className="hover:bg-slate-50">
                  <Td className="whitespace-nowrap">{formatDate(t.date)}</Td>
                  <Td>
                    <span className="inline-flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: colorForCategory(t.category) }}
                      />
                      {t.category}
                      {t.isRecurring && (
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium uppercase text-slate-500">
                          Recurring
                        </span>
                      )}
                    </span>
                  </Td>
                  <Td className="max-w-[16rem] truncate text-slate-500">{t.note ?? '—'}</Td>
                  <Td
                    className={`text-right font-medium ${
                      t.type === 'income' ? 'text-green-600' : 'text-slate-900'
                    }`}
                  >
                    {t.type === 'income' ? '+' : '−'}
                    {formatCurrency(t.amount)}
                  </Td>
                  <Td className="text-right">
                    <button
                      onClick={() => deleteTransaction(t.id)}
                      className="rounded-md p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                      aria-label="Delete transaction"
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
