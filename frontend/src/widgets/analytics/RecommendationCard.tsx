import { CheckCircle2, CircleX } from 'lucide-react'
import { useI18n } from '@/shared/i18n/use-i18n'
import { cn } from '@/shared/lib/cn'
import { severityClassName } from '@/shared/lib/format'
import type { Recommendation, RecommendationStatus } from '@/shared/types/product-analytics'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card'

interface RecommendationCardProps {
  recommendation: Recommendation
  onStatusChange?: (id: string, status: RecommendationStatus) => void
  disabled?: boolean
}

export function RecommendationCard({ recommendation, onStatusChange, disabled = false }: RecommendationCardProps) {
  const { t } = useI18n()
  const variables = Object.fromEntries(recommendation.variables.map((variable) => [variable.key, t(variable.value)]))
  const isActionDisabled = (status: RecommendationStatus) => disabled || recommendation.status === status

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-3">
          <CardTitle className="text-base leading-snug">{t(recommendation.titleKey, variables)}</CardTitle>
          <Badge className={cn('shrink-0', severityClassName(recommendation.severity))} variant="outline">
            {t(recommendation.severity)}
          </Badge>
        </div>
        <div className="flex flex-wrap gap-2 pt-2">
          <Badge variant="secondary">{t(recommendation.category)}</Badge>
          <Badge variant="outline">
            {recommendation.confidence}% {t('confidence')}
          </Badge>
          <Badge variant="outline">{t(recommendation.status)}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">{t(recommendation.reasonKey, variables)}</p>
        <div className="grid gap-2 text-sm sm:grid-cols-3">
          {recommendation.evidence.map((item) => (
            <div className="rounded-md border p-3" key={`${item.labelKey}-${item.value}`}>
              <p className="text-xs font-semibold uppercase text-muted-foreground">{t(item.labelKey)}</p>
              <p className="mt-1 font-medium">{t(item.value)}</p>
            </div>
          ))}
        </div>
        <div className="rounded-md border bg-muted/40 p-3">
          <p className="text-xs font-semibold uppercase text-muted-foreground">{t('Suggested action')}</p>
          <p className="mt-1 text-sm">{t(recommendation.actionKey, variables)}</p>
        </div>
        <div className="grid gap-3 text-sm md:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase text-muted-foreground">{t('Business impact')}</p>
            <p className="mt-1">{t(recommendation.impactKey, variables)}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase text-muted-foreground">{t('Related KPI')}</p>
            <p className="mt-1 font-medium">{t(recommendation.relatedKpiKey)}</p>
          </div>
        </div>
        {onStatusChange ? (
          <div className="flex flex-wrap gap-2">
            <Button
              aria-pressed={recommendation.status === 'Accepted'}
              disabled={isActionDisabled('Accepted')}
              onClick={() => onStatusChange(recommendation.id, 'Accepted')}
              size="sm"
              type="button"
              variant={recommendation.status === 'Accepted' ? 'secondary' : 'default'}
            >
              <CheckCircle2 />
              {t('Accept')}
            </Button>
            <Button
              aria-pressed={recommendation.status === 'Rejected'}
              disabled={isActionDisabled('Rejected')}
              onClick={() => onStatusChange(recommendation.id, 'Rejected')}
              size="sm"
              type="button"
              variant={recommendation.status === 'Rejected' ? 'secondary' : 'outline'}
            >
              <CircleX />
              {t('Reject')}
            </Button>
          </div>
        ) : null}
      </CardContent>
    </Card>
  )
}
