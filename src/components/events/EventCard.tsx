import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { formatCurrency, formatDate, formatTime } from '@/lib/format'
import { CATEGORY_META } from './category'
import Badge from '@/components/ui/Badge'
import IconBase from '@/components/ui/IconBase'
import type { EventItem } from '@/data/types'

interface Props {
  event: EventItem
  priceFrom?: number
}

export default function EventCard({ event, priceFrom }: Props) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const meta = CATEGORY_META[event.category]

  return (
    <Link
      to={`/eventos/${event.slug}`}
      className="surface-card group flex flex-col overflow-hidden rounded-2xl border transition hover:-translate-y-0.5 hover:shadow-theme-md"
    >
      <div className="relative aspect-[16/9] overflow-hidden bg-gray-100 dark:bg-gray-800">
        <img
          src={event.cover}
          alt={event.title}
          loading="lazy"
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />
        <div className="absolute left-3 top-3">
          <Badge color={meta.color} icon={meta.icon} variant="solid">
            {t(`categories.${event.category}`)}
          </Badge>
        </div>
        <div className="absolute right-3 top-3 rounded-lg bg-gray-900/70 px-2.5 py-1 text-center text-white backdrop-blur">
          <p className="text-xs font-bold leading-none">
            {new Date(event.date).getDate().toString().padStart(2, '0')}
          </p>
          <p className="text-[10px] uppercase">
            {new Intl.DateTimeFormat(lang, { month: 'short' }).format(new Date(event.date))}
          </p>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="line-clamp-1 text-base font-semibold text-heading">{event.title}</h3>
        <div className="mt-2 space-y-1.5 text-sm text-muted">
          <p className="flex items-center gap-1.5">
            <IconBase name="calendar" size={15} />
            {formatDate(event.date, lang)} · {formatTime(event.date, lang)}
          </p>
          <p className="flex items-center gap-1.5">
            <IconBase name="map-pin" size={15} />
            <span className="line-clamp-1">
              {event.venue}, {event.city}
            </span>
          </p>
        </div>

        <div className="mt-4 flex items-end justify-between border-t border-themed pt-3">
          <div>
            <p className="text-xs text-muted">{t('event.from')}</p>
            <p className="text-lg font-bold text-heading">
              {priceFrom && priceFrom > 0 ? formatCurrency(priceFrom, lang) : t('event.soldOut')}
            </p>
          </div>
          <span className="inline-flex items-center gap-1 text-sm font-medium text-brand-600 dark:text-brand-400">
            {t('event.buy')}
            <IconBase name="arrow-right" size={15} />
          </span>
        </div>
      </div>
    </Link>
  )
}
