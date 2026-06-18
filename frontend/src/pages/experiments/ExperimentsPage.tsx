import type { ColumnDef } from '@tanstack/react-table'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartPanel } from '@/widgets/analytics/ChartPanel'
import { PageHeader } from '@/widgets/layout/PageHeader'
import { useExperimentsQuery } from '@/shared/api/queries'
import { chartColors, formatPercent } from '@/shared/lib/format'
import type { ExperimentMetric } from '@/shared/types/product-analytics'
import { Badge } from '@/shared/ui/badge'
import { DataTable } from '@/shared/ui/data-table'
import { ErrorState, PageLoader } from '@/shared/ui/page-state'

const experimentColumns: ColumnDef<ExperimentMetric, unknown>[] = [
  { accessorKey: 'name', header: 'Name', cell: ({ row }) => <span className="font-medium">{row.original.name}</span> },
  { accessorKey: 'startDate', header: 'Start Date' },
  { accessorKey: 'endDate', header: 'End Date' },
  { accessorKey: 'variantA', header: 'Variant A' },
  { accessorKey: 'variantB', header: 'Variant B' },
  { accessorKey: 'conversion', header: 'Conversion', cell: ({ row }) => formatPercent(row.original.conversion) },
  { accessorKey: 'confidence', header: 'Confidence', cell: ({ row }) => formatPercent(row.original.confidence) },
  { accessorKey: 'winner', header: 'Winner' },
  { accessorKey: 'status', header: 'Status', cell: ({ row }) => <Badge variant="outline">{row.original.status}</Badge> },
]

export function ExperimentsPage() {
  const experimentsQuery = useExperimentsQuery()

  if (experimentsQuery.isLoading) {
    return <PageLoader />
  }

  if (experimentsQuery.isError || !experimentsQuery.data) {
    return (
      <ErrorState
        description="Experiment analytics could not be loaded."
        onAction={() => experimentsQuery.refetch()}
        title="Experiments unavailable"
      />
    )
  }

  const chartData = experimentsQuery.data.map((experiment) => ({
    date: experiment.name.split(' ').slice(0, 2).join(' '),
    activation: experiment.activationUplift,
    revenue: experiment.revenueUplift,
    retention: experiment.retentionUplift,
  }))

  return (
    <div>
      <PageHeader
        description="A/B testing overview with conversion, confidence, uplift, and winner tracking."
        title="Experiments"
      />

      <ChartPanel title="A/B Comparison">
        <div className="h-80">
          <ResponsiveContainer height="100%" width="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="activation" fill={chartColors.blue} radius={[4, 4, 0, 0]} />
              <Bar dataKey="revenue" fill={chartColors.green} radius={[4, 4, 0, 0]} />
              <Bar dataKey="retention" fill={chartColors.amber} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </ChartPanel>

      <div className="mt-5">
        <DataTable columns={experimentColumns} data={experimentsQuery.data} />
      </div>
    </div>
  )
}
