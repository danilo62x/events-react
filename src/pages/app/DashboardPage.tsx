import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import type { ApexOptions } from 'apexcharts'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useAuthStore } from '@/stores/auth'
import { useEventsStore } from '@/stores/events'
import { SALES_SERIES } from '@/data/mock'
import { computeMetrics, revenueByCategory, upcomingEvents, recentOrders } from '@/data/query'
import { formatCurrency, formatCompact, formatDate } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader'
import KpiCard from '@/components/events/KpiCard'
import StatusPill from '@/components/events/StatusPill'
import ApexChart from '@/components/ui/ApexChart'
import IconBase from '@/components/ui/IconBase'
import { CATEGORY_META } from '@/components/events/category'

export default function DashboardPage() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  usePageTitle(t('dashboard.title'))

  const user = useAuthStore((s) => s.user)
  const events = useEventsStore((s) => s.events)
  const orders = useEventsStore((s) => s.orders)
  const tickets = useEventsStore((s) => s.tickets)

  const m = computeMetrics(orders, tickets)
  const byCategory = revenueByCategory(events, orders)
  const upcoming = upcomingEvents(events, 5)
  const recent = recentOrders(orders, 6)

  const salesOptions: ApexOptions = {
    chart: { stacked: false },
    xaxis: { categories: SALES_SERIES.categories },
    yaxis: [
      { labels: { formatter: (v) => formatCompact(v, lang) } },
      { opposite: true, labels: { formatter: (v) => formatCompact(v, lang) } },
    ],
    fill: { type: 'gradient', gradient: { opacityFrom: 0.4, opacityTo: 0.05 } },
    legend: { show: true, position: 'top' },
    colors: ['#465fff', '#12b76a'],
  }

  const donutOptions: ApexOptions = {
    labels: byCategory.map((c) => t(`categories.${c.category}`)),
    colors: byCategory.map((c) => {
      const color = CATEGORY_META[c.category].color
      return { brand: '#465fff', success: '#12b76a', warning: '#f79009', error: '#f04438', gray: '#667085' }[color]
    }),
    legend: { position: 'bottom' },
    dataLabels: { enabled: true, formatter: (v: number) => `${Math.round(v)}%` },
  }

  return (
    <>
      <PageHeader title={t('dashboard.title')} subtitle={t('dashboard.welcome', { name: user?.name ?? '' })} />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard title={t('dashboard.kpis.sales')} value={m.totalSales} icon="shopping-cart" accent="brand" trend="up" trendValue="9%" />
        <KpiCard title={t('dashboard.kpis.ticketsSold')} value={m.ticketsSold} icon="ticket" accent="info" trend="up" trendValue="14%" />
        <KpiCard title={t('dashboard.kpis.revenue')} value={formatCurrency(m.revenue, lang)} icon="dollar" accent="success" trend="up" trendValue="7%" />
        <KpiCard title={t('dashboard.kpis.checkInRate')} value={`${m.checkInRate}%`} icon="scan" accent="warning" />
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="surface-card rounded-2xl border p-5 xl:col-span-2">
          <h3 className="text-base font-semibold text-heading">{t('dashboard.salesTitle')}</h3>
          <div className="mt-4">
            <ApexChart
              type="area"
              height={300}
              series={[
                { name: t('dashboard.salesLegend.tickets'), data: SALES_SERIES.sales },
                { name: t('dashboard.salesLegend.revenue'), data: SALES_SERIES.revenue },
              ]}
              options={salesOptions}
            />
          </div>
        </div>

        <div className="surface-card rounded-2xl border p-5">
          <h3 className="text-base font-semibold text-heading">{t('dashboard.categoryTitle')}</h3>
          <div className="mt-4">
            <ApexChart type="donut" height={300} series={byCategory.map((c) => c.revenue)} options={donutOptions} />
          </div>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="surface-card rounded-2xl border p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-heading">{t('dashboard.upcomingTitle')}</h3>
            <Link to="/app/eventos" className="text-sm font-medium text-brand-600 hover:text-brand-700">{t('common.viewAll')}</Link>
          </div>
          {upcoming.length === 0 ? (
            <p className="mt-6 text-center text-sm text-muted">{t('dashboard.noUpcoming')}</p>
          ) : (
            <ul className="mt-4 divide-y divide-themed">
              {upcoming.map((e) => (
                <li key={e.id} className="flex items-center gap-3 py-3">
                  <img src={e.cover} alt={e.title} className="h-11 w-11 rounded-lg object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-1 text-sm font-medium text-heading">{e.title}</p>
                    <p className="text-xs text-muted">{formatDate(e.date, lang)} · {e.city}</p>
                  </div>
                  <Link to={`/app/eventos/${e.id}`} className="text-brand-500 hover:text-brand-600">
                    <IconBase name="chevron-right" size={18} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="surface-card rounded-2xl border p-5 xl:col-span-2">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-heading">{t('dashboard.recentSales')}</h3>
            <Link to="/app/financeiro" className="text-sm font-medium text-brand-600 hover:text-brand-700">{t('common.viewAll')}</Link>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-themed text-muted">
                  <th className="pb-2 pr-4 font-medium">{t('sales.orderColumns.code')}</th>
                  <th className="pb-2 pr-4 font-medium">{t('sales.orderColumns.buyer')}</th>
                  <th className="pb-2 pr-4 font-medium">{t('sales.orderColumns.status')}</th>
                  <th className="pb-2 text-right font-medium">{t('sales.orderColumns.total')}</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((o) => (
                  <tr key={o.id} className="border-b border-themed last:border-0">
                    <td className="py-3 pr-4 font-mono text-xs text-body">{o.code}</td>
                    <td className="py-3 pr-4 font-medium text-heading">{o.buyerName}</td>
                    <td className="py-3 pr-4"><StatusPill kind="order" value={o.status} /></td>
                    <td className="py-3 text-right font-semibold text-heading">{formatCurrency(o.total, lang)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  )
}
