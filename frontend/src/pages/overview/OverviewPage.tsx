import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { RecommendationCard } from '@/widgets/analytics/RecommendationCard'
import { ChartPanel } from '@/widgets/analytics/ChartPanel'
import { HealthScoreCard } from '@/widgets/analytics/HealthScoreCard'
import { MetricCard } from '@/widgets/analytics/MetricCard'
import { PageHeader } from '@/widgets/layout/PageHeader'
import { useOverviewQuery, useRecommendationsQuery } from '@/shared/api/queries'
import { chartColors } from '@/shared/lib/format'
import { ErrorState, PageLoader } from '@/shared/ui/page-state'

export function OverviewPage() {
  const overviewQuery = useOverviewQuery()
  const recommendationsQuery = useRecommendationsQuery()

  if (overviewQuery.isLoading) {
    return <PageLoader />
  }

  if (overviewQuery.isError || !overviewQuery.data) {
    return (
      <ErrorState
        description="Overview metrics could not be loaded from the analytics API."
        onAction={() => overviewQuery.refetch()}
        title="Dashboard unavailable"
      />
    )
  }

  const overview = overviewQuery.data
  const urgentRecommendations = recommendationsQuery.data?.filter((item) => item.status === 'Open').slice(0, 2) ?? []

  return (
    <div>
      <PageHeader
        description="Executive view of product KPIs, trends, health scoring, and priority growth recommendations."
        title="Overview Dashboard"
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {overview.kpis.map((metric) => (
          <MetricCard key={metric.id} metric={metric} />
        ))}
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.35fr_0.65fr]">
        <ChartPanel description="Daily, weekly, and monthly active user movement." title="Active Users Trend">
          <div className="h-80">
            <ResponsiveContainer height="100%" width="100%">
              <LineChart data={overview.activeUsersTrend}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Line dataKey="dau" dot={false} stroke={chartColors.blue} strokeWidth={2} type="monotone" />
                <Line dataKey="wau" dot={false} stroke={chartColors.teal} strokeWidth={2} type="monotone" />
                <Line dataKey="mau" dot={false} stroke={chartColors.amber} strokeWidth={2} type="monotone" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </ChartPanel>
        <HealthScoreCard health={overview.health} />
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <ChartPanel title="Revenue Trend">
          <div className="h-72">
            <ResponsiveContainer height="100%" width="100%">
              <AreaChart data={overview.revenueTrend}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Area dataKey="mrr" fill={chartColors.green} fillOpacity={0.18} stroke={chartColors.green} strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </ChartPanel>

        <ChartPanel title="Product Growth Trend">
          <div className="h-72">
            <ResponsiveContainer height="100%" width="100%">
              <LineChart data={overview.productGrowthTrend}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Line dataKey="signups" dot={false} stroke={chartColors.blue} strokeWidth={2} type="monotone" />
                <Line dataKey="activated" dot={false} stroke={chartColors.teal} strokeWidth={2} type="monotone" />
                <Line dataKey="paid" dot={false} stroke={chartColors.violet} strokeWidth={2} type="monotone" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </ChartPanel>

        <ChartPanel title="Retention Trend">
          <div className="h-72">
            <ResponsiveContainer height="100%" width="100%">
              <LineChart data={overview.retentionTrend}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Line dataKey="day1" dot={false} stroke={chartColors.green} strokeWidth={2} type="monotone" />
                <Line dataKey="day7" dot={false} stroke={chartColors.blue} strokeWidth={2} type="monotone" />
                <Line dataKey="day30" dot={false} stroke={chartColors.amber} strokeWidth={2} type="monotone" />
                <Line dataKey="day90" dot={false} stroke={chartColors.rose} strokeWidth={2} type="monotone" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </ChartPanel>

        <ChartPanel title="Churn Trend">
          <div className="h-72">
            <ResponsiveContainer height="100%" width="100%">
              <AreaChart data={overview.churnTrend}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Area dataKey="churn" fill={chartColors.rose} fillOpacity={0.16} stroke={chartColors.rose} strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </ChartPanel>
      </div>

      <section className="mt-5">
        <PageHeader description="Highest priority actions from the recommendation engine." title="Actionable Recommendations" />
        <div className="grid gap-4 lg:grid-cols-2">
          {urgentRecommendations.map((recommendation) => (
            <RecommendationCard key={recommendation.id} recommendation={recommendation} />
          ))}
        </div>
      </section>
    </div>
  )
}
