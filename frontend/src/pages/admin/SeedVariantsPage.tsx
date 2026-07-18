import { DatabaseZap } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { PageHeader } from '@/widgets/layout/PageHeader'
import { useApplySeedVariantMutation, useSeedVariantsQuery } from '@/shared/api/queries'
import { useI18n } from '@/shared/i18n/use-i18n'
import type { SeedVariantSummary } from '@/shared/types/product-analytics'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card'
import { ErrorState, PageLoader } from '@/shared/ui/page-state'

const metricKeys: Array<keyof SeedVariantSummary['metrics']> = [
  'healthScore',
  'dau',
  'activationRate',
  'retentionDay30',
  'churnRate',
  'mrr',
]

export function SeedVariantsPage() {
  const { data: variants, isError, isLoading, refetch } = useSeedVariantsQuery()
  const applyVariant = useApplySeedVariantMutation()
  const { t } = useI18n()
  const [pendingVariantId, setPendingVariantId] = useState<string | null>(null)

  const handleApply = (variant: SeedVariantSummary) => {
    setPendingVariantId(variant.id)
    applyVariant.mutate(variant.id, {
      onSuccess: () => {
        toast.success(t('Seed variant applied', { variant: variant.name }))
      },
      onError: () => {
        toast.error(t('Seed variant could not be applied'))
      },
      onSettled: () => setPendingVariantId(null),
    })
  }

  if (isLoading) {
    return <PageLoader />
  }

  if (isError || !variants) {
    return (
      <ErrorState
        description="Seed variants could not be loaded."
        onAction={() => refetch()}
        title="Seed variants unavailable"
      />
    )
  }

  return (
    <div>
      <PageHeader
        description="Switch the analytics database between prepared product-health scenarios."
        title="Seed Data"
      />

      <div className="grid gap-4 xl:grid-cols-2">
        {variants.map((variant) => (
          <Card key={variant.id}>
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <CardTitle className="text-base">{variant.name}</CardTitle>
                  <p className="mt-1 text-sm text-muted-foreground">{variant.description}</p>
                </div>
                <Badge variant="outline">{variant.qualityLabel}</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-2 text-sm sm:grid-cols-3">
                {metricKeys.map((key) => (
                  <div className="rounded-md border p-3" key={key}>
                    <p className="text-xs font-semibold uppercase text-muted-foreground">{t(seedMetricLabel(key))}</p>
                    <p className="mt-1 font-medium">{formatSeedMetric(key, variant.metrics[key])}</p>
                  </div>
                ))}
              </div>
              <Button
                disabled={applyVariant.isPending}
                onClick={() => handleApply(variant)}
                type="button"
              >
                <DatabaseZap />
                {pendingVariantId === variant.id ? t('Applying seed variant') : t('Apply seed variant')}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

function seedMetricLabel(key: keyof SeedVariantSummary['metrics']) {
  const labels: Record<keyof SeedVariantSummary['metrics'], string> = {
    arr: 'ARR',
    activationRate: 'Activation Rate',
    churnRate: 'Churn Rate',
    dau: 'DAU',
    healthScore: 'Health score',
    ltv: 'LTV',
    mau: 'MAU',
    mrr: 'MRR',
    paidConversionRate: 'Paid conversion',
    payingUsers: 'Paying Users',
    retentionDay30: 'Day 30 retention',
    signups: 'Signups',
    wau: 'WAU',
  }

  return labels[key]
}

function formatSeedMetric(key: keyof SeedVariantSummary['metrics'], value: number) {
  if (key === 'mrr' || key === 'arr' || key === 'ltv') {
    return new Intl.NumberFormat('en-US', {
      currency: 'USD',
      maximumFractionDigits: 0,
      style: 'currency',
    }).format(value)
  }

  if (['activationRate', 'churnRate', 'paidConversionRate', 'retentionDay30'].includes(key)) {
    return `${value}%`
  }

  return new Intl.NumberFormat('en-US', {
    maximumFractionDigits: 0,
  }).format(value)
}
