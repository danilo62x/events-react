import { useTranslation } from 'react-i18next'
import { formatDate } from '@/lib/format'
import StatusPill from './StatusPill'
import Avatar from '@/components/ui/Avatar'
import type { Attendee } from '@/data/types'

interface Props {
  attendee: Attendee
}

export default function AttendeeRow({ attendee }: Props) {
  const { i18n } = useTranslation()
  const lang = i18n.language

  return (
    <tr className="border-b border-themed last:border-0 hover:bg-gray-50 dark:hover:bg-white/5">
      <td className="px-5 py-3">
        <div className="flex items-center gap-3">
          <Avatar name={attendee.name} size="sm" />
          <div className="min-w-0">
            <p className="font-medium text-heading">{attendee.name}</p>
            <p className="truncate text-xs text-muted">{attendee.email}</p>
          </div>
        </div>
      </td>
      <td className="px-5 py-3 text-muted">{attendee.tierName}</td>
      <td className="px-5 py-3 font-mono text-xs text-body">{attendee.ticketCode}</td>
      <td className="px-5 py-3 text-muted">{formatDate(attendee.purchasedAt, lang)}</td>
      <td className="px-5 py-3">
        <StatusPill kind="checkin" value={attendee.checkedIn} />
      </td>
    </tr>
  )
}
