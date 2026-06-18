import { AlertCircle, Inbox } from 'lucide-react'
import { useI18n } from '@/shared/i18n/use-i18n'
import { Button } from '@/shared/ui/button'
import { Card, CardContent } from '@/shared/ui/card'
import { Skeleton } from '@/shared/ui/skeleton'

export function PageLoader() {
  return (
    <div className="space-y-5">
      <Skeleton className="h-10 w-72" />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {['a', 'b', 'c', 'd'].map((item) => (
          <Skeleton className="h-32" key={item} />
        ))}
      </div>
      <Skeleton className="h-80" />
    </div>
  )
}

interface StateProps {
  title: string
  description: string
  actionLabel?: string
  onAction?: () => void
}

export function EmptyState({ title, description, actionLabel, onAction }: StateProps) {
  const { t } = useI18n()

  return (
    <Card className="border-dashed bg-muted/30">
      <CardContent className="flex min-h-64 flex-col items-center justify-center gap-3 p-8 text-center">
        <Inbox className="size-10 text-muted-foreground" />
        <div>
          <h2 className="text-lg font-semibold">{t(title)}</h2>
          <p className="mt-1 max-w-md text-sm text-muted-foreground">{t(description)}</p>
        </div>
        {actionLabel ? (
          <Button onClick={onAction} type="button" variant="outline">
            {actionLabel}
          </Button>
        ) : null}
      </CardContent>
    </Card>
  )
}

export function ErrorState({ title, description, actionLabel = 'Retry', onAction }: StateProps) {
  const { t } = useI18n()

  return (
    <Card className="border-rose-200 bg-rose-50 text-rose-950 dark:border-rose-900/60 dark:bg-rose-950 dark:text-rose-50">
      <CardContent className="flex min-h-52 flex-col items-center justify-center gap-3 p-8 text-center">
        <AlertCircle className="size-10" />
        <div>
          <h2 className="text-lg font-semibold">{t(title)}</h2>
          <p className="mt-1 max-w-md text-sm opacity-80">{t(description)}</p>
        </div>
        <Button onClick={onAction} type="button" variant="outline">
          {actionLabel}
        </Button>
      </CardContent>
    </Card>
  )
}
