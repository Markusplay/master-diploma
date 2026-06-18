import type { ReactNode } from 'react'
import { useI18n } from '@/shared/i18n/use-i18n'

interface PageHeaderProps {
  title: string
  description: string
  actions?: ReactNode
}

export function PageHeader({ title, description, actions }: PageHeaderProps) {
  const { t } = useI18n()

  return (
    <div className="mb-5 flex flex-col justify-between gap-3 lg:flex-row lg:items-end">
      <div>
        <h2 className="text-2xl font-semibold tracking-normal">{t(title)}</h2>
        <p className="mt-1 max-w-3xl text-sm text-muted-foreground">{t(description)}</p>
      </div>
      {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
    </div>
  )
}
