import { Area, AreaChart, Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartPanel } from '@/widgets/analytics/ChartPanel'
import { MetricCard } from '@/widgets/analytics/MetricCard'
import { PageHeader } from '@/widgets/layout/PageHeader'
import { useRetentionQuery } from '@/shared/api/queries'
import { chartColors } from '@/shared/lib/format'
import type { KpiMetric } from '@/shared/types/product-analytics'
import { ErrorState, PageLoader } from '@/shared/ui/page-state'

function retentionMetrics(retentionRate: number, churnRate: number, returningUsers: number): KpiMetric[] {
  return [
    {
      id: 'retention-rate',
      label: 'Retention Rate',
      value: `${retentionRate.toFixed(1)}%`,
      rawValue: retentionRate,
      delta: 3.4,
      comparison: 'vs previous period',
      trend: [36.8, 37.6, 39.1, 39.9, 41.2, retentionRate],
      status: 'Good',
      format: 'percent',
    },
    {
      id: 'churn-rate',
      label: 'Churn Rate',
      value: `${churnRate.toFixed(1)}%`,
      rawValue: churnRate,
      delta: -1.1,
      comparison: 'monthly churn',
      trend: [5.1, 4.8, 4.4, 4.2, 3.9, churnRate],
      status: 'Good',
      format: 'percent',
    },
    {
      id: 'returning-users',
      label: 'Returning Users',
      value: returningUsers.toLocaleString('en-US'),
      rawValue: returningUsers,
      delta: 6.8,
      comparison: 'weekly returners',
      trend: [17100, 18200, 19100, 19900, 20700, returningUsers],
      status: 'Good',
      format: 'number',
    },
  ]
}

export function RetentionPage() {
  const retentionQuery = useRetentionQuery()

  if (retentionQuery.isLoading) {
    return <PageLoader />
  }

  if (retentionQuery.isError || !retentionQuery.data) {
    return (
      <ErrorState
        description="Retention analytics could not be loaded."
        onAction={() => retentionQuery.refetch()}
        title="Retention unavailable"
      />
    )
  }

  const metrics = retentionMetrics(
    retentionQuery.data.headline.retentionRate,
    retentionQuery.data.headline.churnRate,
    retentionQuery.data.headline.returningUsers,
  )

  return (
    <div>
      <PageHeader description="Returning user behavior, retention curves, and churn patterns." title="Retention Analytics" />

      <div className="grid gap-4 md:grid-cols-3">
        {metrics.map((metric) => (
          <MetricCard key={metric.id} metric={metric} />
        ))}
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <ChartPanel title="Retention Curves">
          <div className="h-80">
            <ResponsiveContainer height="100%" width="100%">
              <LineChart data={retentionQuery.data.curves}>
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

        <ChartPanel title="Returning Users">
          <div className="h-80">
            <ResponsiveContainer height="100%" width="100%">
              <AreaChart data={retentionQuery.data.cohorts}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Area dataKey="returningUsers" fill={chartColors.teal} fillOpacity={0.18} stroke={chartColors.teal} strokeWidth={2} />
                <Area dataKey="newUsers" fill={chartColors.blue} fillOpacity={0.14} stroke={chartColors.blue} strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </ChartPanel>

        <ChartPanel title="Churn Analysis">
          <div className="h-80">
            <ResponsiveContainer height="100%" width="100%">
              <BarChart data={retentionQuery.data.churnReasons}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill={chartColors.rose} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartPanel>
      </div>
    </div>
  )
}
