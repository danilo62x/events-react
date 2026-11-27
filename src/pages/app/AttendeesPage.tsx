import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useEventsStore } from '@/stores/events'
import { paginate } from '@/data/query'
import PageHeader from '@/components/app/PageHeader'
import AttendeeRow from '@/components/events/AttendeeRow'
import Pagination from '@/components/ui/Pagination'
import EmptyState from '@/components/ui/EmptyState'
import IconBase from '@/components/ui/IconBase'

const PER_PAGE = 12

export default function AttendeesPage() {
  const { t } = useTranslation()
  usePageTitle(t('attendees.title'))

  const attendees = useEventsStore((s) => s.attendees)
  const events = useEventsStore((s) => s.events)

  const [query, setQuery] = useState('')
  const [eventId, setEventId] = useState<number | ''>('')
  const [page, setPage] = useState(1)

  const filtered = useMemo(() => {
    let out = attendees
    if (eventId) out = out.filter((a) => a.eventId === eventId)
    const q = query.trim().toLowerCase()
    if (q) out = out.filter((a) => a.name.toLowerCase().includes(q) || a.email.toLowerCase().includes(q) || a.ticketCode.toLowerCase().includes(q))
    return out
  }, [attendees, eventId, query])

  const paged = useMemo(() => paginate(filtered, page, PER_PAGE), [filtered, page])

  return (
    <>
      <PageHeader title={t('attendees.title')} subtitle={t('attendees.subtitle')} />

      <div className="surface-card mb-4 flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
            <IconBase name="search" size={18} />
          </span>
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setPage(1)
            }}
            placeholder={t('common.search')}
            className="focus-ring h-11 w-full rounded-lg border border-themed bg-transparent pl-10 pr-3 text-sm text-body"
          />
        </div>
        <select
          value={eventId}
          onChange={(e) => {
            setEventId(e.target.value ? Number(e.target.value) : '')
            setPage(1)
          }}
          className="focus-ring h-11 rounded-lg border border-themed bg-transparent px-3 text-sm text-body"
        >
          <option value="">{t('attendees.allEvents')}</option>
          {events.map((e) => (
            <option key={e.id} value={e.id}>
              {e.title}
            </option>
          ))}
        </select>
      </div>

      {paged.items.length === 0 ? (
        <div className="surface-card rounded-2xl border">
          <EmptyState icon="users" title={t('common.noResults')} />
        </div>
      ) : (
        <>
          <div className="surface-card overflow-hidden rounded-2xl border">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-themed text-muted">
                    <th className="px-5 py-3 font-medium">{t('attendees.columns.attendee')}</th>
                    <th className="px-5 py-3 font-medium">{t('attendees.columns.tier')}</th>
                    <th className="px-5 py-3 font-medium">{t('attendees.columns.code')}</th>
                    <th className="px-5 py-3 font-medium">{t('attendees.columns.purchased')}</th>
                    <th className="px-5 py-3 font-medium">{t('attendees.columns.status')}</th>
                  </tr>
                </thead>
                <tbody>
                  {paged.items.map((a) => (
                    <AttendeeRow key={a.id} attendee={a} />
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className="mt-6">
            <Pagination page={paged.page} totalPages={paged.totalPages} onChange={setPage} />
          </div>
        </>
      )}
    </>
  )
}
