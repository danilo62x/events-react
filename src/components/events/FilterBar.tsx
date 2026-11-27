import { useTranslation } from 'react-i18next'
import IconBase from '@/components/ui/IconBase'
import { ALL_CATEGORIES } from './category'
import type { EventFilters } from '@/data/query'

interface Props {
  filters: EventFilters
  cities: string[]
  onChange: (patch: Partial<EventFilters>) => void
  onClear: () => void
}

export default function FilterBar({ filters, cities, onChange, onClear }: Props) {
  const { t } = useTranslation()
  const hasFilters = Boolean(filters.query || filters.category || filters.city || filters.fromDate)

  const selectClass =
    'focus-ring h-11 rounded-lg border border-themed bg-transparent px-3 text-sm text-body'

  return (
    <div className="surface-card flex flex-col gap-3 rounded-2xl border p-4 lg:flex-row lg:items-center">
      <div className="relative flex-1">
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
          <IconBase name="search" size={18} />
        </span>
        <input
          value={filters.query ?? ''}
          onChange={(e) => onChange({ query: e.target.value })}
          placeholder={t('events.searchPlaceholder')}
          className="focus-ring h-11 w-full rounded-lg border border-themed bg-transparent pl-10 pr-3 text-sm text-body"
        />
      </div>

      <select
        value={filters.category ?? ''}
        onChange={(e) => onChange({ category: e.target.value as EventFilters['category'] })}
        className={selectClass}
      >
        <option value="">{t('events.allCategories')}</option>
        {ALL_CATEGORIES.map((c) => (
          <option key={c} value={c}>
            {t(`categories.${c}`)}
          </option>
        ))}
      </select>

      <select value={filters.city ?? ''} onChange={(e) => onChange({ city: e.target.value })} className={selectClass}>
        <option value="">{t('events.allCities')}</option>
        {cities.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>

      <input
        type="date"
        value={filters.fromDate ?? ''}
        onChange={(e) => onChange({ fromDate: e.target.value })}
        className={selectClass}
      />

      {hasFilters && (
        <button
          type="button"
          onClick={onClear}
          className="flex h-11 items-center gap-1.5 rounded-lg border border-themed px-4 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
        >
          <IconBase name="x" size={16} />
          {t('common.clear')}
        </button>
      )}
    </div>
  )
}
