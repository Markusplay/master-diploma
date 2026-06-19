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
import { useWorkspaceStore } from '@/features/workspace/model/workspace-store'
import type { RecommendationStatus } from '@/shared/types/product-analytics'

export const queryKeys = {
  overview: (dateRange: string) => ['analytics', 'overview', dateRange] as const,
  events: (dateRange: string) => ['events', dateRange] as const,
  funnels: (dateRange: string) => ['funnels', dateRange] as const,
  retention: (dateRange: string) => ['retention', dateRange] as const,
  cohorts: (dateRange: string) => ['cohorts', dateRange] as const,
  segments: (dateRange: string) => ['segments', dateRange] as const,
  featureUsage: (dateRange: string) => ['features', 'usage', dateRange] as const,
  experiments: (dateRange: string) => ['experiments', dateRange] as const,
  revenue: (dateRange: string) => ['revenue', dateRange] as const,
  forecasts: (dateRange: string) => ['forecasts', dateRange] as const,
  recommendations: ['recommendations'] as const,
  reports: ['reports'] as const,
  integrations: ['integrations'] as const,
  settings: ['settings'] as const,
}

export function useOverviewQuery() {
  const dateRange = useWorkspaceStore((state) => state.dateRange)

  return useQuery({ queryKey: queryKeys.overview(dateRange), queryFn: () => analyticsApi.getOverview(dateRange) })
}

export function useEventsQuery() {
  const dateRange = useWorkspaceStore((state) => state.dateRange)

  return useQuery({ queryKey: queryKeys.events(dateRange), queryFn: () => eventsApi.getEvents(dateRange) })
}

export function useFunnelQuery() {
  const dateRange = useWorkspaceStore((state) => state.dateRange)

  return useQuery({ queryKey: queryKeys.funnels(dateRange), queryFn: () => funnelsApi.getFunnel(dateRange) })
}

export function useRetentionQuery() {
  const dateRange = useWorkspaceStore((state) => state.dateRange)

  return useQuery({ queryKey: queryKeys.retention(dateRange), queryFn: () => retentionApi.getRetention(dateRange) })
}

export function useCohortsQuery() {
  const dateRange = useWorkspaceStore((state) => state.dateRange)

  return useQuery({ queryKey: queryKeys.cohorts(dateRange), queryFn: () => cohortsApi.getCohorts(dateRange) })
}

export function useSegmentsQuery() {
  const dateRange = useWorkspaceStore((state) => state.dateRange)

  return useQuery({ queryKey: queryKeys.segments(dateRange), queryFn: () => segmentsApi.getSegments(dateRange) })
}

export function useFeatureUsageQuery() {
  const dateRange = useWorkspaceStore((state) => state.dateRange)

  return useQuery({ queryKey: queryKeys.featureUsage(dateRange), queryFn: () => featuresApi.getFeatureUsage(dateRange) })
}

export function useExperimentsQuery() {
  const dateRange = useWorkspaceStore((state) => state.dateRange)

  return useQuery({ queryKey: queryKeys.experiments(dateRange), queryFn: () => experimentsApi.getExperiments(dateRange) })
}

export function useRevenueQuery() {
  const dateRange = useWorkspaceStore((state) => state.dateRange)

  return useQuery({ queryKey: queryKeys.revenue(dateRange), queryFn: () => revenueApi.getRevenue(dateRange) })
}

export function useForecastsQuery() {
  const dateRange = useWorkspaceStore((state) => state.dateRange)

  return useQuery({ queryKey: queryKeys.forecasts(dateRange), queryFn: () => forecastsApi.getForecasts(dateRange) })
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
