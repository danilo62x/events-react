import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import IconBase from '@/components/ui/IconBase'

export default function NotFoundPage() {
  const { t } = useTranslation()
  usePageTitle('404')

  return (
    <div
      className="flex min-h-screen flex-col items-center justify-center px-4 text-center"
      style={{ backgroundColor: 'var(--tx-body-bg)' }}
    >
      <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
        <IconBase name="ticket" size={30} />
      </span>
      <p className="mt-6 text-6xl font-black text-heading">404</p>
      <h1 className="mt-2 text-xl font-bold text-heading">{t('notFound.title')}</h1>
      <p className="mt-2 max-w-sm text-sm text-muted">{t('notFound.subtitle')}</p>
      <Link
        to="/"
        className="mt-6 flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600"
      >
        <IconBase name="arrow-left" size={16} />
        {t('notFound.home')}
      </Link>
    </div>
  )
}
