import { resolveGraphqlRequest } from '@/shared/api/client'
import { graphqlDocuments } from '@/shared/api/graphql-documents'
import {
  cohortRows,
  eventsAnalytics,
  experiments,
  featureUsageAnalytics,
  forecasts,
  funnelAnalytics,
  integrations,
  mockUsers,
  overviewDashboard,
  recommendations,
  reports,
  retentionAnalytics,
  revenueAnalytics,
  segments,
  settingsPayload,
} from '@/shared/mocks/product-analytics'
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

let recommendationState: Recommendation[] = recommendations
let integrationState: Integration[] = integrations

function createMockToken(user: User) {
  return `mock.jwt.${window.btoa(JSON.stringify({ sub: user.id, role: user.role, iat: Date.now() }))}`
}

function resolveAuthUser(email: string) {
  return mockUsers.find((user) => user.email.toLowerCase() === email.toLowerCase()) ?? mockUsers[1]
}

export const authApi = {
  login: (payload: LoginRequest) =>
    resolveGraphqlRequest<{ login: AuthResponse }, AuthResponse, { input: LoginRequest }>(
      graphqlDocuments.login,
      { input: payload },
      (data) => data.login,
      () => {
        const user = resolveAuthUser(payload.email)

        return {
          token: createMockToken(user),
          user,
        }
      },
      260,
    ),
  register: (payload: RegisterRequest) =>
    resolveGraphqlRequest<{ register: AuthResponse }, AuthResponse, { input: RegisterRequest }>(
      graphqlDocuments.register,
      { input: payload },
      (data) => data.register,
      () => {
        const user: User = {
          id: `usr-${Date.now()}`,
          name: payload.name,
          email: payload.email,
          role: payload.role,
          createdAt: new Date().toISOString(),
          avatarInitials: payload.name
            .split(' ')
            .map((part) => part[0])
            .join('')
            .slice(0, 2)
            .toUpperCase(),
        }

        return {
          token: createMockToken(user),
          user,
        }
      },
      260,
    ),
  forgotPassword: (payload: ForgotPasswordRequest) =>
    resolveGraphqlRequest<{ forgotPassword: { message: string } }, { message: string }, { input: ForgotPasswordRequest }>(
      graphqlDocuments.forgotPassword,
      { input: payload },
      (data) => data.forgotPassword,
      () => ({ message: `Password recovery instructions were sent to ${payload.email}` }),
      260,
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
      () => {
        const stored = localStorage.getItem('user_data')
        return stored ? (JSON.parse(stored) as User) : null
      },
      120,
    ),
}

export const analyticsApi = {
  getOverview: () =>
    resolveGraphqlRequest<{ overview: OverviewDashboard }, OverviewDashboard>(
      graphqlDocuments.overview,
      {},
      (data) => data.overview,
      () => overviewDashboard,
    ),
}

export const eventsApi = {
  getEvents: () =>
    resolveGraphqlRequest<{ eventsAnalytics: EventsAnalytics }, EventsAnalytics>(
      graphqlDocuments.events,
      {},
      (data) => data.eventsAnalytics,
      () => eventsAnalytics,
    ),
}

export const funnelsApi = {
  getFunnel: () =>
    resolveGraphqlRequest<{ funnelAnalytics: FunnelAnalytics }, FunnelAnalytics>(
      graphqlDocuments.funnel,
      {},
      (data) => data.funnelAnalytics,
      () => funnelAnalytics,
    ),
}

export const retentionApi = {
  getRetention: () =>
    resolveGraphqlRequest<{ retentionAnalytics: RetentionAnalytics }, RetentionAnalytics>(
      graphqlDocuments.retention,
      {},
      (data) => data.retentionAnalytics,
      () => retentionAnalytics,
    ),
}

export const cohortsApi = {
  getCohorts: () =>
    resolveGraphqlRequest<{ cohorts: CohortRow[] }, CohortRow[]>(
      graphqlDocuments.cohorts,
      {},
      (data) => data.cohorts,
      () => cohortRows,
    ),
}

export const segmentsApi = {
  getSegments: () =>
    resolveGraphqlRequest<{ segments: SegmentMetric[] }, SegmentMetric[]>(
      graphqlDocuments.segments,
      {},
      (data) => data.segments,
      () => segments,
    ),
}

export const featuresApi = {
  getFeatureUsage: () =>
    resolveGraphqlRequest<{ featureUsage: FeatureUsageAnalytics }, FeatureUsageAnalytics>(
      graphqlDocuments.featureUsage,
      {},
      (data) => data.featureUsage,
      () => featureUsageAnalytics,
    ),
}

export const experimentsApi = {
  getExperiments: () =>
    resolveGraphqlRequest<{ experiments: ExperimentMetric[] }, ExperimentMetric[]>(
      graphqlDocuments.experiments,
      {},
      (data) => data.experiments,
      () => experiments,
    ),
}

export const revenueApi = {
  getRevenue: () =>
    resolveGraphqlRequest<{ revenueAnalytics: RevenueAnalytics }, RevenueAnalytics>(
      graphqlDocuments.revenue,
      {},
      (data) => data.revenueAnalytics,
      () => revenueAnalytics,
    ),
}

export const forecastsApi = {
  getForecasts: () =>
    resolveGraphqlRequest<{ forecasts: ForecastMetric[] }, ForecastMetric[]>(
      graphqlDocuments.forecasts,
      {},
      (data) => data.forecasts,
      () => forecasts,
    ),
}

export const recommendationsApi = {
  getRecommendations: () =>
    resolveGraphqlRequest<{ recommendations: Recommendation[] }, Recommendation[]>(
      graphqlDocuments.recommendations,
      {},
      (data) => data.recommendations,
      () => recommendationState,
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
      () => {
        recommendationState = recommendationState.map((recommendation) =>
          recommendation.id === id ? { ...recommendation, status } : recommendation,
        )

        const updated = recommendationState.find((recommendation) => recommendation.id === id)

        if (!updated) {
          throw new Error('Recommendation not found')
        }

        return updated
      },
      220,
    ),
}

export const reportsApi = {
  getReports: () =>
    resolveGraphqlRequest<{ reports: Report[] }, Report[]>(
      graphqlDocuments.reports,
      {},
      (data) => data.reports,
      () => reports,
    ),
  exportReport: (id: string, format: 'PDF' | 'CSV' | 'XLSX') =>
    resolveGraphqlRequest<{ exportReport: { message: string } }, { message: string }, { id: string; format: 'PDF' | 'CSV' | 'XLSX' }>(
      graphqlDocuments.exportReport,
      { id, format },
      (data) => data.exportReport,
      () => ({ message: `${format} export prepared for report ${id}` }),
      240,
    ),
}

export const integrationsApi = {
  getIntegrations: () =>
    resolveGraphqlRequest<{ integrations: Integration[] }, Integration[]>(
      graphqlDocuments.integrations,
      {},
      (data) => data.integrations,
      () => integrationState,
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
      () => {
        integrationState = integrationState.map((integration) => {
          if (integration.id !== id) {
            return integration
          }

          if (action === 'Connect') {
            return { ...integration, status: 'Connected', lastSync: 'Just now' }
          }

          if (action === 'Disconnect') {
            return { ...integration, status: 'Disconnected', lastSync: 'Never' }
          }

          return { ...integration, status: 'Connected', lastSync: 'Just now' }
        })

        const updated = integrationState.find((integration) => integration.id === id)

        if (!updated) {
          throw new Error('Integration not found')
        }

        return updated
      },
      280,
    ),
}

export const settingsApi = {
  getSettings: () =>
    resolveGraphqlRequest<{ settings: SettingsPayload }, SettingsPayload>(
      graphqlDocuments.settings,
      {},
      (data) => data.settings,
      () => settingsPayload,
    ),
}
