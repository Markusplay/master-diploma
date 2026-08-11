export const typeDefs = `#graphql
  type User {
    id: ID!
    name: String!
    email: String!
    role: String!
    createdAt: String!
    avatarInitials: String!
  }

  type AuthResponse {
    token: String!
    user: User!
  }

  input LoginInput {
    email: String!
    password: String!
  }

  input RegisterInput {
    name: String!
    email: String!
    password: String!
    role: String!
  }

  input ForgotPasswordInput {
    email: String!
  }

  input DateRangeInput {
    startDate: String!
    endDate: String!
  }

  type MessagePayload {
    message: String!
  }

  type ChartPoint {
    date: String!
    value: Float
    count: Float
    events: Float
    uniqueUsers: Float
    newUsers: Float
    returningUsers: Float
    dau: Float
    wau: Float
    mau: Float
    mrr: Float
    arr: Float
    signups: Float
    activated: Float
    paid: Float
    day1: Float
    day7: Float
    day30: Float
    day90: Float
    churn: Float
    users: Float
    revenue: Float
    retention: Float
    ai: Float
    export: Float
    collaboration: Float
    sharing: Float
    notifications: Float
    actual: Float
    forecast: Float
    lowerBound: Float
    upperBound: Float
    activation: Float
  }

  type KpiMetric {
    id: ID!
    label: String!
    value: String!
    rawValue: Float!
    delta: Float!
    comparison: String!
    trend: [Float!]!
    status: String!
    format: String!
  }

  type ProductHealthDimension {
    label: String!
    score: Float!
    weight: Float!
    value: String!
  }

  type ProductHealthScore {
    score: Float!
    level: String!
    dimensions: [ProductHealthDimension!]!
  }

  type OverviewDashboard {
    kpis: [KpiMetric!]!
    health: ProductHealthScore!
    activeUsersTrend: [ChartPoint!]!
    revenueTrend: [ChartPoint!]!
    productGrowthTrend: [ChartPoint!]!
    retentionTrend: [ChartPoint!]!
    churnTrend: [ChartPoint!]!
  }

  type EventMetric {
    id: ID!
    name: String!
    type: String!
    totalCount: Float!
    uniqueUsers: Float!
    averagePerUser: Float!
    trend: Float!
  }

  type EventsAnalytics {
    events: [EventMetric!]!
    frequency: [ChartPoint!]!
    topEvents: [ChartPoint!]!
    distribution: [ChartPoint!]!
  }

  type FunnelStep {
    id: ID!
    label: String!
    users: Float!
    conversion: Float!
    dropOff: Float!
  }

  type FunnelAnalytics {
    steps: [FunnelStep!]!
    overallConversion: Float!
    insights: [String!]!
  }

  type RetentionHeadline {
    retentionRate: Float!
    churnRate: Float!
    returningUsers: Float!
  }

  type RetentionAnalytics {
    headline: RetentionHeadline!
    curves: [ChartPoint!]!
    cohorts: [ChartPoint!]!
    churnReasons: [ChartPoint!]!
  }

  type CohortRow {
    id: ID!
    cohort: String!
    source: String!
    plan: String!
    users: Float!
    week0: Float!
    week1: Float!
    week2: Float!
    week3: Float!
    week4: Float!
    month2: Float!
    month3: Float!
  }

  type SegmentMetric {
    id: ID!
    segment: String!
    users: Float!
    retention: Float!
    revenue: Float!
    churn: Float!
    ltv: Float!
  }

  type FeatureMetric {
    id: ID!
    feature: String!
    adoption: Float!
    engagement: Float!
    retention: Float!
    users: Float!
    status: String!
  }

  type FeatureUsageAnalytics {
    features: [FeatureMetric!]!
    adoptionTrend: [ChartPoint!]!
    popularity: [ChartPoint!]!
    featureRetention: [ChartPoint!]!
  }

  type ExperimentMetric {
    id: ID!
    name: String!
    startDate: String!
    endDate: String!
    variantA: String!
    variantB: String!
    conversion: Float!
    confidence: Float!
    winner: String!
    activationUplift: Float!
    revenueUplift: Float!
    retentionUplift: Float!
    status: String!
  }

  type RevenueSegment {
    id: ID!
    segment: String!
    mrr: Float!
    arr: Float!
    arpu: Float!
    ltv: Float!
    payingUsers: Float!
  }

  type RevenueAnalytics {
    metrics: [KpiMetric!]!
    growth: [ChartPoint!]!
    bySegment: [ChartPoint!]!
    byPlan: [ChartPoint!]!
    topSegments: [RevenueSegment!]!
  }

  type ForecastMetric {
    id: ID!
    metric: String!
    horizon: String!
    algorithm: String!
    trendDirection: String!
    confidenceScore: Float!
    mae: Float!
    mape: Float!
    explanation: String!
    actualVsForecast: [ChartPoint!]!
  }

  type RecommendationVariable {
    key: String!
    value: String!
  }

  type RecommendationEvidence {
    labelKey: String!
    value: String!
    tone: String
  }

  type Recommendation {
    id: ID!
    type: String!
    titleKey: String!
    reasonKey: String!
    actionKey: String!
    impactKey: String!
    relatedKpiKey: String!
    variables: [RecommendationVariable!]!
    evidence: [RecommendationEvidence!]!
    category: String!
    severity: String!
    confidence: Float!
    status: String!
  }

  type Report {
    id: ID!
    name: String!
    type: String!
    owner: String!
    updatedAt: String!
    status: String!
    preview: String!
  }

  type GeneralSettings {
    companyName: String!
    workspaceName: String!
    timezone: String!
    currency: String!
  }

  type SettingsUser {
    id: ID!
    name: String!
    email: String!
    role: String!
    status: String!
  }

  type RolePermissions {
    role: String!
    permissions: [String!]!
  }

  type NotificationRule {
    id: ID!
    name: String!
    enabled: Boolean!
  }

  type KpiTarget {
    kpi: String!
    target: String!
    owner: String!
  }

  type SettingsPayload {
    general: GeneralSettings!
    users: [SettingsUser!]!
    roles: [RolePermissions!]!
    notificationRules: [NotificationRule!]!
    kpiTargets: [KpiTarget!]!
  }

  type Query {
    currentUser: User
    overview(dateRange: DateRangeInput): OverviewDashboard!
    eventsAnalytics(dateRange: DateRangeInput): EventsAnalytics!
    funnelAnalytics(dateRange: DateRangeInput): FunnelAnalytics!
    retentionAnalytics(dateRange: DateRangeInput): RetentionAnalytics!
    cohorts(dateRange: DateRangeInput): [CohortRow!]!
    segments(dateRange: DateRangeInput): [SegmentMetric!]!
    featureUsage(dateRange: DateRangeInput): FeatureUsageAnalytics!
    experiments(dateRange: DateRangeInput): [ExperimentMetric!]!
    revenueAnalytics(dateRange: DateRangeInput): RevenueAnalytics!
    forecasts(dateRange: DateRangeInput, horizonDays: Int): [ForecastMetric!]!
    recommendations: [Recommendation!]!
    reports: [Report!]!
    settings: SettingsPayload!
  }

  type Mutation {
    login(input: LoginInput!): AuthResponse!
    register(input: RegisterInput!): AuthResponse!
    forgotPassword(input: ForgotPasswordInput!): MessagePayload!
    updateRecommendationStatus(id: ID!, status: String!): Recommendation!
    exportReport(id: ID!, format: String!): MessagePayload!
  }
`;
