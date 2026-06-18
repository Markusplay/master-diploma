import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { RecommendationCard } from '@/widgets/analytics/RecommendationCard'
import { PageHeader } from '@/widgets/layout/PageHeader'
import { useRecommendationsQuery, useUpdateRecommendationMutation } from '@/shared/api/queries'
import { useI18n } from '@/shared/i18n/use-i18n'
import type { RecommendationCategory, RecommendationSeverity, RecommendationStatus } from '@/shared/types/product-analytics'
import { EmptyState, ErrorState, PageLoader } from '@/shared/ui/page-state'

const severities: Array<'All' | RecommendationSeverity> = ['All', 'Low', 'Medium', 'High', 'Critical']
const categories: Array<'All' | RecommendationCategory> = [
  'All',
  'Acquisition',
  'Activation',
  'Retention',
  'Revenue',
  'Engagement',
  'Forecast',
  'Anomaly',
]
const statuses: Array<'All' | RecommendationStatus> = ['All', 'Open', 'Accepted', 'Done', 'Ignored']

export function RecommendationsPage() {
  const recommendationsQuery = useRecommendationsQuery()
  const updateRecommendation = useUpdateRecommendationMutation()
  const { t } = useI18n()
  const [severity, setSeverity] = useState<(typeof severities)[number]>('All')
  const [category, setCategory] = useState<(typeof categories)[number]>('All')
  const [status, setStatus] = useState<(typeof statuses)[number]>('All')

  const filteredRecommendations = useMemo(() => {
    if (!recommendationsQuery.data) {
      return []
    }

    return recommendationsQuery.data.filter((recommendation) => {
      const severityMatches = severity === 'All' || recommendation.severity === severity
      const categoryMatches = category === 'All' || recommendation.category === category
      const statusMatches = status === 'All' || recommendation.status === status

      return severityMatches && categoryMatches && statusMatches
    })
  }, [category, recommendationsQuery.data, severity, status])

  const handleStatusChange = (id: string, nextStatus: RecommendationStatus) => {
    updateRecommendation.mutate(
      { id, status: nextStatus },
      {
        onSuccess: () => toast.success(t('Recommendation marked as {status}', { status: t(nextStatus) })),
        onError: () => toast.error(t('Recommendation status could not be updated')),
      },
    )
  }

  if (recommendationsQuery.isLoading) {
    return <PageLoader />
  }

  if (recommendationsQuery.isError || !recommendationsQuery.data) {
    return (
      <ErrorState
        description="Recommendation center could not be loaded."
        onAction={() => recommendationsQuery.refetch()}
        title="Recommendations unavailable"
      />
    )
  }

  return (
    <div>
      <PageHeader
        actions={
          <>
            <select className="h-9 rounded-md border bg-card px-3 text-sm" onChange={(event) => setSeverity(event.target.value as typeof severity)} value={severity}>
              {severities.map((option) => (
                <option key={option} value={option}>
                  {t(option)}
                </option>
              ))}
            </select>
            <select className="h-9 rounded-md border bg-card px-3 text-sm" onChange={(event) => setCategory(event.target.value as typeof category)} value={category}>
              {categories.map((option) => (
                <option key={option} value={option}>
                  {t(option)}
                </option>
              ))}
            </select>
            <select className="h-9 rounded-md border bg-card px-3 text-sm" onChange={(event) => setStatus(event.target.value as typeof status)} value={status}>
              {statuses.map((option) => (
                <option key={option} value={option}>
                  {t(option)}
                </option>
              ))}
            </select>
          </>
        }
        description="Acquisition, activation, retention, revenue, engagement, forecast, and anomaly recommendations."
        title="Recommendation Center"
      />

      {filteredRecommendations.length ? (
        <div className="grid gap-4 xl:grid-cols-2">
          {filteredRecommendations.map((recommendation) => (
            <RecommendationCard
              disabled={updateRecommendation.isPending}
              key={recommendation.id}
              onStatusChange={handleStatusChange}
              recommendation={recommendation}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          description="Change the filters to review additional product growth recommendations."
          title="No recommendations match the current filters"
        />
      )}
    </div>
  )
}
