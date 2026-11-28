import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useI18n } from '@/shared/i18n/use-i18n'
import {
  analyticsApi,
  cohortsApi,
  eventsApi,
  experimentsApi,
  featuresApi,
  forecastsApi,
  funnelsApi,
  recommendationsApi,
  reportsApi,
  retentionApi,
  revenueApi,
  segmentsApi,
  seedVariantsApi,
  settingsApi,
} from '@/shared/api/product-analytics-api'
import { useWorkspaceStore } from '@/features/workspace/model/workspace-store'
import type { DateRange, ForecastHorizonDays, Recommendation, RecommendationStatus } from '@/shared/types/product-analytics'

function dateRangeKey(dateRange: DateRange) {
  return `${dateRange.startDate}:${dateRange.endDate}`
}

export const queryKeys = {
  overview: (dateRange: DateRange) => ['analytics', 'overview', dateRangeKey(dateRange)] as const,
  events: (dateRange: DateRange) => ['events', dateRangeKey(dateRange)] as const,
  funnels: (dateRange: DateRange) => ['funnels', dateRangeKey(dateRange)] as const,
  retention: (dateRange: DateRange) => ['retention', dateRangeKey(dateRange)] as const,
  cohorts: (dateRange: DateRange) => ['cohorts', dateRangeKey(dateRange)] as const,
  segments: (dateRange: DateRange) => ['segments', dateRangeKey(dateRange)] as const,
  featureUsage: (dateRange: DateRange) => ['features', 'usage', dateRangeKey(dateRange)] as const,
  experiments: (dateRange: DateRange) => ['experiments', dateRangeKey(dateRange)] as const,
  revenue: (dateRange: DateRange) => ['revenue', dateRangeKey(dateRange)] as const,
  forecasts: (dateRange: DateRange, horizonDays: ForecastHorizonDays) =>
    ['forecasts', dateRangeKey(dateRange), horizonDays] as const,
  recommendations: ['recommendations'] as const,
  reports: ['reports'] as const,
  settings: ['settings'] as const,
  seedVariants: ['admin', 'seed-variants'] as const,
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

export function useForecastsQuery(horizonDays: ForecastHorizonDays) {
  const dateRange = useWorkspaceStore((state) => state.dateRange)

  return useQuery({
    queryKey: queryKeys.forecasts(dateRange, horizonDays),
    queryFn: () => forecastsApi.getForecasts(dateRange, horizonDays),
  })
}

export function useRecommendationsQuery() {
  const { locale } = useI18n()
  return useQuery({ queryKey: [...queryKeys.recommendations, locale], queryFn: () => recommendationsApi.getRecommendations(locale) })
}

export function useReportsQuery() {
  return useQuery({ queryKey: queryKeys.reports, queryFn: reportsApi.getReports })
}

export function useSettingsQuery() {
  return useQuery({ queryKey: queryKeys.settings, queryFn: settingsApi.getSettings })
}

export function useSeedVariantsQuery() {
  return useQuery({ queryKey: queryKeys.seedVariants, queryFn: seedVariantsApi.getVariants })
}

export function useUpdateRecommendationMutation() {
  const queryClient = useQueryClient()
  const { locale } = useI18n()
  const localizedKey = [...queryKeys.recommendations, locale]

  return useMutation({
    mutationKey: ['recommendations', 'updateStatus'],
    mutationFn: ({ id, status }: { id: string; status: RecommendationStatus }) => recommendationsApi.updateStatus(id, status, locale),
    onMutate: async ({ id, status }) => {
      await queryClient.cancelQueries({ queryKey: localizedKey })

      const previousRecommendations = queryClient.getQueryData<Recommendation[]>(localizedKey)

      queryClient.setQueryData<Recommendation[]>(localizedKey, (recommendations) =>
        recommendations?.map((recommendation) =>
          recommendation.id === id
            ? {
                ...recommendation,
                status,
              }
            : recommendation,
        ),
      )

      return { previousRecommendations }
    },
    onError: (_error, _variables, context) => {
      if (context?.previousRecommendations) {
        queryClient.setQueryData(localizedKey, context.previousRecommendations)
      }
    },
    onSuccess: (updatedRecommendation) => {
      queryClient.setQueryData<Recommendation[]>(localizedKey, (recommendations) =>
        recommendations?.map((recommendation) =>
          recommendation.id === updatedRecommendation.id ? updatedRecommendation : recommendation,
        ),
      )
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.recommendations }),
  })
}

export function useExportReportMutation() {
  const dateRange = useWorkspaceStore((state) => state.dateRange)

  return useMutation({
    mutationFn: ({ id, format }: { id: string; format: 'PDF' | 'CSV' | 'XLSX' }) =>
      reportsApi.exportReport(id, format, dateRange),
  })
}

export function useApplySeedVariantMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => seedVariantsApi.applyVariant(id),
    onSuccess: () => queryClient.invalidateQueries(),
  })
}
