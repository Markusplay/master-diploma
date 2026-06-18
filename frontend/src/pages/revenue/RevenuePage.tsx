import type { ColumnDef } from '@tanstack/react-table'
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartPanel } from '@/widgets/analytics/ChartPanel'
import { MetricCard } from '@/widgets/analytics/MetricCard'
import { PageHeader } from '@/widgets/layout/PageHeader'
import { useRevenueQuery } from '@/shared/api/queries'
import { chartColors, formatCurrency, formatNumber } from '@/shared/lib/format'
import type { RevenueSegment } from '@/shared/types/product-analytics'
import { DataTable } from '@/shared/ui/data-table'
import { ErrorState, PageLoader } from '@/shared/ui/page-state'

const revenueColumns: ColumnDef<RevenueSegment, unknown>[] = [
  { accessorKey: 'segment', header: 'Top Revenue Segments', cell: ({ row }) => <span className="font-medium">{row.original.segment}</span> },
  { accessorKey: 'mrr', header: 'MRR', cell: ({ row }) => formatCurrency(row.original.mrr) },
  { accessorKey: 'arr', header: 'ARR', cell: ({ row }) => formatCurrency(row.original.arr) },
  { accessorKey: 'arpu', header: 'ARPU', cell: ({ row }) => formatCurrency(row.original.arpu, false) },
  { accessorKey: 'ltv', header: 'LTV', cell: ({ row }) => formatCurrency(row.original.ltv, false) },
  { accessorKey: 'payingUsers', header: 'Paying Users', cell: ({ row }) => formatNumber(row.original.payingUsers) },
]

export function RevenuePage() {
  const revenueQuery = useRevenueQuery()

  if (revenueQuery.isLoading) {
    return <PageLoader />
  }

  if (revenueQuery.isError || !revenueQuery.data) {
    return <ErrorState description="Revenue analytics could not be loaded." onAction={() => revenueQuery.refetch()} title="Revenue unavailable" />
  }

  return (
    <div>
      <PageHeader
        description="MRR, ARR, ARPU, LTV, paying users, and revenue contribution by segment and plan."
        title="Revenue Analytics"
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        {revenueQuery.data.metrics.map((metric) => (
          <MetricCard key={metric.id} metric={metric} />
        ))}
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-3">
        <ChartPanel title="Revenue Growth">
          <div className="h-80">
            <ResponsiveContainer height="100%" width="100%">
              <AreaChart data={revenueQuery.data.growth}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Area dataKey="mrr" fill={chartColors.green} fillOpacity={0.18} stroke={chartColors.green} strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </ChartPanel>

        <ChartPanel title="Revenue by Segment">
          <div className="h-80">
            <ResponsiveContainer height="100%" width="100%">
              <BarChart data={revenueQuery.data.bySegment}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="revenue" fill={chartColors.blue} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartPanel>

        <ChartPanel title="Revenue by Plan">
          <div className="h-80">
            <ResponsiveContainer height="100%" width="100%">
              <BarChart data={revenueQuery.data.byPlan}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="revenue" fill={chartColors.amber} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartPanel>
      </div>

      <div className="mt-5">
        <DataTable columns={revenueColumns} data={revenueQuery.data.topSegments} />
      </div>
    </div>
  )
}
