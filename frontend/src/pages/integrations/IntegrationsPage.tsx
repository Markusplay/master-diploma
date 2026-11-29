import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useAuthStore } from '@/features/auth/model/auth-store'
import { useWorkspaceStore } from '@/features/workspace/model/workspace-store'
import { authorizeGoogle, googleClientId, loadGoogleIdentity } from '@/shared/api/google-identity'
import { ga4PropertyIdPattern, googleRequest, type GoogleAudience, type GoogleProperty, type GoogleReport } from '@/shared/api/google-integrations'
import { useI18n } from '@/shared/i18n/use-i18n'
import { chartColors } from '@/shared/lib/format'
import { Button } from '@/shared/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card'
import { PageHeader } from '@/widgets/layout/PageHeader'

const field = 'mt-1 block w-full rounded-md border bg-background px-3 py-2'
const dayMs = 86400000

interface IntegrationSearch {
  propertyId?: string
  from?: string
  to?: string
}

export function IntegrationsPage({ search }: { search: IntegrationSearch }) {
  const { t, locale } = useI18n()
  const userId = useAuthStore((state) => state.user?.id)
  const range = useWorkspaceStore((state) => state.dateRange)
  const setDateRange = useWorkspaceStore((state) => state.setDateRange)
  const [property, setProperty] = useState<string | null>(search.propertyId ?? null)
  const identity = useQuery({
    queryKey: ['google-identity-client'],
    queryFn: async () => { await loadGoogleIdentity(); return true },
    enabled: Boolean(googleClientId),
    staleTime: Number.POSITIVE_INFINITY,
    retry: false,
  })
  const properties = useQuery({
    queryKey: ['ga4-properties', userId],
    queryFn: ({ signal }) => googleRequest<GoogleProperty[]>('ga4/properties', undefined, signal),
  })
  useEffect(() => {
    if (search.from && search.to) setDateRange({ startDate: search.from, endDate: search.to })
  }, [search.from, search.to, setDateRange])

  const propertyId = property ?? properties.data?.[0]?.propertyId ?? ''
  const known = properties.data?.some((entry) => entry.propertyId === propertyId) ?? false
  const { startDate: from, endDate: to } = range
  const days = (Date.parse(to) - Date.parse(from)) / dayMs + 1
  const validRange = days >= 1 && days <= 366
  return (
    <div className="space-y-5">
      <PageHeader title="Integrations" description="Sync daily audience data and share a report for the selected period." />
      <Card>
        <CardHeader><CardTitle>Google Analytics 4</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <label>{t('GA4 property ID')}
              <input className={field} type="text" inputMode="numeric" autoComplete="off" maxLength={20}
                value={propertyId} onChange={(event) => setProperty(event.target.value.trim())} />
            </label>
            {Boolean(properties.data?.length) && (
              <label>{t('Saved properties')}
                <select className={field} value={known ? propertyId : ''} onChange={(event) => setProperty(event.target.value)}>
                  <option value="">{t('New property')}</option>
                  {properties.data?.map((entry) => <option key={entry.propertyId} value={entry.propertyId}>{entry.propertyId}</option>)}
                </select>
              </label>
            )}
          </div>
          <p className="text-sm text-muted-foreground">{t('Reporting period')}: {from} – {to}</p>
          {!validRange && <p role="alert">{t('Select a period of up to 366 days.')}</p>}
          {propertyId && !ga4PropertyIdPattern.test(propertyId) && <p role="alert">{t('Enter the numeric GA4 property ID.')}</p>}
          {!googleClientId && <output>{t('Google authorization is not configured. Set VITE_GOOGLE_CLIENT_ID for this deployment.')}</output>}
          {identity.error && <div role="alert">{t(identity.error.message)} <Button variant="link" onClick={() => identity.refetch()}>Retry</Button></div>}
          {properties.error && <div role="alert">{t(properties.error.message)} <Button variant="link" onClick={() => properties.refetch()}>Retry</Button></div>}
        </CardContent>
      </Card>
      {validRange && ga4PropertyIdPattern.test(propertyId) && (
        <PropertyWorkspace key={JSON.stringify([userId, propertyId, from, to, locale])}
          propertyId={propertyId} from={from} to={to} userId={userId} known={known} canAuthorize={Boolean(identity.data)} />
      )}
    </div>
  )
}

interface WorkspaceProps {
  propertyId: string
  from: string
  to: string
  userId?: string
  known: boolean
  canAuthorize: boolean
}

function PropertyWorkspace({ propertyId, from, to, userId, known, canAuthorize }: WorkspaceProps) {
  const { locale, intlLocale, t } = useI18n()
  const client = useQueryClient()
  const [busy, setBusy] = useState<'sync' | 'preview' | 'send' | null>(null)
  const [error, setError] = useState('')
  const [report, setReport] = useState<GoogleReport | null>(null)
  const [recipient, setRecipient] = useState('')
  const [sentTo, setSentTo] = useState('')
  const activeRequest = useRef<AbortController | null>(null)
  useEffect(() => () => activeRequest.current?.abort(), [])
  const range = { propertyId, from, to }
  const key = ['ga4-audience', userId, propertyId, from, to]
  const audience = useQuery({
    queryKey: key,
    queryFn: ({ signal }) => googleRequest<GoogleAudience>(`ga4?${new URLSearchParams(range)}`, undefined, signal),
    enabled: known,
  })

  async function act(action: 'sync' | 'preview' | 'send') {
    if (activeRequest.current || (action === 'send' && !report)) return
    const controller = new AbortController()
    activeRequest.current = controller
    const { signal } = controller
    setBusy(action)
    setError('')
    setSentTo('')
    try {
      if (action === 'sync') {
        setReport(null)
        const accessToken = await authorizeGoogle('analytics.readonly')
        signal.throwIfAborted()
        const saved = await googleRequest<GoogleAudience>('ga4/sync', { ...range, accessToken }, signal)
        const propertyKey = ['ga4-audience', userId, propertyId]
        await client.cancelQueries({ queryKey: propertyKey })
        await client.invalidateQueries({ queryKey: propertyKey, refetchType: 'none' })
        client.setQueryData(key, saved)
        await client.invalidateQueries({ queryKey: ['ga4-properties', userId] })
      } else if (action === 'preview') {
        setReport(null)
        setReport(await googleRequest<GoogleReport>('gmail/preview', { ...range, locale }, signal))
      } else if (report) {
        const accessToken = await authorizeGoogle('gmail.send')
        signal.throwIfAborted()
        await googleRequest<{ id: string }>('gmail/send', { ...range, locale, recipient, ...report, accessToken }, signal)
        setSentTo(recipient)
        setReport(null)
      }
    } catch (cause) {
      if (!signal.aborted) setError(cause instanceof Error ? cause.message : 'The request failed.')
    } finally {
      activeRequest.current = null
      if (!signal.aborted) setBusy(null)
    }
  }

  const rows = audience.data?.rows ?? []
  const values = new Map(rows.map(({ date, dau }) => [date, dau]))
  const start = Date.parse(from)
  const days = (Date.parse(to) - start) / dayMs + 1
  const chart = Array.from({ length: days }, (_, index) => {
    const date = new Date(start + index * dayMs).toISOString().slice(0, 10)
    return { date, dau: values.get(date) ?? null }
  })
  function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void act('send')
  }
  return (
    <>
      <Card>
        <CardHeader><CardTitle>Daily active users</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <Button disabled={!canAuthorize || Boolean(busy)} onClick={() => void act('sync')}>
            {busy === 'sync' ? 'Synchronizing…' : 'Sync from GA4'}
          </Button>
          {audience.error && <p role="alert">{t(audience.error.message)}</p>}
          {audience.isFetching && <output>{t('Loading')}</output>}
          {audience.data?.syncedAt && (
            <p className="text-sm text-muted-foreground">
              {t('Property timezone')}: {audience.data.timezone} · {t('Last sync')}: {new Date(audience.data.syncedAt).toLocaleString(intlLocale, { timeZone: audience.data.timezone })}
            </p>
          )}
          {audience.data && !rows.length && <p>{t('No saved observations in this period.')}</p>}
          {rows.length > 0 && (
            <>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chart} accessibilityLayer>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="date" minTickGap={36} />
                    <YAxis allowDecimals={false} width={50} />
                    <Tooltip />
                    <Line dataKey="dau" name={t('Daily active users')} stroke={chartColors.blue} strokeWidth={2}
                      dot={{ r: 2 }} isAnimationActive={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <details>
                <summary className="cursor-pointer">{t('Daily observations')} ({rows.length}/{days})</summary>
                <div className="mt-2 max-h-56 overflow-auto"><table className="w-full text-left text-sm">
                  <thead><tr><th>{t('date')}</th><th>{t('Daily active users')}</th></tr></thead>
                  <tbody>{chart.map((row) => (
                    <tr className="border-t" key={row.date}><td>{row.date}</td><td>{row.dau ?? t('No data')}</td></tr>
                  ))}</tbody>
                </table></div>
              </details>
            </>
          )}
        </CardContent>
      </Card>
      {Boolean(rows.length) && (
        <Card>
          <CardHeader><CardTitle>Gmail</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <Button variant="outline" disabled={Boolean(busy)} onClick={() => void act('preview')}>
              {busy === 'preview' ? 'Preparing preview…' : 'Preview email report'}
            </Button>
            {report && (
              <form onSubmit={send} className="space-y-4">
                <div className="space-y-2 rounded-md border p-4">
                  <p className="font-semibold">{report.subject}</p>
                  <p className="whitespace-pre-wrap break-words text-sm">{report.body}</p>
                </div>
                <label className="block">{t('Recipient email')}
                  <input className={field} required type="email" value={recipient} disabled={Boolean(busy)}
                    onChange={(event) => setRecipient(event.target.value)} />
                </label>
                <Button type="submit" disabled={!canAuthorize || Boolean(busy)}>
                  {busy === 'send' ? 'Sending…' : 'Send via Gmail'}
                </Button>
              </form>
            )}
            {sentTo && <output>{t('Report sent to {recipient}.', { recipient: sentTo })}</output>}
          </CardContent>
        </Card>
      )}
      {error && <p className="rounded-md border p-3" role="alert">{t(error)}</p>}
    </>
  )
}
