import { Gauge } from 'lucide-react'
import { useI18n } from '@/shared/i18n/use-i18n'
import { Progress } from '@/shared/ui/progress'
import type { ProductHealthScore } from '@/shared/types/product-analytics'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui/card'

interface HealthScoreCardProps {
  health: ProductHealthScore
}

export function HealthScoreCard({ health }: HealthScoreCardProps) {
  const { t } = useI18n()

  return (
    <Card className="h-full">
      <CardHeader>
        <div className="flex items-center gap-2">
          <Gauge className="size-5 text-primary" />
          <CardTitle>Product Health Score</CardTitle>
        </div>
        <CardDescription>Weighted by retention, activation, revenue, growth, and engagement.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-5xl font-semibold tracking-normal">{health.score}</p>
            <p className="mt-1 text-sm text-muted-foreground">{t('out of 100')}</p>
          </div>
          <div className="rounded-md border bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950 dark:text-emerald-300">
            {t(health.level)}
          </div>
        </div>

        <div className="space-y-4">
          {health.dimensions.map((dimension) => (
            <div key={dimension.label}>
              <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
                <span className="font-medium">{t(dimension.label)}</span>
                <span className="text-muted-foreground">
                  {t(dimension.value)} · {(dimension.weight * 100).toFixed(0)}%
                </span>
              </div>
              <Progress value={dimension.score} />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
