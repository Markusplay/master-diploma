import { resolveGraphqlRequest } from '@/shared/api/client'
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
  Integration,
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
  DateRangeOption,
} from '@/shared/types/product-analytics'

type DateRangeVariables = {
  dateRange: DateRangeOption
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
  getOverview: (dateRange: DateRangeOption) =>
    resolveGraphqlRequest<{ overview: OverviewDashboard }, OverviewDashboard, DateRangeVariables>(
      graphqlDocuments.overview,
      { dateRange },
      (data) => data.overview,
    ),
}

export const eventsApi = {
  getEvents: (dateRange: DateRangeOption) =>
    resolveGraphqlRequest<{ eventsAnalytics: EventsAnalytics }, EventsAnalytics, DateRangeVariables>(
      graphqlDocuments.events,
      { dateRange },
      (data) => data.eventsAnalytics,
    ),
}

export const funnelsApi = {
  getFunnel: (dateRange: DateRangeOption) =>
    resolveGraphqlRequest<{ funnelAnalytics: FunnelAnalytics }, FunnelAnalytics, DateRangeVariables>(
      graphqlDocuments.funnel,
      { dateRange },
      (data) => data.funnelAnalytics,
    ),
}

export const retentionApi = {
  getRetention: (dateRange: DateRangeOption) =>
    resolveGraphqlRequest<{ retentionAnalytics: RetentionAnalytics }, RetentionAnalytics, DateRangeVariables>(
      graphqlDocuments.retention,
      { dateRange },
      (data) => data.retentionAnalytics,
    ),
}

export const cohortsApi = {
  getCohorts: (dateRange: DateRangeOption) =>
    resolveGraphqlRequest<{ cohorts: CohortRow[] }, CohortRow[], DateRangeVariables>(
      graphqlDocuments.cohorts,
      { dateRange },
      (data) => data.cohorts,
    ),
}

export const segmentsApi = {
  getSegments: (dateRange: DateRangeOption) =>
    resolveGraphqlRequest<{ segments: SegmentMetric[] }, SegmentMetric[], DateRangeVariables>(
      graphqlDocuments.segments,
      { dateRange },
      (data) => data.segments,
    ),
}

export const featuresApi = {
  getFeatureUsage: (dateRange: DateRangeOption) =>
    resolveGraphqlRequest<{ featureUsage: FeatureUsageAnalytics }, FeatureUsageAnalytics, DateRangeVariables>(
      graphqlDocuments.featureUsage,
      { dateRange },
      (data) => data.featureUsage,
    ),
}

export const experimentsApi = {
  getExperiments: (dateRange: DateRangeOption) =>
    resolveGraphqlRequest<{ experiments: ExperimentMetric[] }, ExperimentMetric[], DateRangeVariables>(
      graphqlDocuments.experiments,
      { dateRange },
      (data) => data.experiments,
    ),
}

export const revenueApi = {
  getRevenue: (dateRange: DateRangeOption) =>
    resolveGraphqlRequest<{ revenueAnalytics: RevenueAnalytics }, RevenueAnalytics, DateRangeVariables>(
      graphqlDocuments.revenue,
      { dateRange },
      (data) => data.revenueAnalytics,
    ),
}

export const forecastsApi = {
  getForecasts: (dateRange: DateRangeOption) =>
    resolveGraphqlRequest<{ forecasts: ForecastMetric[] }, ForecastMetric[], DateRangeVariables>(
      graphqlDocuments.forecasts,
      { dateRange },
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
  exportReport: (id: string, format: 'PDF' | 'CSV' | 'XLSX') =>
    resolveGraphqlRequest<{ exportReport: { message: string } }, { message: string }, { id: string; format: 'PDF' | 'CSV' | 'XLSX' }>(
      graphqlDocuments.exportReport,
      { id, format },
      (data) => data.exportReport,
    ),
}

export const integrationsApi = {
  getIntegrations: () =>
    resolveGraphqlRequest<{ integrations: Integration[] }, Integration[]>(
      graphqlDocuments.integrations,
      {},
      (data) => data.integrations,
    ),
  updateIntegration: (id: string, action: 'Connect' | 'Disconnect' | 'Sync') =>
    resolveGraphqlRequest<
      { updateIntegration: Integration },
      Integration,
      { id: string; action: 'Connect' | 'Disconnect' | 'Sync' }
    >(
      graphqlDocuments.updateIntegration,
      { id, action },
      (data) => data.updateIntegration,
    ),
}

export const settingsApi = {
  getSettings: () =>
    resolveGraphqlRequest<{ settings: SettingsPayload }, SettingsPayload>(
      graphqlDocuments.settings,
      {},
      (data) => data.settings,
    ),
}
