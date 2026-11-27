import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { formatCurrency } from '@/lib/format'
import QuantityStepper from '@/components/ui/QuantityStepper'
import IconBase from '@/components/ui/IconBase'
import { useCartStore, type CartLine } from '@/stores/cart'

interface Props {
  item: CartLine
}

export default function CartItem({ item }: Props) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const setQty = useCartStore((s) => s.setQty)
  const remove = useCartStore((s) => s.remove)

  return (
    <div className="flex gap-4 py-4">
      <Link to={`/eventos/${item.eventSlug}`} className="shrink-0">
        <img
          src={item.cover}
          alt={item.eventTitle}
          className="h-20 w-28 rounded-lg border border-themed object-cover"
        />
      </Link>

      <div className="flex flex-1 flex-col">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <Link to={`/eventos/${item.eventSlug}`} className="line-clamp-1 font-medium text-heading hover:text-brand-600">
              {item.eventTitle}
            </Link>
            <p className="mt-0.5 text-sm text-muted">{item.tierName}</p>
          </div>
          <button
            type="button"
            onClick={() => remove(item.id)}
            aria-label={t('common.remove')}
            className="text-gray-400 transition hover:text-error-500"
          >
            <IconBase name="trash" size={18} />
          </button>
        </div>

        <div className="mt-auto flex items-end justify-between pt-3">
          <QuantityStepper value={item.qty} min={1} max={item.remaining} size="sm" onChange={(v) => setQty(item.id, v)} />
          <span className="font-semibold text-heading">{formatCurrency(item.price * item.qty, lang)}</span>
        </div>
      </div>
    </div>
  )
}
