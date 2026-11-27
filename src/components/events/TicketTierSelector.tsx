import { useTranslation } from 'react-i18next'
import { formatCurrency } from '@/lib/format'
import { tierRemaining } from '@/data/query'
import QuantityStepper from '@/components/ui/QuantityStepper'
import type { TicketTier } from '@/data/types'

interface Props {
  tiers: TicketTier[]
  quantities: Record<string, number>
  onChange: (tierId: string, qty: number) => void
}

export default function TicketTierSelector({ tiers, quantities, onChange }: Props) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language

  return (
    <div className="space-y-3">
      {tiers.map((tier) => {
        const remaining = tierRemaining(tier)
        const soldOut = !tier.active || remaining === 0
        const qty = quantities[tier.id] ?? 0
        const pct = tier.total === 0 ? 0 : Math.round((tier.sold / tier.total) * 100)

        return (
          <div
            key={tier.id}
            className={`rounded-xl border p-4 transition ${
              qty > 0 ? 'border-brand-500 bg-brand-50/50 dark:bg-brand-500/10' : 'border-themed'
            } ${soldOut ? 'opacity-60' : ''}`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-semibold text-heading">{tier.name}</p>
                <p className="mt-0.5 text-lg font-bold text-brand-600 dark:text-brand-400">
                  {formatCurrency(tier.price, lang)}
                </p>
              </div>
              {soldOut ? (
                <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                  {t('event.soldOut')}
                </span>
              ) : (
                <QuantityStepper
                  value={qty}
                  min={0}
                  max={Math.min(10, remaining)}
                  size="sm"
                  onChange={(v) => onChange(tier.id, v)}
                />
              )}
            </div>

            {!soldOut && (
              <div className="mt-3">
                <div className="h-1.5 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                  <div className="h-full rounded-full bg-brand-500" style={{ width: `${pct}%` }} />
                </div>
                <p className="mt-1.5 text-xs text-muted">
                  {t('event.remaining', { count: remaining })}
                </p>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
