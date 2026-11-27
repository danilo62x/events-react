import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useEventsStore } from '@/stores/events'
import TicketCard from '@/components/events/TicketCard'
import EmptyState from '@/components/ui/EmptyState'
import IconBase from '@/components/ui/IconBase'

export default function MyTicketsPage() {
  const { t } = useTranslation()
  usePageTitle(t('tickets.title'))
  const tickets = useEventsStore((s) => s.tickets)
  const events = useEventsStore((s) => s.events)

  // Show the most recent tickets first; cap so the demo list stays readable.
  const visible = useMemo(() => tickets.slice(0, 12), [tickets])
  const eventById = useMemo(() => new Map(events.map((e) => [e.id, e])), [events])

  if (visible.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6">
        <EmptyState
          icon="ticket"
          title={t('tickets.empty')}
          description={t('tickets.emptyDesc')}
          action={
            <Link to="/eventos" className="rounded-lg bg-brand-500 px-6 py-3 text-sm font-medium text-white hover:bg-brand-600">
              {t('tickets.explore')}
            </Link>
          }
        />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-heading">{t('tickets.title')}</h1>
      <p className="mt-1 text-sm text-muted">{t('tickets.subtitle')}</p>

      <div className="mt-4 flex items-start gap-3 rounded-xl border border-dashed border-themed bg-gray-50/60 p-4 text-sm dark:bg-gray-900/40">
        <IconBase name="info" size={18} className="mt-0.5 text-brand-500" />
        <div>
          <p className="font-medium text-body">{t('tickets.demoTitle')}</p>
          <p className="text-muted">{t('tickets.demoDesc')}</p>
        </div>
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        {visible.map((ticket) => (
          <TicketCard key={ticket.id} ticket={ticket} event={eventById.get(ticket.eventId)} />
        ))}
      </div>
    </div>
  )
}
