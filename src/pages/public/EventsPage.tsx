import { useMemo, useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useEventsStore } from '@/stores/events'
import {
  filterEvents,
  publishedEvents,
  uniqueCities,
  eventPriceFrom,
  paginate,
  type EventFilters,
} from '@/data/query'
import type { EventCategory } from '@/data/types'
import EventCard from '@/components/events/EventCard'
import FilterBar from '@/components/events/FilterBar'
import Pagination from '@/components/ui/Pagination'
import EmptyState from '@/components/ui/EmptyState'

const PER_PAGE = 9

export default function EventsPage() {
  const { t } = useTranslation()
  usePageTitle(t('events.title'))
  const events = useEventsStore((s) => s.events)
  const tiers = useEventsStore((s) => s.tiers)
  const [searchParams] = useSearchParams()

  const [filters, setFilters] = useState<EventFilters>({
    query: searchParams.get('q') ?? '',
    category: (searchParams.get('cat') as EventCategory) ?? '',
    city: '',
    fromDate: '',
  })
  const [page, setPage] = useState(1)

  // Sync from URL when navigating in from home links.
  useEffect(() => {
    setFilters((f) => ({
      ...f,
      query: searchParams.get('q') ?? '',
      category: (searchParams.get('cat') as EventCategory) ?? '',
    }))
  }, [searchParams])

  const published = useMemo(() => publishedEvents(events), [events])
  const cities = useMemo(() => uniqueCities(published), [published])
  const filtered = useMemo(() => filterEvents(published, filters), [published, filters])
  const paged = useMemo(() => paginate(filtered, page, PER_PAGE), [filtered, page])

  const patch = (p: Partial<EventFilters>) => {
    setFilters((f) => ({ ...f, ...p }))
    setPage(1)
  }
  const clear = () => {
    setFilters({ query: '', category: '', city: '', fromDate: '' })
    setPage(1)
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-heading">{t('events.title')}</h1>
      <p className="mt-1 text-sm text-muted">{t('events.subtitle', { count: filtered.length })}</p>

      <div className="mt-6">
        <FilterBar filters={filters} cities={cities} onChange={patch} onClear={clear} />
      </div>

      {paged.items.length === 0 ? (
        <div className="surface-card mt-8 rounded-2xl border">
          <EmptyState icon="calendar" title={t('events.empty')} description={t('events.emptyDesc')} />
        </div>
      ) : (
        <>
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {paged.items.map((e) => (
              <EventCard key={e.id} event={e} priceFrom={eventPriceFrom(tiers, e.id)} />
            ))}
          </div>
          <div className="mt-10">
            <Pagination page={paged.page} totalPages={paged.totalPages} onChange={setPage} />
          </div>
        </>
      )}
    </div>
  )
}
