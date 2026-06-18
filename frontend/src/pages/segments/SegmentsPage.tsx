import type { ColumnDef } from '@tanstack/react-table'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartPanel } from '@/widgets/analytics/ChartPanel'
import { PageHeader } from '@/widgets/layout/PageHeader'
import { useSegmentsQuery } from '@/shared/api/queries'
import { useI18n } from '@/shared/i18n/use-i18n'
import { chartColors, formatCurrency, formatNumber, formatPercent } from '@/shared/lib/format'
import type { SegmentMetric } from '@/shared/types/product-analytics'
import { DataTable } from '@/shared/ui/data-table'
import { ErrorState, PageLoader } from '@/shared/ui/page-state'

const segmentColumns: ColumnDef<SegmentMetric, unknown>[] = [
  {
    accessorKey: 'segment',
    header: 'Segment',
    cell: ({ row }) => <TranslatedValue className="font-medium" value={row.original.segment} />,
  },
  { accessorKey: 'users', header: 'Users Count', cell: ({ row }) => formatNumber(row.original.users) },
  { accessorKey: 'retention', header: 'Retention', cell: ({ row }) => formatPercent(row.original.retention) },
  { accessorKey: 'revenue', header: 'Revenue', cell: ({ row }) => formatCurrency(row.original.revenue) },
  { accessorKey: 'churn', header: 'Churn', cell: ({ row }) => formatPercent(row.original.churn) },
  { accessorKey: 'ltv', header: 'LTV', cell: ({ row }) => formatCurrency(row.original.ltv, false) },
]

function TranslatedValue({ value, className }: { value: string; className?: string }) {
  const { t } = useI18n()

  return <span className={className}>{t(value)}</span>
}

export function SegmentsPage() {
  const segmentsQuery = useSegmentsQuery()
  const { t } = useI18n()

  if (segmentsQuery.isLoading) {
    return <PageLoader />
  }

  if (segmentsQuery.isError || !segmentsQuery.data) {
    return (
      <ErrorState
        description="Segment metrics could not be loaded."
        onAction={() => segmentsQuery.refetch()}
        title="Segments unavailable"
      />
    )
  }

  const chartData = segmentsQuery.data.map((segment) => ({
    date: t(segment.segment),
    users: segment.users,
    revenue: segment.revenue,
    retention: segment.retention,
  }))

  return (
    <div>
      <PageHeader
        description="Compare new, active, inactive, power, paying, and enterprise users across product outcomes."
        title="User Segmentation"
      />

      <ChartPanel title="Segment Comparison">
        <div className="h-80">
          <ResponsiveContainer height="100%" width="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="users" fill={chartColors.blue} radius={[4, 4, 0, 0]} />
              <Bar dataKey="revenue" fill={chartColors.green} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </ChartPanel>

      <div className="mt-5">
        <DataTable columns={segmentColumns} data={segmentsQuery.data} />
      </div>
    </div>
  )
}
