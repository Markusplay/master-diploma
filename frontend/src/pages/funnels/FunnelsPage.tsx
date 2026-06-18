import { AlertTriangle } from 'lucide-react'
import { FunnelVisual } from '@/widgets/analytics/FunnelVisual'
import { PageHeader } from '@/widgets/layout/PageHeader'
import { useFunnelQuery } from '@/shared/api/queries'
import { formatPercent } from '@/shared/lib/format'
import { Badge } from '@/shared/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card'
import { ErrorState, PageLoader } from '@/shared/ui/page-state'

export function FunnelsPage() {
  const funnelQuery = useFunnelQuery()

  if (funnelQuery.isLoading) {
    return <PageLoader />
  }

  if (funnelQuery.isError || !funnelQuery.data) {
    return <ErrorState description="Funnel data could not be loaded." onAction={() => funnelQuery.refetch()} title="Funnel unavailable" />
  }

  return (
    <div>
      <PageHeader
        description="Step-by-step conversion from first visit to retained paying user."
        title="Funnel Analytics"
      />

      <div className="grid gap-5 xl:grid-cols-[1.4fr_0.6fr]">
        <Card>
          <CardHeader>
            <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
              <CardTitle>Visit to Retention Funnel</CardTitle>
              <Badge className="w-fit" variant="outline">
                {formatPercent(funnelQuery.data.overallConversion)} overall conversion
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <FunnelVisual steps={funnelQuery.data.steps} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="size-5 text-amber-600" />
              Insights
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {funnelQuery.data.insights.map((insight) => (
              <div className="rounded-md border bg-muted/30 p-3 text-sm" key={insight}>
                {insight}
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
