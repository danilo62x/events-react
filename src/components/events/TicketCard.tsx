import { useTranslation } from 'react-i18next'
import { formatDate, formatTime } from '@/lib/format'
import { CATEGORY_META } from './category'
import QrCode from './QrCode'
import StatusPill from './StatusPill'
import IconBase from '@/components/ui/IconBase'
import type { EventItem, Ticket } from '@/data/types'

interface Props {
  ticket: Ticket
  event?: EventItem
}

export default function TicketCard({ ticket, event }: Props) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const meta = event ? CATEGORY_META[event.category] : null

  return (
    <div className="surface-card flex flex-col overflow-hidden rounded-2xl border sm:flex-row">
      {/* Stub / details */}
      <div className="flex-1 p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted">
            <IconBase name={meta?.icon ?? 'ticket'} size={14} />
            {ticket.tierName}
          </span>
          <StatusPill kind="checkin" value={ticket.checkedIn} />
        </div>

        <h3 className="mt-2 text-lg font-semibold text-heading">{ticket.eventTitle}</h3>

        {event && (
          <div className="mt-3 space-y-1.5 text-sm text-muted">
            <p className="flex items-center gap-1.5">
              <IconBase name="calendar" size={15} />
              {formatDate(event.date, lang)} · {formatTime(event.date, lang)}
            </p>
            <p className="flex items-center gap-1.5">
              <IconBase name="map-pin" size={15} />
              {event.venue}, {event.city}
            </p>
            <p className="flex items-center gap-1.5">
              <IconBase name="user" size={15} />
              {ticket.attendeeName}
            </p>
          </div>
        )}
      </div>

      {/* Perforation + QR */}
      <div className="flex flex-col items-center justify-center gap-2 border-t border-dashed border-themed bg-gray-50 p-5 dark:bg-gray-900/40 sm:border-l sm:border-t-0">
        <div className="rounded-lg bg-white p-2 shadow-theme-xs">
          <QrCode value={ticket.code} size={120} />
        </div>
        <p className="font-mono text-xs font-medium text-heading">{ticket.code}</p>
        <p className="text-[11px] text-muted">{t('tickets.scanHint')}</p>
      </div>
    </div>
  )
}
