import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { PageHeader } from '@/widgets/layout/PageHeader'
import { RecommendationCard } from '@/widgets/analytics/RecommendationCard'
import { API_BASE_URL } from '@/shared/api/client'
import { useAuthStore } from '@/features/auth/model/auth-store'
import { useI18n } from '@/shared/i18n/use-i18n'
import type { ForecastMetric, Recommendation, RecommendationStatus } from '@/shared/types/product-analytics'
import { Button } from '@/shared/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card'

interface Summary {
  source: string
  timezone: string
  firstDate: string
  lastDate: string
  rows: number
  importId: string
  missingDaysCount: number
  sampleRows: Omit<Observation, 'importId'>[]
}
interface Observation {
  date: string
  dau: number
  signups: number
  activated: number
  paid: number
  importId: string
}
interface Source {
  source: string
  timezone: string
}
interface History extends Source {
  rows: Observation[]
  recommendations: Recommendation[]
  forecast: ForecastMetric | null
}

async function request<T>(path: string, body?: object): Promise<T> {
  const response = await fetch(`${API_BASE_URL}/imports/${path}`, {
    method: body ? 'POST' : 'GET',
    headers: {
      Authorization: `Bearer ${localStorage.getItem('auth_token') ?? ''}`,
      ...(body && { 'Content-Type': 'application/json' }),
    },
    ...(body && { body: JSON.stringify(body) }),
  })
  if (!response.ok) {
    const error = await response.json().catch(() => ({}))
    throw new Error(String(error.message || response.statusText))
  }
  return response.json()
}

const field = 'mt-1 block w-full rounded-md border bg-background px-3 py-2'
const cols = ['date', 'dau', 'signups', 'activated', 'paid'] as const

export function ImportsPage() {
  const { t, locale } = useI18n()
  const userId = useAuthStore((state) => state.user?.id)
  const client = useQueryClient()
  const [source, setSource] = useState('')
  const [timezone, setTimezone] = useState(Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC')
  const [file, setFile] = useState<File | null>(null)
  const [selected, setSelected] = useState('')
  const [prepared, setPrepared] = useState<{
    summary: Summary
    payload: { source: string; timezone: string; csv: string }
  } | null>(null)
  const [notice, setNotice] = useState('')
  const [horizon, setHorizon] = useState(7)
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const sources = useQuery({ queryKey: ['import-sources', userId], queryFn: () => request<Source[]>('sources') })
  const active = selected || sources.data?.[0]?.source || ''
  const invalidRange = Boolean(startDate && endDate && startDate > endDate)
  const params = new URLSearchParams({ source: active, locale, horizonDays: String(horizon) })
  if (startDate) params.set('startDate', startDate)
  if (endDate) params.set('endDate', endDate)
  const history = useQuery({
    queryKey: ['import-history', userId, active, startDate, endDate, horizon, locale],
    enabled: Boolean(active) && !invalidRange,
    queryFn: () => request<History>(`daily-metrics?${params.toString()}`),
  })
  const preview = useMutation({
    mutationFn: async () => {
      if (!file || !source.trim()) throw new Error(t('Choose a file and enter a source name.'))
      if (file.size > 80 * 1024) throw new Error(t('The CSV file exceeds 80 KiB.'))
      const payload = { source: source.trim(), timezone: timezone.trim(), csv: await file.text() }
      return { payload, summary: await request<Summary>('daily-metrics/preview', payload) }
    },
    onSuccess: (data) => setPrepared(data),
  })
  const save = useMutation({
    mutationFn: (payload: { source: string; timezone: string; csv: string }) => request<Summary>('daily-metrics', payload),
    onSuccess: async (data) => {
      setSelected(data.source)
      setPrepared(null)
      setStartDate('')
      setEndDate('')
      setNotice(data.importId)
      await Promise.all([
        client.invalidateQueries({ queryKey: ['import-sources', userId] }),
        client.invalidateQueries({ queryKey: ['import-history', userId, data.source] }),
      ])
    },
  })
  const status = useMutation({
    mutationFn: ({ id, value }: { id: string; value: RecommendationStatus }) =>
      request('daily-metrics/status', {
        source: active,
        id,
        status: value,
        locale,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
      }),
    onSuccess: () => client.invalidateQueries({ queryKey: ['import-history', userId] }),
  })
  const busy = preview.isPending || save.isPending
  function clearPreview() {
    setPrepared(null)
    setNotice('')
    preview.reset()
    save.reset()
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Data imports"
        description="Review daily product metrics and the evidence behind each recommendation."
      />
      <Card>
        <CardHeader>
          <CardTitle>{t('Import daily counts')}</CardTitle>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={(event) => {
              event.preventDefault()
              setNotice('')
              preview.mutate()
            }}
          >
            <fieldset disabled={busy} className="grid gap-4 md:grid-cols-2">
              <label>
                {t('Data source')}
                <input
                  required
                  maxLength={80}
                  value={source}
                  onChange={(e) => {
                    setSource(e.target.value)
                    clearPreview()
                  }}
                  className={field}
                />
              </label>
              <label>
                {t('Reporting timezone')}
                <input
                  required
                  value={timezone}
                  onChange={(e) => {
                    setTimezone(e.target.value)
                    clearPreview()
                  }}
                  className={field}
                />
              </label>
              <label className="md:col-span-2">
                CSV
                <input
                  required
                  type="file"
                  accept=".csv,text/csv"
                  className={field}
                  onChange={(e) => {
                    setFile(e.target.files?.[0] ?? null)
                    clearPreview()
                  }}
                />
              </label>
              <p className="md:col-span-2 text-sm text-muted-foreground">
                {t('One row per calendar date. Use whole user counts from the same signup cohort.')}{' '}
                <code>date,dau,signups,activated,paid</code>.{' '}
                <a href={`${import.meta.env.BASE_URL}productpulse-sample.csv`} download className="underline">
                  {t('Download example CSV')}
                </a>
              </p>
              <div>
                <Button type="submit">{t('Preview import')}</Button>
              </div>
            </fieldset>
          </form>
          {prepared && (
            <div className="mt-4 space-y-3 rounded-md border p-3">
              <p>
                {prepared.summary.firstDate} – {prepared.summary.lastDate} · {t('Rows')}: {prepared.summary.rows} ·{' '}
                {t('Missing dates')}: {prepared.summary.missingDaysCount}
              </p>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr>
                      {cols.map((c) => (
                        <th className="p-2" key={c}>
                          {t(c)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {prepared.summary.sampleRows.map((row) => (
                      <tr key={row.date}>
                        {cols.map((c) => (
                          <td className="p-2" key={c}>
                            {row[c]}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Button disabled={busy} onClick={() => save.mutate(prepared.payload)}>
                {t('Confirm import')}
              </Button>
            </div>
          )}

          {(preview.error || save.error) && <p role="alert">{(preview.error || save.error)?.message}</p>}
        </CardContent>
      </Card>
      {notice && (
        <output className="break-all">
          {t('Import reference')}: <code>{notice}</code>
        </output>
      )}
      {sources.error && <p role="alert">{sources.error.message}</p>}
      {active && (
        <Card>
          <CardHeader>
            <CardTitle>{t('Imported observations')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <label>
                {t('Data source')}
                <select
                  className={field}
                  value={active}
                  onChange={(e) => {
                    setSelected(e.target.value)
                    status.reset()
                  }}
                >
                  {sources.data?.map((s) => (
                    <option key={s.source}>{s.source}</option>
                  ))}
                </select>
              </label>
              <label>
                {t('From')}
                <input
                  className={field}
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </label>
              <label>
                {t('To')}
                <input
                  className={field}
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </label>
              <label>
                {t('Forecast horizon')}
                <select className={field} value={horizon} onChange={(e) => setHorizon(Number(e.target.value))}>
                  {[7, 14, 30, 90].map((d) => (
                    <option value={d} key={d}>
                      {d} {t('days')}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            {invalidRange && <p role="alert">{t('The end date precedes the start date.')}</p>}
            {history.error && <p role="alert">{history.error.message}</p>}
            {history.isFetching && <output>{t('Loading')}</output>}
            {history.data && !invalidRange && (
              <>
                <p>
                  {t('Reporting timezone')}: {history.data.timezone} · {t('Rows')}: {history.data.rows.length}
                </p>
                <div className="max-h-72 overflow-auto">
                  <table className="w-full text-sm">
                    <thead className="sticky top-0 bg-card">
                      <tr>
                        {cols.map((c) => (
                          <th key={c} className="p-2 text-left">
                            {t(c)}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {history.data.rows.map((row) => (
                        <tr className="border-t" key={row.date}>
                          {cols.map((c) => (
                            <td key={c} className="p-2">
                              {row[c]}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {history.data.forecast ? (
                  <details>
                    <summary className="cursor-pointer">{t('DAU forecast')}</summary>
                    <ul className="max-h-48 overflow-auto">
                      {history.data.forecast.actualVsForecast
                        .filter((p) => p.actual === undefined && typeof p.forecast === 'number')
                        .map((p) => (
                          <li key={p.date}>
                            {p.date} · {p.forecast}
                          </li>
                        ))}
                    </ul>
                  </details>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    {t('A daily forecast requires 14 consecutive observations.')}
                  </p>
                )}
                {history.data.recommendations.length === 0 && <p>{t('No triggered rules in this period.')}</p>}
                {history.data.recommendations.map((rec) => (
                  <RecommendationCard
                    key={rec.id}
                    recommendation={rec}
                    disabled={status.isPending}
                    onStatusChange={(id, value) => status.mutate({ id, value })}
                  />
                ))}
                {status.error && <p role="alert">{status.error.message}</p>}
              </>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
