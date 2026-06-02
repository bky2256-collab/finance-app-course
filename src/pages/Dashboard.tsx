import { Link } from 'react-router-dom'
import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { Wallet, TrendingDown, LineChart as LineChartIcon, PiggyBank } from 'lucide-react'
import { Card, CardBody, CardHeader } from '../components/ui/Card'
import { SummaryCard } from '../components/SummaryCard'
import { useAppData } from '../context/AppDataContext'
import { colorForCategory } from '../lib/categories'
import { formatCurrency } from '../lib/format'
import {
  cashBalance,
  expensesByCategory,
  monthlySpending,
  netWorth,
  portfolioValue,
} from '../lib/calculations'

export function Dashboard() {
  const { transactions, holdings } = useAppData()

  const net = netWorth(transactions, holdings)
  const cash = cashBalance(transactions)
  const spending = monthlySpending(transactions)
  const portfolio = portfolioValue(holdings)
  const breakdown = expensesByCategory(transactions)

  const monthLabel = new Date().toLocaleDateString('en-US', { month: 'long' })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Dashboard</h1>
        <p className="text-sm text-slate-500">Your financial snapshot at a glance.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SummaryCard
          label="Net Worth"
          value={formatCurrency(net)}
          icon={PiggyBank}
          accent="bg-brand-50 text-brand-600"
          hint="Cash balance + portfolio"
        />
        <SummaryCard
          label="Cash Balance"
          value={formatCurrency(cash)}
          icon={Wallet}
          accent="bg-green-50 text-green-600"
          hint="All income − expenses"
        />
        <SummaryCard
          label={`${monthLabel} Spending`}
          value={formatCurrency(spending)}
          icon={TrendingDown}
          accent="bg-orange-50 text-orange-600"
          hint="Expenses this month"
        />
        <SummaryCard
          label="Portfolio Value"
          value={formatCurrency(portfolio)}
          icon={LineChartIcon}
          accent="bg-purple-50 text-purple-600"
          hint={`${holdings.length} holding(s)`}
        />
      </div>

      <Card>
        <CardHeader title="Expense breakdown" subtitle="By category (all time)" />
        <CardBody>
          {breakdown.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-400">
              No expenses recorded yet.{' '}
              <Link to="/transactions" className="font-medium text-brand-600 hover:underline">
                Add a transaction
              </Link>
              .
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={breakdown}
                      dataKey="total"
                      nameKey="category"
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={2}
                    >
                      {breakdown.map((entry) => (
                        <Cell key={entry.category} fill={colorForCategory(entry.category)} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value: number) => formatCurrency(value)}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="space-y-2">
                {breakdown.map((row) => (
                  <div
                    key={row.category}
                    className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2 text-sm"
                  >
                    <span className="inline-flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: colorForCategory(row.category) }}
                      />
                      {row.category}
                    </span>
                    <span className="font-medium text-slate-900">
                      {formatCurrency(row.total)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  )
}
