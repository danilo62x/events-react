import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Formik, Form } from 'formik'
import * as Yup from 'yup'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useEventsStore } from '@/stores/events'
import { useUiStore } from '@/stores/ui'
import { tiersForEvent, tierRemaining, ordersForEvent } from '@/data/query'
import { formatCurrency, formatDate } from '@/lib/format'
import type { TicketTier } from '@/data/types'
import PageHeader from '@/components/app/PageHeader'
import Tabs from '@/components/ui/Tabs'
import KpiCard from '@/components/events/KpiCard'
import StatusPill from '@/components/events/StatusPill'
import ModalBase from '@/components/ui/ModalBase'
import EmptyState from '@/components/ui/EmptyState'
import IconBase from '@/components/ui/IconBase'
import { TextField, CheckboxField } from '@/components/ui/FormikField'

interface TierForm {
  name: string
  price: number
  total: number
  active: boolean
}

export default function EventSalesPage() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const { id } = useParams<{ id: string }>()
  const eventId = Number(id)

  const events = useEventsStore((s) => s.events)
  const allTiers = useEventsStore((s) => s.tiers)
  const orders = useEventsStore((s) => s.orders)
  const addTier = useEventsStore((s) => s.addTier)
  const updateTier = useEventsStore((s) => s.updateTier)
  const notify = useUiStore((s) => s.notifySuccess)

  const event = events.find((e) => e.id === eventId)
  const tiers = useMemo(() => tiersForEvent(allTiers, eventId), [allTiers, eventId])
  const eventOrders = useMemo(() => ordersForEvent(orders, eventId), [orders, eventId])

  const [tab, setTab] = useState(0)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<TicketTier | null>(null)

  usePageTitle(event?.title ?? t('sales.title'))

  if (!event) {
    return (
      <EmptyState
        icon="calendar"
        title={t('event.notFound')}
        action={
          <Link to="/app/eventos" className="rounded-lg bg-brand-500 px-6 py-3 text-sm font-medium text-white">
            {t('event.backToEvents')}
          </Link>
        }
      />
    )
  }

  const sold = tiers.reduce((s, x) => s + x.sold, 0)
  const revenue = tiers.reduce((s, x) => s + x.sold * x.price, 0)
  const remaining = tiers.reduce((s, x) => s + tierRemaining(x), 0)

  function openCreate() {
    setEditing(null)
    setModalOpen(true)
  }
  function openEdit(tier: TicketTier) {
    setEditing(tier)
    setModalOpen(true)
  }

  const req = t('manage.validation.required')
  const schema = Yup.object({
    name: Yup.string().required(req),
    price: Yup.number().min(0).required(req),
    total: Yup.number().min(1).required(req),
  })

  function handleSubmit(values: TierForm) {
    if (editing) {
      updateTier(editing.id, { name: values.name, price: Number(values.price), total: Number(values.total), active: values.active })
    } else {
      addTier(eventId, { name: values.name, price: Number(values.price), total: Number(values.total), active: values.active })
    }
    notify(t('sales.tierSaved'))
    setModalOpen(false)
  }

  const TiersTab = (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={openCreate}
          className="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
        >
          <IconBase name="plus" size={16} />
          {t('sales.addTier')}
        </button>
      </div>
      <div className="surface-card overflow-hidden rounded-xl border">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-themed text-muted">
                <th className="px-5 py-3 font-medium">{t('sales.tierColumns.tier')}</th>
                <th className="px-5 py-3 font-medium">{t('sales.tierColumns.price')}</th>
                <th className="px-5 py-3 font-medium">{t('sales.tierColumns.sold')}</th>
                <th className="px-5 py-3 font-medium">{t('sales.tierColumns.total')}</th>
                <th className="px-5 py-3 font-medium">{t('sales.tierColumns.status')}</th>
                <th className="px-5 py-3 text-right font-medium">{t('sales.tierColumns.actions')}</th>
              </tr>
            </thead>
            <tbody>
              {tiers.map((tier) => (
                <tr key={tier.id} className="border-b border-themed last:border-0">
                  <td className="px-5 py-3 font-medium text-heading">{tier.name}</td>
                  <td className="px-5 py-3 text-body">{formatCurrency(tier.price, lang)}</td>
                  <td className="px-5 py-3 text-body">{tier.sold} / {tier.total}</td>
                  <td className="px-5 py-3 text-body">{tierRemaining(tier)}</td>
                  <td className="px-5 py-3">
                    <StatusPill kind="checkin" value={tier.active && tierRemaining(tier) > 0} />
                  </td>
                  <td className="px-5 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => openEdit(tier)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:bg-gray-100 hover:text-brand-500 dark:hover:bg-gray-800"
                    >
                      <IconBase name="edit" size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )

  const OrdersTab = eventOrders.length === 0 ? (
    <EmptyState icon="shopping-cart" title={t('sales.noOrders')} />
  ) : (
    <div className="surface-card overflow-hidden rounded-xl border">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-themed text-muted">
              <th className="px-5 py-3 font-medium">{t('sales.orderColumns.code')}</th>
              <th className="px-5 py-3 font-medium">{t('sales.orderColumns.buyer')}</th>
              <th className="px-5 py-3 font-medium">{t('sales.orderColumns.qty')}</th>
              <th className="px-5 py-3 font-medium">{t('sales.orderColumns.total')}</th>
              <th className="px-5 py-3 font-medium">{t('sales.orderColumns.status')}</th>
              <th className="px-5 py-3 font-medium">{t('sales.orderColumns.date')}</th>
            </tr>
          </thead>
          <tbody>
            {eventOrders.map((o) => {
              const qty = o.lines.filter((l) => l.eventId === eventId).reduce((s, l) => s + l.qty, 0)
              return (
                <tr key={o.id} className="border-b border-themed last:border-0">
                  <td className="px-5 py-3 font-mono text-xs text-body">{o.code}</td>
                  <td className="px-5 py-3 font-medium text-heading">{o.buyerName}</td>
                  <td className="px-5 py-3 text-body">{qty}</td>
                  <td className="px-5 py-3 font-semibold text-heading">{formatCurrency(o.total, lang)}</td>
                  <td className="px-5 py-3"><StatusPill kind="order" value={o.status} /></td>
                  <td className="px-5 py-3 text-muted">{formatDate(o.createdAt, lang)}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )

  return (
    <>
      <PageHeader
        title={event.title}
        subtitle={t('sales.title')}
        crumbs={[{ label: t('appNav.events'), href: '/app/eventos' }, { label: event.title }]}
      />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <KpiCard title={t('sales.kpis.sold')} value={sold} icon="ticket" accent="brand" />
        <KpiCard title={t('sales.kpis.revenue')} value={formatCurrency(revenue, lang)} icon="dollar" accent="success" />
        <KpiCard title={t('sales.kpis.remaining')} value={remaining} icon="package" accent="info" />
      </div>

      <div className="mt-6">
        <Tabs
          value={tab}
          onChange={setTab}
          tabs={[
            { label: t('sales.tabs.tiers'), icon: 'ticket', content: TiersTab },
            { label: t('sales.tabs.orders'), icon: 'list', content: OrdersTab },
          ]}
        />
      </div>

      <ModalBase
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? t('sales.editTier') : t('sales.addTier')}
      >
        <Formik
          initialValues={
            {
              name: editing?.name ?? '',
              price: editing?.price ?? 0,
              total: editing?.total ?? 100,
              active: editing?.active ?? true,
            } as TierForm
          }
          validationSchema={schema}
          enableReinitialize
          onSubmit={handleSubmit}
        >
          <Form className="space-y-4">
            <TextField name="name" label={t('sales.tierName')} />
            <div className="grid grid-cols-2 gap-4">
              <TextField name="price" type="number" label={t('sales.tierPrice')} />
              <TextField name="total" type="number" label={t('sales.tierTotal')} />
            </div>
            <CheckboxField name="active" label={t('sales.tierActive')} />
            <div className="flex justify-end gap-2 border-t border-themed pt-4">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
              >
                {t('common.cancel')}
              </button>
              <button type="submit" className="rounded-lg bg-brand-500 px-5 py-2 text-sm font-medium text-white transition hover:bg-brand-600">
                {t('common.save')}
              </button>
            </div>
          </Form>
        </Formik>
      </ModalBase>
    </>
  )
}
