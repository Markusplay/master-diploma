import type { ColumnDef } from '@tanstack/react-table'
import { PageHeader } from '@/widgets/layout/PageHeader'
import { useCohortsQuery } from '@/shared/api/queries'
import { useI18n } from '@/shared/i18n/use-i18n'
import { formatNumber, retentionHeatClassName } from '@/shared/lib/format'
import type { CohortRow } from '@/shared/types/product-analytics'
import { Badge } from '@/shared/ui/badge'
import { DataTable } from '@/shared/ui/data-table'
import { ErrorState, PageLoader } from '@/shared/ui/page-state'

function RetentionCell({ value }: { value: number }) {
  const { t } = useI18n()

  if (value === 0) {
    return <span className="text-muted-foreground">{t('Pending')}</span>
  }

  return <span className={`inline-flex min-w-14 justify-center rounded-md px-2 py-1 text-xs font-semibold ${retentionHeatClassName(value)}`}>{value}%</span>
}

const cohortColumns: ColumnDef<CohortRow, unknown>[] = [
  { accessorKey: 'cohort', header: 'Acquisition Month', cell: ({ row }) => <span className="font-medium">{row.original.cohort}</span> },
  { accessorKey: 'source', header: 'Source', cell: ({ row }) => <Badge variant="outline">{row.original.source}</Badge> },
  { accessorKey: 'plan', header: 'Plan', cell: ({ row }) => row.original.plan },
  { accessorKey: 'users', header: 'Users', cell: ({ row }) => formatNumber(row.original.users) },
  { accessorKey: 'week0', header: 'Week 0', cell: ({ row }) => <RetentionCell value={row.original.week0} /> },
  { accessorKey: 'week1', header: 'Week 1', cell: ({ row }) => <RetentionCell value={row.original.week1} /> },
  { accessorKey: 'week2', header: 'Week 2', cell: ({ row }) => <RetentionCell value={row.original.week2} /> },
  { accessorKey: 'week3', header: 'Week 3', cell: ({ row }) => <RetentionCell value={row.original.week3} /> },
  { accessorKey: 'week4', header: 'Week 4', cell: ({ row }) => <RetentionCell value={row.original.week4} /> },
  { accessorKey: 'month2', header: 'Month 2', cell: ({ row }) => <RetentionCell value={row.original.month2} /> },
  { accessorKey: 'month3', header: 'Month 3', cell: ({ row }) => <RetentionCell value={row.original.month3} /> },
]

export function CohortsPage() {
  const cohortsQuery = useCohortsQuery()

  if (cohortsQuery.isLoading) {
    return <PageLoader />
  }

  if (cohortsQuery.isError || !cohortsQuery.data) {
    return <ErrorState description="Cohort data could not be loaded." onAction={() => cohortsQuery.refetch()} title="Cohorts unavailable" />
  }

  return (
    <div>
      <PageHeader
        description="Amplitude-style heatmap by acquisition month, acquisition source, product plan, and retention interval."
        title="Cohort Analysis"
      />
      <DataTable columns={cohortColumns} data={cohortsQuery.data} />
    </div>
  )
}
