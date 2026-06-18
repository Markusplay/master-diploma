import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import { Line, LineChart, ResponsiveContainer } from 'recharts'
import { useI18n } from '@/shared/i18n/use-i18n'
import { cn } from '@/shared/lib/cn'
import { chartColors, statusClassName } from '@/shared/lib/format'
import type { KpiMetric } from '@/shared/types/product-analytics'
import { Badge } from '@/shared/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card'

interface MetricCardProps {
  metric: KpiMetric
}

export function MetricCard({ metric }: MetricCardProps) {
  const { t } = useI18n()
  const trendData = metric.trend.map((value, index) => ({ index, value }))
  const positive = metric.delta >= 0
  const previousPeriodComparison = /^vs (.+) previous period$/.exec(metric.comparison)

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-3">
          <CardTitle className="text-sm text-muted-foreground">{t(metric.label)}</CardTitle>
          <Badge className={cn('shrink-0', statusClassName(metric.status))} variant="outline">
            {metric.status}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-2xl font-semibold tracking-normal">{metric.value}</p>
            <div className="mt-2 flex items-center gap-1 text-xs">
              {positive ? (
                <ArrowUpRight className="size-4 text-emerald-600" />
              ) : (
                <ArrowDownRight className="size-4 text-rose-600" />
              )}
              <span className={positive ? 'text-emerald-600' : 'text-rose-600'}>
                {positive ? '+' : ''}
                {metric.delta.toFixed(1)}%
              </span>
              <span className="text-muted-foreground">
                {previousPeriodComparison
                  ? t('vs {value} previous period', { value: previousPeriodComparison[1] })
                  : t(metric.comparison)}
              </span>
            </div>
          </div>
          <div className="h-14 w-24">
            <ResponsiveContainer height="100%" width="100%">
              <LineChart data={trendData}>
                <Line
                  dataKey="value"
                  dot={false}
                  isAnimationActive={false}
                  stroke={positive ? chartColors.green : chartColors.rose}
                  strokeWidth={2}
                  type="monotone"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
