import { i18n } from '@/shared/i18n/i18n'
import { getIntlLocale } from '@/shared/i18n/config'
import type { KpiStatus, RecommendationSeverity } from '@/shared/types/product-analytics'

export const chartColors = {
  blue: '#2563eb',
  teal: '#0f9f8f',
  amber: '#d97706',
  rose: '#e11d48',
  green: '#16a34a',
  violet: '#7c3aed',
  cyan: '#0891b2',
}

export function formatNumber(value: number) {
  return new Intl.NumberFormat(getIntlLocale(i18n.resolvedLanguage ?? i18n.language), {
    notation: value >= 100000 ? 'compact' : 'standard',
  }).format(value)
}

export function formatCurrency(value: number, compact = true) {
  return new Intl.NumberFormat(getIntlLocale(i18n.resolvedLanguage ?? i18n.language), {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: value >= 1000 ? 0 : 2,
    notation: compact && value >= 100000 ? 'compact' : 'standard',
  }).format(value)
}

export function formatPercent(value: number) {
  return new Intl.NumberFormat(getIntlLocale(i18n.resolvedLanguage ?? i18n.language), {
    maximumFractionDigits: value < 10 ? 1 : 0,
    style: 'percent',
  }).format(value / 100)
}

export function statusClassName(status: KpiStatus) {
  const styles: Record<KpiStatus, string> = {
    Good: 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950 dark:text-emerald-300',
    Warning: 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/60 dark:bg-amber-950 dark:text-amber-300',
    Critical: 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900/60 dark:bg-rose-950 dark:text-rose-300',
  }

  return styles[status]
}

export function severityClassName(severity: RecommendationSeverity) {
  const styles: Record<RecommendationSeverity, string> = {
    Low: 'border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-900/60 dark:bg-sky-950 dark:text-sky-300',
    Medium: 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/60 dark:bg-amber-950 dark:text-amber-300',
    High: 'border-orange-200 bg-orange-50 text-orange-700 dark:border-orange-900/60 dark:bg-orange-950 dark:text-orange-300',
    Critical: 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900/60 dark:bg-rose-950 dark:text-rose-300',
  }

  return styles[severity]
}

export function retentionHeatClassName(value: number) {
  if (value >= 60) {
    return 'bg-emerald-600 text-white'
  }

  if (value >= 45) {
    return 'bg-emerald-200 text-emerald-950 dark:bg-emerald-700 dark:text-white'
  }

  if (value >= 30) {
    return 'bg-amber-200 text-amber-950 dark:bg-amber-700 dark:text-white'
  }

  return 'bg-rose-100 text-rose-900 dark:bg-rose-900 dark:text-rose-100'
}
