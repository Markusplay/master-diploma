import { ArrowDown } from 'lucide-react'
import type { CSSProperties } from 'react'
import { useI18n } from '@/shared/i18n/use-i18n'
import { formatNumber, formatPercent } from '@/shared/lib/format'
import type { FunnelStep } from '@/shared/types/product-analytics'
import { Badge } from '@/shared/ui/badge'

interface FunnelVisualProps {
  steps: FunnelStep[]
}

export function FunnelVisual({ steps }: FunnelVisualProps) {
  const { t } = useI18n()
  const maxUsers = Math.max(...steps.map((step) => step.users))

  return (
    <div className="space-y-3">
      {steps.map((step, index) => {
        const width = Math.max((step.users / maxUsers) * 100, 18)

        return (
          <div className="space-y-2" key={step.id}>
            <div
              className="mx-auto rounded-lg border bg-card p-4 shadow-sm transition-colors hover:bg-muted/40"
              style={{ width: `${width}%` } as CSSProperties}
            >
              <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="font-semibold">{t(step.label)}</p>
                  <p className="text-sm text-muted-foreground">
                    {formatNumber(step.users)} {t('users')}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="outline">
                    {formatPercent(step.conversion)} {t('conversion')}
                  </Badge>
                  <Badge
                    className="border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900 dark:bg-rose-950 dark:text-rose-300"
                    variant="outline"
                  >
                    {formatPercent(step.dropOff)} {t('drop-off')}
                  </Badge>
                </div>
              </div>
            </div>
            {index < steps.length - 1 ? (
              <div className="flex justify-center text-muted-foreground">
                <ArrowDown className="size-4" />
              </div>
            ) : null}
          </div>
        )
      })}
    </div>
  )
}
