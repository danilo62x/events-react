import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useEventsStore } from '@/stores/events'
import { featuredEvents, upcomingEvents, eventPriceFrom } from '@/data/query'
import { ALL_CATEGORIES, CATEGORY_META } from '@/components/events/category'
import EventCard from '@/components/events/EventCard'
import IconBase from '@/components/ui/IconBase'

export default function HomePage() {
  const { t } = useTranslation()
  usePageTitle()
  const navigate = useNavigate()
  const events = useEventsStore((s) => s.events)
  const tiers = useEventsStore((s) => s.tiers)
  const [query, setQuery] = useState('')

  const featured = featuredEvents(events).slice(0, 6)
  const upcoming = upcomingEvents(events, 6)

  function onSearch(e: FormEvent) {
    e.preventDefault()
    navigate(`/eventos${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ''}`)
  }

  const STATS = [
    { value: '12k+', label: t('home.stats.events') },
    { value: '480k', label: t('home.stats.tickets') },
    { value: '90+', label: t('home.stats.cities') },
    { value: '2.3k', label: t('home.stats.organizers') },
  ]

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-brand-50 via-white to-brand-100 dark:from-gray-900 dark:via-gray-dark dark:to-gray-900" />
        <div className="absolute -top-24 right-0 -z-10 h-80 w-80 rounded-full bg-brand-200/40 blur-3xl dark:bg-brand-500/10" />
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-themed bg-card-bg px-3 py-1 text-xs font-medium text-brand-600 dark:text-brand-400">
              <IconBase name="zap" size={14} /> {t('home.heroBadge')}
            </span>
            <h1 className="mt-5 text-4xl font-black tracking-tight text-heading sm:text-5xl lg:text-6xl">
              {t('home.heroTitle')}
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-lg text-muted">{t('home.heroSubtitle')}</p>

            <form onSubmit={onSearch} className="mx-auto mt-8 flex max-w-xl gap-2">
              <div className="relative flex-1">
                <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                  <IconBase name="search" size={20} />
                </span>
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t('home.heroSearch')}
                  className="surface-card h-12 w-full rounded-xl border pl-12 pr-4 text-sm text-body shadow-theme-sm focus-ring"
                />
              </div>
              <button
                type="submit"
                className="flex h-12 items-center gap-2 rounded-xl bg-brand-500 px-6 text-sm font-semibold text-white transition hover:bg-brand-600"
              >
                {t('home.heroCta')}
              </button>
            </form>

            <div className="mt-12 grid grid-cols-2 gap-6 sm:grid-cols-4">
              {STATS.map((s) => (
                <div key={s.label}>
                  <p className="text-3xl font-black text-heading">{s.value}</p>
                  <p className="mt-1 text-sm text-muted">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-bold text-heading">{t('home.categoriesTitle')}</h2>
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {ALL_CATEGORIES.map((c) => {
            const meta = CATEGORY_META[c]
            return (
              <Link
                key={c}
                to={`/eventos?cat=${c}`}
                className="surface-card group flex flex-col items-center gap-3 rounded-2xl border p-6 text-center transition hover:-translate-y-0.5 hover:shadow-theme-md"
              >
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-500 transition group-hover:scale-105 dark:bg-brand-500/15">
                  <IconBase name={meta.icon} size={26} />
                </span>
                <span className="font-semibold text-heading">{t(`categories.${c}`)}</span>
              </Link>
            )
          })}
        </div>
      </section>

      {/* Featured */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold text-heading">{t('home.featuredTitle')}</h2>
            <p className="mt-1 text-sm text-muted">{t('home.featuredSubtitle')}</p>
          </div>
          <Link to="/eventos" className="hidden text-sm font-medium text-brand-600 hover:text-brand-700 sm:block">
            {t('common.viewAll')}
          </Link>
        </div>
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((e) => (
            <EventCard key={e.id} event={e} priceFrom={eventPriceFrom(tiers, e.id)} />
          ))}
        </div>
      </section>

      {/* Upcoming */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold text-heading">{t('home.upcomingTitle')}</h2>
            <p className="mt-1 text-sm text-muted">{t('home.upcomingSubtitle')}</p>
          </div>
        </div>
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {upcoming.map((e) => (
            <EventCard key={e.id} event={e} priceFrom={eventPriceFrom(tiers, e.id)} />
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-brand-500 px-8 py-14 text-center text-white">
          <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
          <h2 className="text-3xl font-bold">{t('home.ctaTitle')}</h2>
          <p className="mx-auto mt-3 max-w-xl text-brand-50">{t('home.ctaSubtitle')}</p>
          <Link
            to="/login"
            className="mt-7 inline-flex h-12 items-center gap-2 rounded-xl bg-white px-7 text-sm font-semibold text-brand-600 transition hover:bg-brand-50"
          >
            {t('home.ctaButton')}
            <IconBase name="arrow-right" size={18} />
          </Link>
        </div>
      </section>
    </>
  )
}
