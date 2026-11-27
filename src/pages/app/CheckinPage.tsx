import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useEventsStore } from '@/stores/events'
import { computeMetrics } from '@/data/query'
import { formatTime } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader'
import CheckinScanner from '@/components/events/CheckinScanner'
import KpiCard from '@/components/events/KpiCard'
import IconBase from '@/components/ui/IconBase'

export default function CheckinPage() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  usePageTitle(t('checkin.title'))

  const tickets = useEventsStore((s) => s.tickets)
  const orders = useEventsStore((s) => s.orders)

  const m = computeMetrics(orders, tickets)
  const checkedIn = tickets.filter((tk) => tk.checkedIn).length

  const recent = useMemo(
    () =>
      tickets
        .filter((tk) => tk.checkedIn && tk.checkedInAt)
        .sort((a, b) => +new Date(b.checkedInAt!) - +new Date(a.checkedInAt!))
        .slice(0, 8),
    [tickets]
  )

  return (
    <>
      <PageHeader title={t('checkin.title')} subtitle={t('checkin.subtitle')} />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <KpiCard title={t('dashboard.kpis.ticketsSold')} value={m.ticketsSold} icon="ticket" accent="brand" />
        <KpiCard title={t('checkin.done')} value={checkedIn} icon="check-circle" accent="success" />
        <KpiCard title={t('dashboard.kpis.checkInRate')} value={`${m.checkInRate}%`} icon="scan" accent="warning" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <CheckinScanner />

        <div className="surface-card rounded-2xl border p-6">
          <h3 className="font-semibold text-heading">{t('checkin.recentTitle')}</h3>
          {recent.length === 0 ? (
            <p className="mt-6 text-center text-sm text-muted">{t('checkin.tryCode')}</p>
          ) : (
            <ul className="mt-4 divide-y divide-themed">
              {recent.map((tk) => (
                <li key={tk.id} className="flex items-center gap-3 py-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-success-50 text-success-600 dark:bg-success-500/15">
                    <IconBase name="check" size={16} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-heading">{tk.attendeeName}</p>
                    <p className="truncate text-xs text-muted">{tk.eventTitle} · {tk.tierName}</p>
                  </div>
                  <span className="text-xs text-muted">{tk.checkedInAt ? formatTime(tk.checkedInAt, lang) : ''}</span>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-4 rounded-lg border border-dashed border-themed p-3 text-xs text-muted">{t('checkin.tryCode')}</p>
        </div>
      </div>
    </>
  )
}
