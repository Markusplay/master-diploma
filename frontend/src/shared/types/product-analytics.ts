export type UserRole = 'Admin' | 'Product Manager' | 'Analyst'
export type KpiStatus = 'Good' | 'Warning' | 'Critical'
export type HealthLevel = 'Poor' | 'Average' | 'Good' | 'Excellent'
export type RecommendationSeverity = 'Low' | 'Medium' | 'High' | 'Critical'
export type RecommendationStatus = 'Open' | 'Accepted' | 'Rejected' | 'Done' | 'Ignored'
export type RecommendationCategory =
  | 'Acquisition'
  | 'Activation'
  | 'Retention'
  | 'Revenue'
  | 'Engagement'
  | 'Forecast'
  | 'Anomaly'
export type ExperimentStatus = 'Running' | 'Completed' | 'Paused'
export type ThemePreference = 'light' | 'dark'

export interface DateRange {
  startDate: string
  endDate: string
}

export interface User {
  id: string
  name: string
  email: string
  role: UserRole
  createdAt: string
  avatarInitials: string
}

export interface AuthResponse {
  token: string
  user: User
}

export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest extends LoginRequest {
  name: string
  role: UserRole
}

export interface ForgotPasswordRequest {
  email: string
}

export interface ChartPoint {
  date: string
  [key: string]: number | string | undefined
}

export interface KpiMetric {
  id: string
  label: string
  value: string
  rawValue: number
  delta: number
  comparison: string
  trend: number[]
  status: KpiStatus
  format: 'number' | 'currency' | 'percent' | 'ratio'
}

export interface ProductHealthDimension {
  label: string
  score: number
  weight: number
  value: string
}

export interface ProductHealthScore {
  score: number
  level: HealthLevel
  dimensions: ProductHealthDimension[]
}

export interface OverviewDashboard {
  kpis: KpiMetric[]
  health: ProductHealthScore
  activeUsersTrend: ChartPoint[]
  revenueTrend: ChartPoint[]
  productGrowthTrend: ChartPoint[]
  retentionTrend: ChartPoint[]
  churnTrend: ChartPoint[]
}

export interface EventMetric {
  id: string
  name: string
  type: 'Acquisition' | 'Activation' | 'Engagement' | 'Revenue' | 'Retention'
  totalCount: number
  uniqueUsers: number
  averagePerUser: number
  trend: number
}

export interface EventsAnalytics {
  events: EventMetric[]
  frequency: ChartPoint[]
  topEvents: ChartPoint[]
  distribution: ChartPoint[]
}

export interface FunnelStep {
  id: string
  label: string
  users: number
  conversion: number
  dropOff: number
}

export interface FunnelAnalytics {
  steps: FunnelStep[]
  overallConversion: number
  insights: string[]
}

export interface RetentionAnalytics {
  headline: {
    retentionRate: number
    churnRate: number
    returningUsers: number
  }
  curves: ChartPoint[]
  cohorts: ChartPoint[]
  churnReasons: ChartPoint[]
}

export interface CohortRow {
  id: string
  cohort: string
  source: string
  plan: string
  users: number
  week0: number
  week1: number
  week2: number
  week3: number
  week4: number
  month2: number
  month3: number
}

export interface SegmentMetric {
  id: string
  segment: string
  users: number
  retention: number
  revenue: number
  churn: number
  ltv: number
}

export interface FeatureMetric {
  id: string
  feature: string
  adoption: number
  engagement: number
  retention: number
  users: number
  status: KpiStatus
}

export interface FeatureUsageAnalytics {
  features: FeatureMetric[]
  adoptionTrend: ChartPoint[]
  popularity: ChartPoint[]
  featureRetention: ChartPoint[]
}

export interface ExperimentMetric {
  id: string
  name: string
  startDate: string
  endDate: string
  variantA: string
  variantB: string
  conversion: number
  confidence: number
  winner: string
  activationUplift: number
  revenueUplift: number
  retentionUplift: number
  status: ExperimentStatus
}

export interface RevenueSegment {
  id: string
  segment: string
  mrr: number
  arr: number
  arpu: number
  ltv: number
  payingUsers: number
}

export interface RevenueAnalytics {
  metrics: KpiMetric[]
  growth: ChartPoint[]
  bySegment: ChartPoint[]
  byPlan: ChartPoint[]
  topSegments: RevenueSegment[]
}

export type ForecastMetricName =
  | 'DAU'
  | 'WAU'
  | 'MAU'
  | 'Revenue'
  | 'Retention Rate'
  | 'Churn Rate'
  | 'ARPU'
  | 'LTV'
export type ForecastTrendDirection = 'Upward' | 'Downward' | 'Stable'
export type ForecastHorizonDays = 7 | 14 | 30 | 90

export interface ForecastMetric {
  id: string
  metric: ForecastMetricName
  horizon: string
  algorithm: string
  trendDirection: ForecastTrendDirection
  confidenceScore: number
  mae: number
  mape: number
  explanation: string
  actualVsForecast: ChartPoint[]
}

export interface RecommendationVariable {
  key: string
  value: string
}

export interface RecommendationEvidence {
  labelKey: string
  value: string
  tone?: string
}

export interface Recommendation {
  id: string
  type: string
  titleKey: string
  reasonKey: string
  actionKey: string
  impactKey: string
  relatedKpiKey: string
  variables: RecommendationVariable[]
  evidence: RecommendationEvidence[]
  category: RecommendationCategory
  severity: RecommendationSeverity
  confidence: number
  status: RecommendationStatus
}

export interface Report {
  id: string
  name: string
  type: 'Product Performance' | 'User Engagement' | 'Revenue' | 'Retention' | 'Executive Summary'
  owner: string
  updatedAt: string
  status: 'Ready' | 'Scheduled' | 'Draft'
  preview: string
}

export interface SettingsUser {
  id: string
  name: string
  email: string
  role: UserRole
  status: 'Active' | 'Invited'
}

export interface SettingsPayload {
  general: {
    companyName: string
    workspaceName: string
    timezone: string
    currency: string
  }
  users: SettingsUser[]
  roles: Array<{ role: UserRole; permissions: string[] }>
  notificationRules: Array<{ id: string; name: string; enabled: boolean }>
  kpiTargets: Array<{ kpi: string; target: string; owner: string }>
}

export interface SeedVariantMetrics {
  dau: number
  wau: number
  mau: number
  signups: number
  activationRate: number
  paidConversionRate: number
  retentionDay30: number
  churnRate: number
  mrr: number
  arr: number
  ltv: number
  payingUsers: number
  healthScore: number
}

export interface SeedVariantSummary {
  id: string
  name: string
  description: string
  qualityLabel: string
  metrics: SeedVariantMetrics
}

export interface AppliedSeedVariant extends SeedVariantSummary {
  appliedAt: string
}
