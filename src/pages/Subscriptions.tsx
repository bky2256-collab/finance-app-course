import { Repeat, Trash2 } from 'lucide-react'
import { Card, CardHeader } from '../components/ui/Card'
import { SummaryCard } from '../components/SummaryCard'
import { Table, TBody, Td, Th, THead, EmptyRow } from '../components/ui/Table'
import { useAppData } from '../context/AppDataContext'
import { recurringExpenses } from '../lib/calculations'
import { colorForCategory } from '../lib/categories'
import { formatCurrency, formatDate } from '../lib/format'

export function Subscriptions() {
  const { transactions, deleteTransaction } = useAppData()

  const subs = recurringExpenses(transactions).sort((a, b) =>
    a.date < b.date ? 1 : a.date > b.date ? -1 : 0,
  )
  const monthlyTotal = subs.reduce((sum, t) => sum + t.amount, 0)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Subscriptions</h1>
        <p className="text-sm text-slate-500">
          Recurring expenses you've flagged across your transactions.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <SummaryCard
          label="Recurring total"
          value={formatCurrency(monthlyTotal)}
          icon={Repeat}
          accent="bg-purple-50 text-purple-600"
          hint={`${subs.length} recurring expense(s)`}
        />
      </div>

      <Card>
        <CardHeader title="Recurring expenses" />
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
            {subs.length === 0 ? (
              <EmptyRow colSpan={5}>
                No recurring expenses yet. Toggle "Recurring" when adding a transaction.
              </EmptyRow>
            ) : (
              subs.map((t) => (
                <tr key={t.id} className="hover:bg-slate-50">
                  <Td className="whitespace-nowrap">{formatDate(t.date)}</Td>
                  <Td>
                    <span className="inline-flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: colorForCategory(t.category) }}
                      />
                      {t.category}
                    </span>
                  </Td>
                  <Td className="max-w-[16rem] truncate text-slate-500">{t.note ?? '—'}</Td>
                  <Td className="text-right font-medium text-slate-900">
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
