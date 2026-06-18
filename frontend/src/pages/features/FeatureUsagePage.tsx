import type { ColumnDef } from '@tanstack/react-table'
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartPanel } from '@/widgets/analytics/ChartPanel'
import { PageHeader } from '@/widgets/layout/PageHeader'
import { useFeatureUsageQuery } from '@/shared/api/queries'
import { useI18n } from '@/shared/i18n/use-i18n'
import { cn } from '@/shared/lib/cn'
import { chartColors, formatNumber, formatPercent, statusClassName } from '@/shared/lib/format'
import type { FeatureMetric } from '@/shared/types/product-analytics'
import { Badge } from '@/shared/ui/badge'
import { DataTable } from '@/shared/ui/data-table'
import { ErrorState, PageLoader } from '@/shared/ui/page-state'

const featureColumns: ColumnDef<FeatureMetric, unknown>[] = [
  {
    accessorKey: 'feature',
    header: 'Feature',
    cell: ({ row }) => <TranslatedValue className="font-medium" value={row.original.feature} />,
  },
  { accessorKey: 'adoption', header: 'Adoption', cell: ({ row }) => formatPercent(row.original.adoption) },
  { accessorKey: 'engagement', header: 'Engagement', cell: ({ row }) => formatPercent(row.original.engagement) },
  { accessorKey: 'retention', header: 'Retention', cell: ({ row }) => formatPercent(row.original.retention) },
  { accessorKey: 'users', header: 'Users', cell: ({ row }) => formatNumber(row.original.users) },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => (
      <Badge className={cn(statusClassName(row.original.status))} variant="outline">
        {row.original.status}
      </Badge>
    ),
  },
]

function TranslatedValue({ value, className }: { value: string; className?: string }) {
  const { t } = useI18n()

  return <span className={className}>{t(value)}</span>
}

export function FeatureUsagePage() {
  const featureQuery = useFeatureUsageQuery()
  const { t } = useI18n()

  if (featureQuery.isLoading) {
    return <PageLoader />
  }

  if (featureQuery.isError || !featureQuery.data) {
    return (
      <ErrorState
        description="Feature usage analytics could not be loaded."
        onAction={() => featureQuery.refetch()}
        title="Feature usage unavailable"
      />
    )
  }

  const topFeatures = [...featureQuery.data.features].sort((a, b) => b.users - a.users).slice(0, 3)
  const leastUsedFeatures = [...featureQuery.data.features].sort((a, b) => a.users - b.users).slice(0, 3)
  const popularityData = featureQuery.data.popularity.map((feature) => ({ ...feature, date: t(String(feature.date)) }))
  const retentionData = featureQuery.data.featureRetention.map((feature) => ({ ...feature, date: t(String(feature.date)) }))

  return (
    <div>
      <PageHeader
        description="Adoption, engagement, and retention across core product features."
        title="Feature Usage Analytics"
      />

      <div className="grid gap-5 xl:grid-cols-2">
        <ChartPanel title="Adoption Trend">
          <div className="h-80">
            <ResponsiveContainer height="100%" width="100%">
              <LineChart data={featureQuery.data.adoptionTrend}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Line dataKey="ai" dot={false} stroke={chartColors.violet} strokeWidth={2} type="monotone" />
                <Line dataKey="export" dot={false} stroke={chartColors.blue} strokeWidth={2} type="monotone" />
                <Line dataKey="collaboration" dot={false} stroke={chartColors.teal} strokeWidth={2} type="monotone" />
                <Line dataKey="sharing" dot={false} stroke={chartColors.green} strokeWidth={2} type="monotone" />
                <Line dataKey="notifications" dot={false} stroke={chartColors.rose} strokeWidth={2} type="monotone" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </ChartPanel>

        <ChartPanel title="Feature Popularity">
          <div className="h-80">
            <ResponsiveContainer height="100%" width="100%">
              <BarChart data={popularityData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="users" fill={chartColors.green} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartPanel>

        <ChartPanel title="Feature Retention">
          <div className="h-80">
            <ResponsiveContainer height="100%" width="100%">
              <BarChart data={retentionData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="retention" fill={chartColors.amber} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartPanel>

        <div className="grid gap-5 md:grid-cols-2">
          <ChartPanel title="Top Features">
            <div className="space-y-3">
              {topFeatures.map((feature) => (
                <div className="flex items-center justify-between rounded-md border p-3" key={feature.id}>
                  <span className="font-medium">{t(feature.feature)}</span>
                  <span className="text-sm text-muted-foreground">{formatNumber(feature.users)}</span>
                </div>
              ))}
            </div>
          </ChartPanel>
          <ChartPanel title="Least Used Features">
            <div className="space-y-3">
              {leastUsedFeatures.map((feature) => (
                <div className="flex items-center justify-between rounded-md border p-3" key={feature.id}>
                  <span className="font-medium">{t(feature.feature)}</span>
                  <span className="text-sm text-muted-foreground">{formatNumber(feature.users)}</span>
                </div>
              ))}
            </div>
          </ChartPanel>
        </div>
      </div>

      <div className="mt-5">
        <DataTable columns={featureColumns} data={featureQuery.data.features} />
      </div>
    </div>
  )
}
