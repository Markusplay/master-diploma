import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { RecommendationCard } from '@/widgets/analytics/RecommendationCard'
import { PageHeader } from '@/widgets/layout/PageHeader'
import { useRecommendationsQuery, useUpdateRecommendationMutation } from '@/shared/api/queries'
import { useI18n } from '@/shared/i18n/use-i18n'
import { cn } from '@/shared/lib/cn'
import type { RecommendationCategory, RecommendationSeverity, RecommendationStatus } from '@/shared/types/product-analytics'
import { Button } from '@/shared/ui/button'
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
type RecommendationView = 'active' | 'archive'

function isArchivedStatus(status: RecommendationStatus) {
  return status !== 'Open'
}

export function RecommendationsPage() {
  const { data: recommendations, isLoading, isError, refetch } = useRecommendationsQuery()
  const updateRecommendation = useUpdateRecommendationMutation()
  const { t } = useI18n()
  const [view, setView] = useState<RecommendationView>('active')
  const [severity, setSeverity] = useState<(typeof severities)[number]>('All')
  const [category, setCategory] = useState<(typeof categories)[number]>('All')

  const activeCount = recommendations?.filter((recommendation) => recommendation.status === 'Open').length ?? 0
  const archiveCount = recommendations?.filter((recommendation) => isArchivedStatus(recommendation.status)).length ?? 0

  const filteredRecommendations = useMemo(() => {
    if (!recommendations) {
      return []
    }

    return recommendations.filter((recommendation) => {
      const severityMatches = severity === 'All' || recommendation.severity === severity
      const categoryMatches = category === 'All' || recommendation.category === category
      const viewMatches =
        view === 'active' ? recommendation.status === 'Open' : isArchivedStatus(recommendation.status)

      return severityMatches && categoryMatches && viewMatches
    })
  }, [category, recommendations, severity, view])

  const handleStatusChange = (id: string, nextStatus: RecommendationStatus) => {
    updateRecommendation.mutate(
      { id, status: nextStatus },
      {
        onSuccess: () => toast.success(t('Recommendation moved to archive')),
        onError: () => toast.error(t('Recommendation status could not be updated')),
      },
    )
  }

  if (isLoading) {
    return <PageLoader />
  }

  if (isError || !recommendations) {
    return (
      <ErrorState
        description="Recommendation center could not be loaded."
        onAction={() => refetch()}
        title="Recommendations unavailable"
      />
    )
  }

  return (
    <div>
      <PageHeader
        actions={
          <>
            <div className="inline-flex rounded-md border bg-card p-1">
              <Button
                className={cn('h-7 px-3', view !== 'active' && 'bg-transparent shadow-none')}
                onClick={() => setView('active')}
                size="sm"
                type="button"
                variant={view === 'active' ? 'secondary' : 'ghost'}
              >
                {t('Active')} ({activeCount})
              </Button>
              <Button
                className={cn('h-7 px-3', view !== 'archive' && 'bg-transparent shadow-none')}
                onClick={() => setView('archive')}
                size="sm"
                type="button"
                variant={view === 'archive' ? 'secondary' : 'ghost'}
              >
                {t('Archive')} ({archiveCount})
              </Button>
            </div>
            <select className="h-9 rounded-md border bg-card px-3 text-sm" onChange={(event) => setSeverity(event.target.value as RecommendationSeverity)} value={severity}>
              {severities.map((option) => (
                <option key={option} value={option}>
                  {t(option)}
                </option>
              ))}
            </select>
            <select className="h-9 rounded-md border bg-card px-3 text-sm" onChange={(event) => setCategory(event.target.value as RecommendationCategory)} value={category}>
              {categories.map((option) => (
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
              onStatusChange={view === 'active' ? handleStatusChange : undefined}
              recommendation={recommendation}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          description={view === 'active' ? 'Accepted or rejected recommendations appear in the archive.' : 'Archived recommendations appear after you accept or reject them.'}
          title={view === 'active' ? 'No active recommendations need attention' : 'No archived recommendations yet'}
        />
      )}
    </div>
  )
}
