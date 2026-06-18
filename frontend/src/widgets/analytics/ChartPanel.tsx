import type { ReactNode } from 'react'
import { useI18n } from '@/shared/i18n/use-i18n'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui/card'

interface ChartPanelProps {
  title: string
  description?: string
  children: ReactNode
}

export function ChartPanel({ title, description, children }: ChartPanelProps) {
  const { t } = useI18n()

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t(title)}</CardTitle>
        {description ? <CardDescription>{t(description)}</CardDescription> : null}
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  )
}
