import { useMemo, useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useEventsStore } from '@/stores/events'
import { useCartStore } from '@/stores/cart'
import { useUiStore } from '@/stores/ui'
import { eventBySlug, tiersForEvent, tierRemaining } from '@/data/query'
import { formatCurrency, formatDateTime } from '@/lib/format'
import { CATEGORY_META } from '@/components/events/category'
import TicketTierSelector from '@/components/events/TicketTierSelector'
import Breadcrumb from '@/components/ui/Breadcrumb'
import Badge from '@/components/ui/Badge'
import EmptyState from '@/components/ui/EmptyState'
import IconBase from '@/components/ui/IconBase'

export default function EventDetailPage() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const { slug } = useParams<{ slug: string }>()
  const navigate = useNavigate()

  const events = useEventsStore((s) => s.events)
  const tiers = useEventsStore((s) => s.tiers)
  const add = useCartStore((s) => s.add)
  const notify = useUiStore((s) => s.notify)

  const event = useMemo(() => eventBySlug(events, slug ?? ''), [events, slug])
  const eventTiers = useMemo(() => (event ? tiersForEvent(tiers, event.id) : []), [tiers, event])
  const [quantities, setQuantities] = useState<Record<string, number>>({})

  usePageTitle(event?.title)

  if (!event) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6">
        <EmptyState
          icon="calendar"
          title={t('event.notFound')}
          description={t('event.notFoundDesc')}
          action={
            <Link to="/eventos" className="rounded-lg bg-brand-500 px-6 py-3 text-sm font-medium text-white hover:bg-brand-600">
              {t('event.backToEvents')}
            </Link>
          }
        />
      </div>
    )
  }

  const meta = CATEGORY_META[event.category]
  const selectedTotal = eventTiers.reduce((sum, tier) => sum + (quantities[tier.id] ?? 0) * tier.price, 0)
  const selectedCount = Object.values(quantities).reduce((s, n) => s + n, 0)

  function setQty(tierId: string, qty: number) {
    setQuantities((q) => ({ ...q, [tierId]: qty }))
  }

  function addToCart() {
    if (selectedCount === 0) {
      notify(t('event.selectAtLeastOne'), 'warning')
      return
    }
    for (const tier of eventTiers) {
      const qty = quantities[tier.id] ?? 0
      if (qty <= 0) continue
      add(
        {
          eventId: event!.id,
          eventSlug: event!.slug,
          eventTitle: event!.title,
          cover: event!.cover,
          tierId: tier.id,
          tierName: tier.name,
          price: tier.price,
          remaining: tierRemaining(tier),
        },
        qty
      )
    }
    notify(t('event.addedToCart'), 'success')
    navigate('/carrinho')
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Breadcrumb
        items={[
          { label: t('nav.events'), href: '/eventos' },
          { label: event.title },
        ]}
      />

      <div className="mt-5 grid gap-8 lg:grid-cols-[1fr_380px]">
        {/* Main */}
        <div>
          <div className="relative overflow-hidden rounded-2xl">
            <img src={event.cover} alt={event.title} className="aspect-[16/9] w-full object-cover" />
            <div className="absolute left-4 top-4">
              <Badge color={meta.color} icon={meta.icon} variant="solid">
                {t(`categories.${event.category}`)}
              </Badge>
            </div>
          </div>

          <h1 className="mt-6 text-3xl font-bold text-heading">{event.title}</h1>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="surface-card flex items-start gap-3 rounded-xl border p-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                <IconBase name="calendar" size={20} />
              </span>
              <div>
                <p className="text-xs text-muted">{t('event.when')}</p>
                <p className="font-medium text-heading">{formatDateTime(event.date, lang)}</p>
              </div>
            </div>
            <div className="surface-card flex items-start gap-3 rounded-xl border p-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                <IconBase name="map-pin" size={20} />
              </span>
              <div>
                <p className="text-xs text-muted">{t('event.where')}</p>
                <p className="font-medium text-heading">{event.venue}</p>
                <p className="text-sm text-muted">{event.city}</p>
              </div>
            </div>
          </div>

          <div className="mt-8">
            <h2 className="text-xl font-semibold text-heading">{t('event.about')}</h2>
            <p className="mt-3 whitespace-pre-line leading-relaxed text-body">{event.description}</p>
            <p className="mt-4 flex items-center gap-2 text-sm text-muted">
              <IconBase name="building" size={16} />
              {t('event.organizer')}: <span className="font-medium text-body">{event.organizer}</span>
            </p>
          </div>

          {/* Static map block */}
          <div className="mt-8">
            <h2 className="text-xl font-semibold text-heading">{t('event.viewMap')}</h2>
            <div className="surface-card relative mt-3 overflow-hidden rounded-2xl border">
              <div
                className="h-56 w-full opacity-90"
                style={{
                  backgroundImage:
                    'linear-gradient(0deg, rgba(70,95,255,0.06), rgba(70,95,255,0.06)), repeating-linear-gradient(0deg, transparent, transparent 28px, var(--tx-border-color, #e4e7ec) 28px, var(--tx-border-color, #e4e7ec) 29px), repeating-linear-gradient(90deg, transparent, transparent 28px, var(--tx-border-color, #e4e7ec) 28px, var(--tx-border-color, #e4e7ec) 29px)',
                  backgroundColor: 'var(--tx-card-bg)',
                }}
              />
              <div className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-500 text-white shadow-theme-md">
                  <IconBase name="map-pin" size={20} />
                </span>
              </div>
              <div className="absolute inset-x-0 bottom-0 flex items-center gap-2 border-t border-themed bg-card-bg/90 px-4 py-3 text-sm backdrop-blur">
                <IconBase name="map-pin" size={16} className="text-brand-500" />
                <span className="text-body">{event.address} — {event.city}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Purchase panel */}
        <aside>
          <div className="surface-card sticky top-24 rounded-2xl border p-5">
            <h2 className="text-lg font-semibold text-heading">{t('event.selectTickets')}</h2>
            <div className="mt-4">
              <TicketTierSelector tiers={eventTiers} quantities={quantities} onChange={setQty} />
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-themed pt-4">
              <span className="text-sm text-muted">{t('event.total')}</span>
              <span className="text-xl font-bold text-heading">{formatCurrency(selectedTotal, lang)}</span>
            </div>

            <button
              type="button"
              onClick={addToCart}
              className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand-500 text-sm font-semibold text-white transition hover:bg-brand-600"
            >
              <IconBase name="shopping-cart" size={18} />
              {t('event.addToCart')}
            </button>
          </div>
        </aside>
      </div>
    </div>
  )
}
