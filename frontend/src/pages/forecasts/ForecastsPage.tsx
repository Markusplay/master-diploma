import { Activity, BadgeDollarSign, Percent, TrendingDown, UserRoundCheck } from 'lucide-react'
import { useState } from 'react'
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartPanel } from '@/widgets/analytics/ChartPanel'
import { PageHeader } from '@/widgets/layout/PageHeader'
import { useForecastsQuery } from '@/shared/api/queries'
import { useI18n } from '@/shared/i18n/use-i18n'
import { chartColors, formatPercent } from '@/shared/lib/format'
import type { ForecastMetric } from '@/shared/types/product-analytics'
import { Badge } from '@/shared/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card'
import { ErrorState, PageLoader } from '@/shared/ui/page-state'
import { Progress } from '@/shared/ui/progress'

const forecastIcons = {
  'Active Users': UserRoundCheck,
  Revenue: BadgeDollarSign,
  Retention: Activity,
  Churn: TrendingDown,
  LTV: Percent,
} satisfies Record<ForecastMetric['metric'], typeof Activity>

export function ForecastsPage() {
  const forecastsQuery = useForecastsQuery()
  const { t } = useI18n()
  const [selectedId, setSelectedId] = useState('forecast-revenue')

  if (forecastsQuery.isLoading) {
    return <PageLoader />
  }

  if (forecastsQuery.isError || !forecastsQuery.data) {
    return (
      <ErrorState
        description="Forecasting data could not be loaded."
        onAction={() => forecastsQuery.refetch()}
        title="Forecasts unavailable"
      />
    )
  }

  const selected = forecastsQuery.data.find((forecast) => forecast.id === selectedId) ?? forecastsQuery.data[0]

  return (
    <div>
      <PageHeader
        description="Actual vs forecasted metrics with model quality indicators and business interpretation."
        title="Forecasting Module"
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        {forecastsQuery.data.map((forecast) => {
          const Icon = forecastIcons[forecast.metric]
          const active = forecast.id === selected.id

          return (
            <button
              className={`rounded-lg border bg-card p-4 text-left shadow-sm transition-colors hover:bg-muted/40 ${active ? 'border-primary' : ''}`}
              key={forecast.id}
              onClick={() => setSelectedId(forecast.id)}
              type="button"
            >
              <div className="flex items-center justify-between gap-3">
                <Icon className="size-5 text-primary" />
                <Badge variant="outline">{forecast.horizon}</Badge>
              </div>
              <p className="mt-3 font-semibold">{t(forecast.metric)}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {forecast.confidenceScore}% {t('confidence')}
              </p>
            </button>
          )
        })}
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.3fr_0.7fr]">
        <ChartPanel title={`${t(selected.metric)}: ${t('Actual vs Forecast')}`}>
          <div className="h-96">
            <ResponsiveContainer height="100%" width="100%">
              <LineChart data={selected.actualVsForecast}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Line dataKey="actual" dot stroke={chartColors.blue} strokeWidth={2} type="monotone" />
                <Line dataKey="forecast" dot stroke={chartColors.rose} strokeDasharray="5 5" strokeWidth={2} type="monotone" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </ChartPanel>

        <Card>
          <CardHeader>
            <CardTitle>Forecast Quality</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div>
              <div className="mb-2 flex justify-between text-sm">
                <span>Confidence Score</span>
                <span className="font-semibold">{selected.confidenceScore}%</span>
              </div>
              <Progress value={selected.confidenceScore} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-md border p-3">
                <p className="text-xs uppercase text-muted-foreground">MAE</p>
                <p className="mt-1 text-xl font-semibold">{selected.mae}</p>
              </div>
              <div className="rounded-md border p-3">
                <p className="text-xs uppercase text-muted-foreground">MAPE</p>
                <p className="mt-1 text-xl font-semibold">{formatPercent(selected.mape)}</p>
              </div>
            </div>
            <div className="rounded-md border bg-muted/40 p-4 text-sm">{t(selected.explanation)}</div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
