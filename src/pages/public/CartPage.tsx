import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useCartStore } from '@/stores/cart'
import { formatCurrency } from '@/lib/format'
import CartItem from '@/components/events/CartItem'
import EmptyState from '@/components/ui/EmptyState'
import IconBase from '@/components/ui/IconBase'

export default function CartPage() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const navigate = useNavigate()

  const items = useCartStore((s) => s.items)
  const subtotal = useCartStore((s) => s.subtotal())
  const fee = useCartStore((s) => s.fee())
  const total = useCartStore((s) => s.total())
  const count = useCartStore((s) => s.count())

  usePageTitle(t('cart.title'))

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6">
        <EmptyState
          icon="shopping-cart"
          title={t('cart.empty')}
          description={t('cart.emptyDesc')}
          action={
            <Link to="/eventos" className="rounded-lg bg-brand-500 px-6 py-3 text-sm font-medium text-white hover:bg-brand-600">
              {t('cart.explore')}
            </Link>
          }
        />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-heading">{t('cart.title')}</h1>
      <p className="mt-1 text-sm text-muted">
        {t('cart.items', { count })} · {t('cart.subtitle')}
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="surface-card divide-y divide-themed rounded-2xl border px-5">
          {items.map((item) => (
            <CartItem key={item.id} item={item} />
          ))}
        </div>

        <aside>
          <div className="surface-card sticky top-24 rounded-2xl border p-6">
            <h2 className="text-lg font-semibold text-heading">{t('cart.summary')}</h2>
            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between text-body">
                <span>{t('cart.subtotal')}</span>
                <span>{formatCurrency(subtotal, lang)}</span>
              </div>
              <div className="flex justify-between text-body">
                <span>{t('cart.fee')}</span>
                <span>{formatCurrency(fee, lang)}</span>
              </div>
              <div className="flex justify-between border-t border-themed pt-2 text-base font-bold text-heading">
                <span>{t('cart.total')}</span>
                <span>{formatCurrency(total, lang)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate('/checkout')}
              className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand-500 text-sm font-semibold text-white transition hover:bg-brand-600"
            >
              {t('cart.checkout')}
              <IconBase name="arrow-right" size={18} />
            </button>
            <Link
              to="/eventos"
              className="mt-3 flex h-11 w-full items-center justify-center rounded-xl border border-themed text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
            >
              {t('cart.continue')}
            </Link>
          </div>
        </aside>
      </div>
    </div>
  )
}
