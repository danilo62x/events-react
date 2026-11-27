import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import IconBase from '@/components/ui/IconBase'

export default function AboutPage() {
  const { t } = useTranslation()
  usePageTitle(t('about.title'))

  const VALUES = [
    { icon: 'zap', title: t('about.values.simple'), desc: t('about.values.simpleDesc') },
    { icon: 'shield-check', title: t('about.values.secure'), desc: t('about.values.secureDesc') },
    { icon: 'trending-up', title: t('about.values.scale'), desc: t('about.values.scaleDesc') },
  ]

  const STATS = [
    { value: '480k', label: t('about.stats.tickets') },
    { value: '12k', label: t('about.stats.events') },
    { value: '90+', label: t('about.stats.cities') },
    { value: '4.8/5', label: t('about.stats.rating') },
  ]

  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="text-center">
        <h1 className="text-4xl font-black text-heading">{t('about.title')}</h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-muted">{t('about.subtitle')}</p>
      </div>

      <div className="surface-card mt-12 rounded-3xl border p-8 md:p-12">
        <h2 className="text-2xl font-bold text-heading">{t('about.missionTitle')}</h2>
        <p className="mt-3 text-lg leading-relaxed text-body">{t('about.missionText')}</p>
      </div>

      <div className="mt-16">
        <h2 className="text-center text-2xl font-bold text-heading">{t('about.values.title')}</h2>
        <div className="mt-8 grid gap-6 sm:grid-cols-3">
          {VALUES.map((v) => (
            <div key={v.title} className="surface-card rounded-2xl border p-6 text-center">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                <IconBase name={v.icon} size={24} />
              </span>
              <h3 className="mt-4 font-semibold text-heading">{v.title}</h3>
              <p className="mt-2 text-sm text-muted">{v.desc}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-16 grid grid-cols-2 gap-6 rounded-3xl bg-brand-500 p-10 text-center text-white sm:grid-cols-4">
        {STATS.map((s) => (
          <div key={s.label}>
            <p className="text-3xl font-black">{s.value}</p>
            <p className="mt-1 text-sm text-brand-50">{s.label}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
