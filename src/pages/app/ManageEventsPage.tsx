import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Formik, Form } from 'formik'
import * as Yup from 'yup'
import type { ColumnDef } from '@tanstack/react-table'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useEventsStore } from '@/stores/events'
import { useUiStore } from '@/stores/ui'
import { tiersForEvent } from '@/data/query'
import { formatDate } from '@/lib/format'
import { ALL_CATEGORIES } from '@/components/events/category'
import type { EventItem, EventCategory } from '@/data/types'
import PageHeader from '@/components/app/PageHeader'
import DataTable from '@/components/ui/DataTable'
import ModalBase from '@/components/ui/ModalBase'
import StatusPill from '@/components/events/StatusPill'
import IconBase from '@/components/ui/IconBase'
import { TextField, SelectField, TextAreaField } from '@/components/ui/FormikField'

interface EventForm {
  title: string
  category: EventCategory
  date: string
  venue: string
  city: string
  address: string
  organizer: string
  description: string
  cover: string
}

export default function ManageEventsPage() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  usePageTitle(t('manage.title'))
  const navigate = useNavigate()

  const events = useEventsStore((s) => s.events)
  const tiers = useEventsStore((s) => s.tiers)
  const createEvent = useEventsStore((s) => s.createEvent)
  const updateEvent = useEventsStore((s) => s.updateEvent)
  const publishEvent = useEventsStore((s) => s.publishEvent)
  const endEvent = useEventsStore((s) => s.endEvent)
  const notify = useUiStore((s) => s.notifySuccess)

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<EventItem | null>(null)

  const soldFor = (id: number) => tiersForEvent(tiers, id).reduce((s, x) => s + x.sold, 0)

  const columns = useMemo<ColumnDef<EventItem, any>[]>(
    () => [
      {
        accessorKey: 'title',
        header: t('manage.columns.event'),
        cell: ({ row }) => (
          <div className="flex items-center gap-3">
            <img src={row.original.cover} alt="" className="h-9 w-12 rounded object-cover" />
            <span className="font-medium text-heading">{row.original.title}</span>
          </div>
        ),
      },
      { accessorKey: 'date', header: t('manage.columns.date'), cell: ({ getValue }) => formatDate(getValue() as string, lang) },
      { accessorKey: 'city', header: t('manage.columns.city') },
      {
        accessorKey: 'status',
        header: t('manage.columns.status'),
        cell: ({ getValue }) => <StatusPill kind="event" value={getValue() as EventItem['status']} />,
      },
      { id: 'sold', header: t('manage.columns.sold'), cell: ({ row }) => soldFor(row.original.id) },
      {
        id: 'actions',
        header: t('manage.columns.actions'),
        cell: ({ row }) => (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => navigate(`/app/eventos/${row.original.id}`)}
              title={t('manage.manageSales')}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:bg-gray-100 hover:text-brand-500 dark:hover:bg-gray-800"
            >
              <IconBase name="dollar" size={16} />
            </button>
            <button
              type="button"
              onClick={() => openEdit(row.original)}
              title={t('common.edit')}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:bg-gray-100 hover:text-brand-500 dark:hover:bg-gray-800"
            >
              <IconBase name="edit" size={16} />
            </button>
            {row.original.status !== 'published' ? (
              <button
                type="button"
                onClick={() => {
                  publishEvent(row.original.id)
                  notify(t('manage.published'))
                }}
                title={t('manage.publish')}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:bg-gray-100 hover:text-success-500 dark:hover:bg-gray-800"
              >
                <IconBase name="check-circle" size={16} />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  endEvent(row.original.id)
                  notify(t('manage.ended'))
                }}
                title={t('manage.unpublish')}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:bg-gray-100 hover:text-error-500 dark:hover:bg-gray-800"
              >
                <IconBase name="x" size={16} />
              </button>
            )}
          </div>
        ),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [t, lang, tiers]
  )

  function openCreate() {
    setEditing(null)
    setModalOpen(true)
  }
  function openEdit(e: EventItem) {
    setEditing(e)
    setModalOpen(true)
  }

  const req = t('manage.validation.required')
  const schema = Yup.object({
    title: Yup.string().required(req),
    category: Yup.string().required(req),
    venue: Yup.string().required(req),
    city: Yup.string().required(req),
  })

  const initialValues: EventForm = {
    title: editing?.title ?? '',
    category: editing?.category ?? 'show',
    date: editing?.date ? editing.date.slice(0, 16) : new Date().toISOString().slice(0, 16),
    venue: editing?.venue ?? '',
    city: editing?.city ?? '',
    address: editing?.address ?? '',
    organizer: editing?.organizer ?? '',
    description: editing?.description ?? '',
    cover: editing?.cover ?? '',
  }

  function handleSubmit(values: EventForm) {
    const date = new Date(values.date).toISOString()
    if (editing) {
      updateEvent(editing.id, { ...values, date })
      notify(t('manage.updated'))
    } else {
      createEvent({ ...values, date })
      notify(t('manage.created'))
    }
    setModalOpen(false)
  }

  return (
    <>
      <PageHeader
        title={t('manage.title')}
        subtitle={t('manage.subtitle')}
        action={
          <button
            type="button"
            onClick={openCreate}
            className="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            <IconBase name="plus" size={16} />
            {t('manage.newEvent')}
          </button>
        }
      />

      <DataTable columns={columns} data={events} pageSize={8} />

      <ModalBase
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? t('manage.editTitle') : t('manage.createTitle')}
        size="lg"
      >
        <Formik initialValues={initialValues} validationSchema={schema} enableReinitialize onSubmit={handleSubmit}>
          <Form className="space-y-4">
            <TextField name="title" label={t('manage.form.title')} />
            <div className="grid gap-4 sm:grid-cols-2">
              <SelectField name="category" label={t('manage.form.category')}>
                {ALL_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {t(`categories.${c}`)}
                  </option>
                ))}
              </SelectField>
              <TextField name="date" type="datetime-local" label={t('manage.form.date')} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField name="venue" label={t('manage.form.venue')} />
              <TextField name="city" label={t('manage.form.city')} />
            </div>
            <TextField name="address" label={t('manage.form.address')} />
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField name="organizer" label={t('manage.form.organizer')} />
              <TextField name="cover" label={t('manage.form.cover')} placeholder="https://…" />
            </div>
            <TextAreaField name="description" label={t('manage.form.description')} rows={4} />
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
