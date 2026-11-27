import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Formik, Form } from 'formik'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import PageHeader from '@/components/app/PageHeader'
import Tabs from '@/components/ui/Tabs'
import SwitchToggle from '@/components/ui/SwitchToggle'
import { TextField } from '@/components/ui/FormikField'

export default function SettingsPage() {
  const { t } = useTranslation()
  usePageTitle(t('settings.title'))

  const user = useAuthStore((s) => s.user)
  const updateProfile = useAuthStore((s) => s.updateProfile)
  const notify = useUiStore((s) => s.notifySuccess)

  const [prefs, setPrefs] = useState({ sales: true, checkin: true, weekly: false, marketing: false })

  const submitBtn = (
    <button type="submit" className="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-brand-600">
      {t('common.save')}
    </button>
  )

  const ProfileTab = (
    <Formik
      initialValues={{ name: user?.name ?? '', email: user?.email ?? '', role: user?.role ?? '' }}
      enableReinitialize
      onSubmit={(values) => {
        updateProfile(values)
        notify(t('settings.saved'))
      }}
    >
      <Form className="max-w-lg space-y-4">
        <TextField name="name" label={t('settings.profile.name')} />
        <TextField name="email" type="email" label={t('settings.profile.email')} />
        <TextField name="role" label={t('settings.profile.role')} />
        <div className="pt-2">{submitBtn}</div>
      </Form>
    </Formik>
  )

  const OrgTab = (
    <Formik
      initialValues={{ name: user?.organization ?? '', document: '', site: '' }}
      enableReinitialize
      onSubmit={(values) => {
        updateProfile({ organization: values.name })
        notify(t('settings.saved'))
      }}
    >
      <Form className="max-w-lg space-y-4">
        <TextField name="name" label={t('settings.organization.name')} />
        <TextField name="document" label={t('settings.organization.document')} />
        <TextField name="site" label={t('settings.organization.site')} placeholder="https://…" />
        <div className="pt-2">{submitBtn}</div>
      </Form>
    </Formik>
  )

  const NotifTab = (
    <div className="max-w-lg space-y-1">
      {(['sales', 'checkin', 'weekly', 'marketing'] as const).map((key) => (
        <div key={key} className="flex items-center justify-between border-b border-themed py-4 last:border-0">
          <span className="text-sm text-body">{t(`settings.notifications.${key}`)}</span>
          <SwitchToggle checked={prefs[key]} onChange={(v) => setPrefs((p) => ({ ...p, [key]: v }))} />
        </div>
      ))}
      <div className="pt-4">
        <button
          type="button"
          onClick={() => notify(t('settings.saved'))}
          className="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-brand-600"
        >
          {t('common.save')}
        </button>
      </div>
    </div>
  )

  const [tab, setTab] = useState(0)

  return (
    <>
      <PageHeader title={t('settings.title')} subtitle={t('settings.subtitle')} />
      <div className="surface-card rounded-2xl border p-6">
        <Tabs
          value={tab}
          onChange={setTab}
          tabs={[
            { label: t('settings.tabs.profile'), icon: 'user', content: ProfileTab },
            { label: t('settings.tabs.organization'), icon: 'building', content: OrgTab },
            { label: t('settings.tabs.notifications'), icon: 'bell', content: NotifTab },
          ]}
        />
      </div>
    </>
  )
}
