import { CheckCircle2, CircleSlash, ListChecks } from 'lucide-react'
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

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-3">
          <CardTitle className="text-base leading-snug">{t(recommendation.title)}</CardTitle>
          <Badge className={cn('shrink-0', severityClassName(recommendation.severity))} variant="outline">
            {recommendation.severity}
          </Badge>
        </div>
        <div className="flex flex-wrap gap-2 pt-2">
          <Badge variant="secondary">{recommendation.category}</Badge>
          <Badge variant="outline">
            {recommendation.confidence}% {t('confidence')}
          </Badge>
          <Badge variant="outline">{recommendation.status}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">{t(recommendation.description)}</p>
        <div className="rounded-md border bg-muted/40 p-3">
          <p className="text-xs font-semibold uppercase text-muted-foreground">{t('Suggested action')}</p>
          <p className="mt-1 text-sm">{t(recommendation.suggestedAction)}</p>
        </div>
        <div className="grid gap-3 text-sm md:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase text-muted-foreground">{t('Business impact')}</p>
            <p className="mt-1">{t(recommendation.businessImpact)}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase text-muted-foreground">{t('Related KPI')}</p>
            <p className="mt-1 font-medium">{t(recommendation.relatedKpi)}</p>
          </div>
        </div>
        {onStatusChange ? (
          <div className="flex flex-wrap gap-2">
            <Button disabled={disabled} onClick={() => onStatusChange(recommendation.id, 'Accepted')} size="sm" type="button">
              <ListChecks />
              Accept
            </Button>
            <Button disabled={disabled} onClick={() => onStatusChange(recommendation.id, 'Done')} size="sm" type="button" variant="outline">
              <CheckCircle2 />
              Mark Done
            </Button>
            <Button disabled={disabled} onClick={() => onStatusChange(recommendation.id, 'Ignored')} size="sm" type="button" variant="ghost">
              <CircleSlash />
              Ignore
            </Button>
          </div>
        ) : null}
      </CardContent>
    </Card>
  )
}
