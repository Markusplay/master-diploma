import { PlugZap, RefreshCcw, Unplug } from 'lucide-react'
import { toast } from 'sonner'
import { PageHeader } from '@/widgets/layout/PageHeader'
import { useIntegrationMutation, useIntegrationsQuery } from '@/shared/api/queries'
import { useI18n } from '@/shared/i18n/use-i18n'
import { cn } from '@/shared/lib/cn'
import type { IntegrationStatus } from '@/shared/types/product-analytics'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card'
import { ErrorState, PageLoader } from '@/shared/ui/page-state'

function integrationStatusClassName(status: IntegrationStatus) {
  if (status === 'Connected') {
    return 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950 dark:text-emerald-300'
  }

  if (status === 'Needs attention') {
    return 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/60 dark:bg-amber-950 dark:text-amber-300'
  }

  return 'border-muted bg-muted text-muted-foreground'
}

export function IntegrationsPage() {
  const integrationsQuery = useIntegrationsQuery()
  const integrationMutation = useIntegrationMutation()
  const { t } = useI18n()

  const handleAction = (id: string, action: 'Connect' | 'Disconnect' | 'Sync') => {
    integrationMutation.mutate(
      { id, action },
      {
        onSuccess: (integration) => toast.success(t('{name}: {action} complete', { name: integration.name, action: t(action) })),
        onError: () => toast.error(t('Integration action failed')),
      },
    )
  }

  if (integrationsQuery.isLoading) {
    return <PageLoader />
  }

  if (integrationsQuery.isError || !integrationsQuery.data) {
    return (
      <ErrorState
        description="Integrations could not be loaded."
        onAction={() => integrationsQuery.refetch()}
        title="Integrations unavailable"
      />
    )
  }

  return (
    <div>
      <PageHeader
        description="Source system connection status, sync state, and available metrics."
        title="Integrations"
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {integrationsQuery.data.map((integration) => (
          <Card key={integration.id}>
            <CardHeader>
              <div className="flex items-start justify-between gap-3">
                <CardTitle>{integration.name}</CardTitle>
                <Badge className={cn(integrationStatusClassName(integration.status))} variant="outline">
                  {integration.status}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-xs font-semibold uppercase text-muted-foreground">{t('Last Sync')}</p>
                <p className="mt-1 text-sm">{integration.lastSync}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {integration.metrics.map((metric) => (
                  <Badge key={metric} variant="secondary">
                    {metric}
                  </Badge>
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                {integration.status === 'Connected' ? (
                  <Button disabled={integrationMutation.isPending} onClick={() => handleAction(integration.id, 'Disconnect')} size="sm" type="button" variant="outline">
                    <Unplug />
                    Disconnect
                  </Button>
                ) : (
                  <Button disabled={integrationMutation.isPending} onClick={() => handleAction(integration.id, 'Connect')} size="sm" type="button">
                    <PlugZap />
                    Connect
                  </Button>
                )}
                <Button disabled={integrationMutation.isPending} onClick={() => handleAction(integration.id, 'Sync')} size="sm" type="button" variant="ghost">
                  <RefreshCcw />
                  Sync
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
