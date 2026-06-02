import type { ComponentType, ReactNode } from 'react'
import type { LucideProps } from 'lucide-react'
import { Card } from './ui/Card'

interface SummaryCardProps {
  label: string
  value: ReactNode
  icon: ComponentType<LucideProps>
  accent?: string // tailwind text/bg color classes for the icon chip
  hint?: ReactNode
}

export function SummaryCard({
  label,
  value,
  icon: Icon,
  accent = 'bg-brand-50 text-brand-600',
  hint,
}: SummaryCardProps) {
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-slate-500">{label}</span>
        <span className={`flex h-9 w-9 items-center justify-center rounded-lg ${accent}`}>
          <Icon size={18} />
        </span>
      </div>
      <div className="mt-3 text-2xl font-semibold text-slate-900">{value}</div>
      {hint && <div className="mt-1 text-xs text-slate-400">{hint}</div>}
    </Card>
  )
}
