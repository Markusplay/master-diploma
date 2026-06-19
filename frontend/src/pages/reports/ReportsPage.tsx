import type { ColumnDef } from '@tanstack/react-table'
import { Download, FileSpreadsheet, FileText } from 'lucide-react'
import { toast } from 'sonner'
import { PageHeader } from '@/widgets/layout/PageHeader'
import { useExportReportMutation, useReportsQuery } from '@/shared/api/queries'
import { useI18n } from '@/shared/i18n/use-i18n'
import type { Report } from '@/shared/types/product-analytics'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card'
import { DataTable } from '@/shared/ui/data-table'
import { ErrorState, PageLoader } from '@/shared/ui/page-state'

const reportColumns: ColumnDef<Report, unknown>[] = [
  { accessorKey: 'name', header: 'Report List', cell: ({ row }) => <span className="font-medium">{row.original.name}</span> },
  { accessorKey: 'type', header: 'Type' },
  { accessorKey: 'owner', header: 'Owner' },
  { accessorKey: 'updatedAt', header: 'Updated' },
  { accessorKey: 'status', header: 'Status', cell: ({ row }) => <Badge variant="outline">{row.original.status}</Badge> },
]

export function ReportsPage() {
  const reportsQuery = useReportsQuery()
  const exportReport = useExportReportMutation()
  const { t } = useI18n()
  const selectedReport = reportsQuery.data?.[0]

  const handleExport = (format: 'PDF' | 'CSV' | 'XLSX') => {
    if (!selectedReport) {
      return
    }

    exportReport.mutate(
      { id: selectedReport.id, format },
      {
        onSuccess: ({ fileName }) => toast.success(t('{format} export downloaded', { format: fileName })),
        onError: () => toast.error(t('Report export could not be downloaded')),
      },
    )
  }

  if (reportsQuery.isLoading) {
    return <PageLoader />
  }

  if (reportsQuery.isError || !reportsQuery.data) {
    return <ErrorState description="Reports could not be loaded." onAction={() => reportsQuery.refetch()} title="Reports unavailable" />
  }

  return (
    <div>
      <PageHeader
        actions={
          <>
            <Button disabled={exportReport.isPending} onClick={() => handleExport('PDF')} type="button" variant="outline">
              <FileText />
              PDF
            </Button>
            <Button disabled={exportReport.isPending} onClick={() => handleExport('CSV')} type="button" variant="outline">
              <Download />
              CSV
            </Button>
            <Button disabled={exportReport.isPending} onClick={() => handleExport('XLSX')} type="button" variant="outline">
              <FileSpreadsheet />
              XLSX
            </Button>
          </>
        }
        description="Product performance, engagement, revenue, retention, and executive report artifacts."
        title="Reports"
      />

      <div className="grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
        <DataTable columns={reportColumns} data={reportsQuery.data} />
        <Card>
          <CardHeader>
            <CardTitle>Report Preview</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {reportsQuery.data.map((report) => (
              <div className="rounded-md border p-4" key={report.id}>
                <div className="flex items-center justify-between gap-3">
                <p className="font-semibold">{t(report.name)}</p>
                <Badge variant="secondary">{report.type}</Badge>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">{t(report.preview)}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
