import { API_BASE_URL, resolveGraphqlRequest } from '@/shared/api/client'
import { graphqlDocuments } from '@/shared/api/graphql-documents'
import type {
  AuthResponse,
  CohortRow,
  EventsAnalytics,
  ExperimentMetric,
  FeatureUsageAnalytics,
  ForecastMetric,
  ForgotPasswordRequest,
  FunnelAnalytics,
  LoginRequest,
  OverviewDashboard,
  Recommendation,
  RecommendationStatus,
  RegisterRequest,
  Report,
  RetentionAnalytics,
  RevenueAnalytics,
  SegmentMetric,
  SettingsPayload,
  User,
  DateRange,
  ForecastHorizonDays,
  AppliedSeedVariant,
  SeedVariantSummary,
} from '@/shared/types/product-analytics'
import type { LocaleCode } from '@/shared/i18n/config'

type DateRangeVariables = {
  dateRange: DateRange
}

type ForecastVariables = DateRangeVariables & {
  horizonDays: ForecastHorizonDays
}

type ReportExportFormat = 'PDF' | 'CSV' | 'XLSX'

function authHeaders() {
  const token = localStorage.getItem('auth_token')

  return token ? { Authorization: `Bearer ${token}` } : undefined
}

function fileNameFromDisposition(disposition: string | null) {
  const match = /filename="?(?<fileName>[^";]+)"?/i.exec(disposition ?? '')

  return match?.groups?.fileName
}

function saveBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')

  anchor.href = url
  anchor.download = fileName
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(url)
}

export const authApi = {
  login: (payload: LoginRequest) =>
    resolveGraphqlRequest<{ login: AuthResponse }, AuthResponse, { input: LoginRequest }>(
      graphqlDocuments.login,
      { input: payload },
      (data) => data.login,
    ),
  register: (payload: RegisterRequest) =>
    resolveGraphqlRequest<{ register: AuthResponse }, AuthResponse, { input: RegisterRequest }>(
      graphqlDocuments.register,
      { input: payload },
      (data) => data.register,
    ),
  forgotPassword: (payload: ForgotPasswordRequest) =>
    resolveGraphqlRequest<{ forgotPassword: { message: string } }, { message: string }, { input: ForgotPasswordRequest }>(
      graphqlDocuments.forgotPassword,
      { input: payload },
      (data) => data.forgotPassword,
    ),
  logout: () => {
    localStorage.removeItem('auth_token')
    localStorage.removeItem('user_data')
  },
  currentUser: () =>
    resolveGraphqlRequest<{ currentUser: User | null }, User | null>(
      graphqlDocuments.currentUser,
      {},
      (data) => data.currentUser,
    ),
}

export const analyticsApi = {
  getOverview: (dateRange: DateRange) =>
    resolveGraphqlRequest<{ overview: OverviewDashboard }, OverviewDashboard, DateRangeVariables>(
      graphqlDocuments.overview,
      { dateRange },
      (data) => data.overview,
    ),
}

export const eventsApi = {
  getEvents: (dateRange: DateRange) =>
    resolveGraphqlRequest<{ eventsAnalytics: EventsAnalytics }, EventsAnalytics, DateRangeVariables>(
      graphqlDocuments.events,
      { dateRange },
      (data) => data.eventsAnalytics,
    ),
}

export const funnelsApi = {
  getFunnel: (dateRange: DateRange) =>
    resolveGraphqlRequest<{ funnelAnalytics: FunnelAnalytics }, FunnelAnalytics, DateRangeVariables>(
      graphqlDocuments.funnel,
      { dateRange },
      (data) => data.funnelAnalytics,
    ),
}

export const retentionApi = {
  getRetention: (dateRange: DateRange) =>
    resolveGraphqlRequest<{ retentionAnalytics: RetentionAnalytics }, RetentionAnalytics, DateRangeVariables>(
      graphqlDocuments.retention,
      { dateRange },
      (data) => data.retentionAnalytics,
    ),
}

export const cohortsApi = {
  getCohorts: (dateRange: DateRange) =>
    resolveGraphqlRequest<{ cohorts: CohortRow[] }, CohortRow[], DateRangeVariables>(
      graphqlDocuments.cohorts,
      { dateRange },
      (data) => data.cohorts,
    ),
}

export const segmentsApi = {
  getSegments: (dateRange: DateRange) =>
    resolveGraphqlRequest<{ segments: SegmentMetric[] }, SegmentMetric[], DateRangeVariables>(
      graphqlDocuments.segments,
      { dateRange },
      (data) => data.segments,
    ),
}

export const featuresApi = {
  getFeatureUsage: (dateRange: DateRange) =>
    resolveGraphqlRequest<{ featureUsage: FeatureUsageAnalytics }, FeatureUsageAnalytics, DateRangeVariables>(
      graphqlDocuments.featureUsage,
      { dateRange },
      (data) => data.featureUsage,
    ),
}

export const experimentsApi = {
  getExperiments: (dateRange: DateRange) =>
    resolveGraphqlRequest<{ experiments: ExperimentMetric[] }, ExperimentMetric[], DateRangeVariables>(
      graphqlDocuments.experiments,
      { dateRange },
      (data) => data.experiments,
    ),
}

export const revenueApi = {
  getRevenue: (dateRange: DateRange) =>
    resolveGraphqlRequest<{ revenueAnalytics: RevenueAnalytics }, RevenueAnalytics, DateRangeVariables>(
      graphqlDocuments.revenue,
      { dateRange },
      (data) => data.revenueAnalytics,
    ),
}

export const forecastsApi = {
  getForecasts: (dateRange: DateRange, horizonDays: ForecastHorizonDays) =>
    resolveGraphqlRequest<{ forecasts: ForecastMetric[] }, ForecastMetric[], ForecastVariables>(
      graphqlDocuments.forecasts,
      { dateRange, horizonDays },
      (data) => data.forecasts,
    ),
}

export const recommendationsApi = {
  getRecommendations: () =>
    resolveGraphqlRequest<{ recommendations: Recommendation[] }, Recommendation[]>(
      graphqlDocuments.recommendations,
      {},
      (data) => data.recommendations,
    ),
  updateStatus: (id: string, status: RecommendationStatus) =>
    resolveGraphqlRequest<
      { updateRecommendationStatus: Recommendation },
      Recommendation,
      { id: string; status: RecommendationStatus }
    >(
      graphqlDocuments.updateRecommendationStatus,
      { id, status },
      (data) => data.updateRecommendationStatus,
    ),
}

export const reportsApi = {
  getReports: () =>
    resolveGraphqlRequest<{ reports: Report[] }, Report[]>(
      graphqlDocuments.reports,
      {},
      (data) => data.reports,
    ),
  exportReport: async (id: string, format: ReportExportFormat, dateRange: DateRange, locale: LocaleCode) => {
    const params = new URLSearchParams({
      format: format.toLowerCase(),
      startDate: dateRange.startDate,
      endDate: dateRange.endDate,
      locale,
    })
    const response = await fetch(`${API_BASE_URL}/reports/${encodeURIComponent(id)}/export?${params.toString()}`, {
      headers: authHeaders(),
    })

    if (!response.ok) {
      throw new Error(`Report export failed with status ${response.status}`)
    }

    const blob = await response.blob()
    const fallbackFileName = `${id}.${format.toLowerCase()}`
    const fileName = fileNameFromDisposition(response.headers.get('Content-Disposition')) ?? fallbackFileName

    saveBlob(blob, fileName)

    return { fileName }
  },
}

export const settingsApi = {
  getSettings: () =>
    resolveGraphqlRequest<{ settings: SettingsPayload }, SettingsPayload>(
      graphqlDocuments.settings,
      {},
      (data) => data.settings,
    ),
}

export const seedVariantsApi = {
  getVariants: async () => {
    const response = await fetch(`${API_BASE_URL}/admin/seed-variants`, {
      headers: authHeaders(),
    })

    if (!response.ok) {
      throw new Error(`Seed variants request failed with status ${response.status}`)
    }

    return (await response.json()) as SeedVariantSummary[]
  },
  applyVariant: async (id: string) => {
    const response = await fetch(`${API_BASE_URL}/admin/seed-variants/${encodeURIComponent(id)}/apply`, {
      headers: authHeaders(),
      method: 'POST',
    })

    if (!response.ok) {
      throw new Error(`Seed variant apply failed with status ${response.status}`)
    }

    return (await response.json()) as AppliedSeedVariant
  },
}
