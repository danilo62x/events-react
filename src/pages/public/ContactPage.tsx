import { useTranslation } from 'react-i18next'
import { Formik, Form } from 'formik'
import * as Yup from 'yup'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useUiStore } from '@/stores/ui'
import { TextField, TextAreaField } from '@/components/ui/FormikField'
import IconBase from '@/components/ui/IconBase'

interface ContactValues {
  name: string
  email: string
  subject: string
  message: string
}

export default function ContactPage() {
  const { t } = useTranslation()
  usePageTitle(t('contact.title'))
  const notify = useUiStore((s) => s.notifySuccess)

  const req = t('contact.validation.required')
  const schema = Yup.object({
    name: Yup.string().required(req),
    email: Yup.string().email(t('contact.validation.email')).required(req),
    subject: Yup.string().required(req),
    message: Yup.string().required(req),
  })

  const INFO = [
    { icon: 'mail', label: t('contact.email'), value: 'contato@eventix.com' },
    { icon: 'phone', label: t('contact.phone'), value: '+55 11 4002-8922' },
    { icon: 'map-pin', label: t('contact.address'), value: 'Av. Paulista, 1000 — São Paulo' },
  ]

  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="text-center">
        <h1 className="text-4xl font-black text-heading">{t('contact.title')}</h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-muted">{t('contact.subtitle')}</p>
      </div>

      <div className="mt-12 grid gap-8 lg:grid-cols-[1fr_340px]">
        <div className="surface-card rounded-2xl border p-6 md:p-8">
          <Formik
            initialValues={{ name: '', email: '', subject: '', message: '' } as ContactValues}
            validationSchema={schema}
            onSubmit={(_, { resetForm }) => {
              notify(t('contact.success'))
              resetForm()
            }}
          >
            <Form className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField name="name" label={t('contact.name')} />
                <TextField name="email" type="email" label={t('contact.email')} />
              </div>
              <TextField name="subject" label={t('contact.subject')} />
              <TextAreaField name="message" label={t('contact.message')} rows={5} />
              <button
                type="submit"
                className="flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600"
              >
                <IconBase name="mail" size={16} />
                {t('contact.send')}
              </button>
            </Form>
          </Formik>
        </div>

        <aside className="surface-card h-fit rounded-2xl border p-6">
          <h2 className="font-semibold text-heading">{t('contact.infoTitle')}</h2>
          <ul className="mt-4 space-y-4">
            {INFO.map((i) => (
              <li key={i.label} className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                  <IconBase name={i.icon} size={18} />
                </span>
                <div>
                  <p className="text-xs text-muted">{i.label}</p>
                  <p className="font-medium text-body">{i.value}</p>
                </div>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  )
}
