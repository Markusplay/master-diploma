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
} from '@/shared/types/product-analytics'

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
  getOverview: () =>
    resolveGraphqlRequest<{ overview: OverviewDashboard }, OverviewDashboard>(
      graphqlDocuments.overview,
      {},
      (data) => data.overview,
    ),
}

export const eventsApi = {
  getEvents: () =>
    resolveGraphqlRequest<{ eventsAnalytics: EventsAnalytics }, EventsAnalytics>(
      graphqlDocuments.events,
      {},
      (data) => data.eventsAnalytics,
    ),
}

export const funnelsApi = {
  getFunnel: () =>
    resolveGraphqlRequest<{ funnelAnalytics: FunnelAnalytics }, FunnelAnalytics>(
      graphqlDocuments.funnel,
      {},
      (data) => data.funnelAnalytics,
    ),
}

export const retentionApi = {
  getRetention: () =>
    resolveGraphqlRequest<{ retentionAnalytics: RetentionAnalytics }, RetentionAnalytics>(
      graphqlDocuments.retention,
      {},
      (data) => data.retentionAnalytics,
    ),
}

export const cohortsApi = {
  getCohorts: () =>
    resolveGraphqlRequest<{ cohorts: CohortRow[] }, CohortRow[]>(
      graphqlDocuments.cohorts,
      {},
      (data) => data.cohorts,
    ),
}

export const segmentsApi = {
  getSegments: () =>
    resolveGraphqlRequest<{ segments: SegmentMetric[] }, SegmentMetric[]>(
      graphqlDocuments.segments,
      {},
      (data) => data.segments,
    ),
}

export const featuresApi = {
  getFeatureUsage: () =>
    resolveGraphqlRequest<{ featureUsage: FeatureUsageAnalytics }, FeatureUsageAnalytics>(
      graphqlDocuments.featureUsage,
      {},
      (data) => data.featureUsage,
    ),
}

export const experimentsApi = {
  getExperiments: () =>
    resolveGraphqlRequest<{ experiments: ExperimentMetric[] }, ExperimentMetric[]>(
      graphqlDocuments.experiments,
      {},
      (data) => data.experiments,
    ),
}

export const revenueApi = {
  getRevenue: () =>
    resolveGraphqlRequest<{ revenueAnalytics: RevenueAnalytics }, RevenueAnalytics>(
      graphqlDocuments.revenue,
      {},
      (data) => data.revenueAnalytics,
    ),
}

export const forecastsApi = {
  getForecasts: () =>
    resolveGraphqlRequest<{ forecasts: ForecastMetric[] }, ForecastMetric[]>(
      graphqlDocuments.forecasts,
      {},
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
