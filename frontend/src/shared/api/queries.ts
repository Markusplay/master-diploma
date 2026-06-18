import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  analyticsApi,
  cohortsApi,
  eventsApi,
  experimentsApi,
  featuresApi,
  forecastsApi,
  funnelsApi,
  integrationsApi,
  recommendationsApi,
  reportsApi,
  retentionApi,
  revenueApi,
  segmentsApi,
  settingsApi,
} from '@/shared/api/product-analytics-api'
import type { RecommendationStatus } from '@/shared/types/product-analytics'

export const queryKeys = {
  overview: ['analytics', 'overview'] as const,
  events: ['events'] as const,
  funnels: ['funnels'] as const,
  retention: ['retention'] as const,
  cohorts: ['cohorts'] as const,
  segments: ['segments'] as const,
  featureUsage: ['features', 'usage'] as const,
  experiments: ['experiments'] as const,
  revenue: ['revenue'] as const,
  forecasts: ['forecasts'] as const,
  recommendations: ['recommendations'] as const,
  reports: ['reports'] as const,
  integrations: ['integrations'] as const,
  settings: ['settings'] as const,
}

export function useOverviewQuery() {
  return useQuery({ queryKey: queryKeys.overview, queryFn: analyticsApi.getOverview })
}

export function useEventsQuery() {
  return useQuery({ queryKey: queryKeys.events, queryFn: eventsApi.getEvents })
}

export function useFunnelQuery() {
  return useQuery({ queryKey: queryKeys.funnels, queryFn: funnelsApi.getFunnel })
}

export function useRetentionQuery() {
  return useQuery({ queryKey: queryKeys.retention, queryFn: retentionApi.getRetention })
}

export function useCohortsQuery() {
  return useQuery({ queryKey: queryKeys.cohorts, queryFn: cohortsApi.getCohorts })
}

export function useSegmentsQuery() {
  return useQuery({ queryKey: queryKeys.segments, queryFn: segmentsApi.getSegments })
}

export function useFeatureUsageQuery() {
  return useQuery({ queryKey: queryKeys.featureUsage, queryFn: featuresApi.getFeatureUsage })
}

export function useExperimentsQuery() {
  return useQuery({ queryKey: queryKeys.experiments, queryFn: experimentsApi.getExperiments })
}

export function useRevenueQuery() {
  return useQuery({ queryKey: queryKeys.revenue, queryFn: revenueApi.getRevenue })
}

export function useForecastsQuery() {
  return useQuery({ queryKey: queryKeys.forecasts, queryFn: forecastsApi.getForecasts })
}

export function useRecommendationsQuery() {
  return useQuery({ queryKey: queryKeys.recommendations, queryFn: recommendationsApi.getRecommendations })
}

export function useReportsQuery() {
  return useQuery({ queryKey: queryKeys.reports, queryFn: reportsApi.getReports })
}

export function useIntegrationsQuery() {
  return useQuery({ queryKey: queryKeys.integrations, queryFn: integrationsApi.getIntegrations })
}

export function useSettingsQuery() {
  return useQuery({ queryKey: queryKeys.settings, queryFn: settingsApi.getSettings })
}

export function useUpdateRecommendationMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: RecommendationStatus }) => recommendationsApi.updateStatus(id, status),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.recommendations }),
  })
}

export function useExportReportMutation() {
  return useMutation({
    mutationFn: ({ id, format }: { id: string; format: 'PDF' | 'CSV' | 'XLSX' }) => reportsApi.exportReport(id, format),
  })
}

export function useIntegrationMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, action }: { id: string; action: 'Connect' | 'Disconnect' | 'Sync' }) =>
      integrationsApi.updateIntegration(id, action),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.integrations }),
  })
}
