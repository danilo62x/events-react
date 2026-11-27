import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useEventsStore } from '@/stores/events'
import { formatCurrency } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader'
import KpiCard from '@/components/events/KpiCard'
import IconBase from '@/components/ui/IconBase'

export default function FinancePage() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  usePageTitle(t('finance.title'))

  const events = useEventsStore((s) => s.events)
  const orders = useEventsStore((s) => s.orders)

  const rows = useMemo(() => {
    const byEvent = new Map<number, { sold: number; gross: number; fee: number }>()
    for (const o of orders.filter((x) => x.status === 'paid')) {
      for (const l of o.lines) {
        const e = byEvent.get(l.eventId) ?? { sold: 0, gross: 0, fee: 0 }
        e.sold += l.qty
        e.gross += l.unitPrice * l.qty
        byEvent.set(l.eventId, e)
      }
    }
    // distribute order fee proportionally is overkill; apply flat 10% per line gross
    return [...byEvent.entries()]
      .map(([eventId, v]) => {
        const fee = Math.round(v.gross * 0.1 * 100) / 100
        const ev = events.find((e) => e.id === eventId)
        return { eventId, title: ev?.title ?? '—', sold: v.sold, gross: v.gross, fee, net: v.gross - fee }
      })
      .sort((a, b) => b.gross - a.gross)
  }, [orders, events])

  const gross = rows.reduce((s, r) => s + r.gross, 0)
  const fees = rows.reduce((s, r) => s + r.fee, 0)
  const net = gross - fees
  const pending = orders.filter((o) => o.status === 'pending').reduce((s, o) => s + o.total, 0)

  return (
    <>
      <PageHeader title={t('finance.title')} subtitle={t('finance.subtitle')} />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard title={t('finance.kpis.gross')} value={formatCurrency(gross, lang)} icon="dollar" accent="brand" />
        <KpiCard title={t('finance.kpis.fees')} value={formatCurrency(fees, lang)} icon="trending-down" accent="error" />
        <KpiCard title={t('finance.kpis.net')} value={formatCurrency(net, lang)} icon="trending-up" accent="success" />
        <KpiCard title={t('finance.kpis.pending')} value={formatCurrency(pending, lang)} icon="clock" accent="warning" />
      </div>

      <div className="surface-card mt-6 overflow-hidden rounded-2xl border">
        <div className="border-b border-themed px-5 py-4">
          <h3 className="font-semibold text-heading">{t('finance.byEventTitle')}</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-themed text-muted">
                <th className="px-5 py-3 font-medium">{t('finance.columns.event')}</th>
                <th className="px-5 py-3 font-medium">{t('finance.columns.sold')}</th>
                <th className="px-5 py-3 text-right font-medium">{t('finance.columns.gross')}</th>
                <th className="px-5 py-3 text-right font-medium">{t('finance.columns.fee')}</th>
                <th className="px-5 py-3 text-right font-medium">{t('finance.columns.net')}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.eventId} className="border-b border-themed last:border-0">
                  <td className="px-5 py-3 font-medium text-heading">{r.title}</td>
                  <td className="px-5 py-3 text-body">{r.sold}</td>
                  <td className="px-5 py-3 text-right text-body">{formatCurrency(r.gross, lang)}</td>
                  <td className="px-5 py-3 text-right text-error-600">-{formatCurrency(r.fee, lang)}</td>
                  <td className="px-5 py-3 text-right font-semibold text-heading">{formatCurrency(r.net, lang)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex items-center gap-2 border-t border-themed px-5 py-3 text-xs text-muted">
          <IconBase name="info" size={14} />
          {t('finance.payoutNote')}
        </div>
      </div>
    </>
  )
}
