import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Formik, Form } from 'formik'
import * as Yup from 'yup'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useCartStore } from '@/stores/cart'
import { useEventsStore } from '@/stores/events'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import { formatCurrency } from '@/lib/format'
import { TextField } from '@/components/ui/FormikField'
import EmptyState from '@/components/ui/EmptyState'
import IconBase from '@/components/ui/IconBase'
import type { PaymentMethod } from '@/data/types'

interface CheckoutValues {
  name: string
  email: string
  phone: string
  cpf: string
  payment: PaymentMethod
  cardNumber: string
  cardName: string
  cardExpiry: string
  cardCvv: string
}

export default function CheckoutPage() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const navigate = useNavigate()

  const user = useAuthStore((s) => s.user)
  const items = useCartStore((s) => s.items)
  const subtotal = useCartStore((s) => s.subtotal())
  const fee = useCartStore((s) => s.fee())
  const total = useCartStore((s) => s.total())
  const clearCart = useCartStore((s) => s.clear)
  const checkout = useEventsStore((s) => s.checkout)
  const notify = useUiStore((s) => s.notifySuccess)

  const [confirmedCode, setConfirmedCode] = useState<string | null>(null)

  usePageTitle(t('checkout.title'))

  if (confirmedCode) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center sm:px-6">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-success-50 text-success-600 dark:bg-success-500/15">
          <IconBase name="check-circle" size={32} />
        </span>
        <h1 className="mt-6 text-2xl font-bold text-heading">{t('checkout.done.title')}</h1>
        <p className="mt-2 text-sm text-muted">{t('checkout.done.subtitle')}</p>
        <div className="surface-card mt-6 inline-flex flex-col items-center rounded-xl border px-6 py-4">
          <span className="text-xs text-muted">{t('checkout.done.code')}</span>
          <span className="font-mono text-lg font-bold text-heading">{confirmedCode}</span>
        </div>
        <div className="mt-8">
          <Link
            to="/meus-ingressos"
            className="inline-flex h-12 items-center gap-2 rounded-xl bg-brand-500 px-7 text-sm font-semibold text-white transition hover:bg-brand-600"
          >
            <IconBase name="ticket" size={18} />
            {t('checkout.done.viewTickets')}
          </Link>
        </div>
      </div>
    )
  }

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

  const req = t('checkout.validation.required')
  const schema = Yup.object({
    name: Yup.string().required(req).min(3, t('checkout.validation.min')),
    email: Yup.string().email(t('checkout.validation.email')).required(req),
    phone: Yup.string().required(req),
    cpf: Yup.string().required(req),
    payment: Yup.string().required(req),
    cardNumber: Yup.string().when('payment', { is: 'card', then: (s) => s.required(req) }),
    cardName: Yup.string().when('payment', { is: 'card', then: (s) => s.required(req) }),
    cardExpiry: Yup.string().when('payment', { is: 'card', then: (s) => s.required(req) }),
    cardCvv: Yup.string().when('payment', { is: 'card', then: (s) => s.required(req) }),
  })

  const initialValues: CheckoutValues = {
    name: user?.name ?? '',
    email: user?.email ?? '',
    phone: '',
    cpf: '',
    payment: 'card',
    cardNumber: '',
    cardName: '',
    cardExpiry: '',
    cardCvv: '',
  }

  function handleSubmit(values: CheckoutValues) {
    const { order } = checkout({
      buyerName: values.name,
      buyerEmail: values.email,
      payment: values.payment,
      items,
    })
    clearCart()
    notify(t('checkout.success'))
    setConfirmedCode(order.code)
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-heading">{t('checkout.title')}</h1>

      <Formik initialValues={initialValues} validationSchema={schema} onSubmit={handleSubmit}>
        {({ values, setFieldValue }) => (
          <Form className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
            <div className="space-y-6">
              {/* Buyer */}
              <div className="surface-card rounded-2xl border p-6">
                <h2 className="text-lg font-semibold text-heading">{t('checkout.buyer')}</h2>
                <div className="mt-4 space-y-4">
                  <TextField name="name" label={t('checkout.name')} />
                  <div className="grid gap-4 sm:grid-cols-2">
                    <TextField name="email" type="email" label={t('checkout.email')} />
                    <TextField name="phone" label={t('checkout.phone')} />
                  </div>
                  <TextField name="cpf" label={t('checkout.cpf')} />
                </div>
              </div>

              {/* Payment */}
              <div className="surface-card rounded-2xl border p-6">
                <h2 className="text-lg font-semibold text-heading">{t('checkout.payment')}</h2>
                <div className="mt-4 grid grid-cols-3 gap-2">
                  {(['card', 'pix', 'boleto'] as PaymentMethod[]).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setFieldValue('payment', m)}
                      className={`flex flex-col items-center gap-2 rounded-lg border px-3 py-4 text-sm font-medium transition ${
                        values.payment === m
                          ? 'border-brand-500 bg-brand-50 text-brand-600 dark:bg-brand-500/10'
                          : 'border-themed text-body'
                      }`}
                    >
                      <IconBase name={m === 'card' ? 'credit-card' : m === 'pix' ? 'zap' : 'list'} size={22} />
                      {t(`checkout.${m}`)}
                    </button>
                  ))}
                </div>

                {values.payment === 'card' && (
                  <div className="mt-4 space-y-4">
                    <TextField name="cardNumber" label={t('checkout.cardNumber')} placeholder="0000 0000 0000 0000" />
                    <TextField name="cardName" label={t('checkout.cardName')} />
                    <div className="grid grid-cols-2 gap-4">
                      <TextField name="cardExpiry" label={t('checkout.cardExpiry')} placeholder="MM/AA" />
                      <TextField name="cardCvv" label={t('checkout.cardCvv')} placeholder="123" />
                    </div>
                  </div>
                )}
                {values.payment === 'pix' && (
                  <p className="mt-4 rounded-lg bg-blue-light-50 p-4 text-sm text-blue-light-700 dark:bg-blue-light-500/10">
                    {t('checkout.pixInfo')}
                  </p>
                )}
                {values.payment === 'boleto' && (
                  <p className="mt-4 rounded-lg bg-warning-50 p-4 text-sm text-warning-700 dark:bg-warning-500/10">
                    {t('checkout.boletoInfo')}
                  </p>
                )}
              </div>
            </div>

            {/* Summary */}
            <aside>
              <div className="surface-card sticky top-24 rounded-2xl border p-6">
                <h2 className="text-lg font-semibold text-heading">{t('checkout.summary')}</h2>
                <div className="mt-4 max-h-60 space-y-3 overflow-y-auto pr-1">
                  {items.map((item) => (
                    <div key={item.id} className="flex gap-3 text-sm">
                      <img src={item.cover} alt={item.eventTitle} className="h-12 w-16 rounded-lg border border-themed object-cover" />
                      <div className="flex-1">
                        <p className="line-clamp-1 font-medium text-heading">{item.eventTitle}</p>
                        <p className="text-xs text-muted">{item.qty}× {item.tierName}</p>
                      </div>
                      <span className="font-medium text-heading">{formatCurrency(item.price * item.qty, lang)}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-5 space-y-2 border-t border-themed pt-4 text-sm">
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
                  type="submit"
                  className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand-500 text-sm font-semibold text-white transition hover:bg-brand-600"
                >
                  <IconBase name="ticket" size={18} />
                  {t('checkout.placeOrder')}
                </button>
              </div>
            </aside>
          </Form>
        )}
      </Formik>
    </div>
  )
}
