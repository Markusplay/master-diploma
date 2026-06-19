import { gql } from '@apollo/client'

const userFields = gql`
  fragment UserFields on User {
    id
    name
    email
    role
    createdAt
    avatarInitials
  }
`

const chartPointFields = gql`
  fragment ChartPointFields on ChartPoint {
    date
    value
    count
    events
    uniqueUsers
    newUsers
    returningUsers
    dau
    wau
    mau
    mrr
    arr
    signups
    activated
    paid
    day1
    day7
    day30
    day90
    churn
    users
    revenue
    retention
    ai
    export
    collaboration
    sharing
    notifications
    actual
    forecast
    activation
  }
`

const kpiMetricFields = gql`
  fragment KpiMetricFields on KpiMetric {
    id
    label
    value
    rawValue
    delta
    comparison
    trend
    status
    format
  }
`

const recommendationFields = gql`
  fragment RecommendationFields on Recommendation {
    id
    title
    category
    severity
    confidence
    description
    suggestedAction
    businessImpact
    relatedKpi
    status
  }
`

const integrationFields = gql`
  fragment IntegrationFields on Integration {
    id
    name
    status
    lastSync
    metrics
  }
`

const settingsFields = gql`
  fragment SettingsFields on SettingsPayload {
    general {
      companyName
      workspaceName
      timezone
      currency
    }
    users {
      id
      name
      email
      role
      status
    }
    roles {
      role
      permissions
    }
    notificationRules {
      id
      name
      enabled
    }
    kpiTargets {
      kpi
      target
      owner
    }
  }
`

export const graphqlDocuments = {
  login: gql`
    ${userFields}
    mutation Login($input: LoginInput!) {
      login(input: $input) {
        token
        user {
          ...UserFields
        }
      }
    }
  `,
  register: gql`
    ${userFields}
    mutation Register($input: RegisterInput!) {
      register(input: $input) {
        token
        user {
          ...UserFields
        }
      }
    }
  `,
  forgotPassword: gql`
    mutation ForgotPassword($input: ForgotPasswordInput!) {
      forgotPassword(input: $input) {
        message
      }
    }
  `,
  currentUser: gql`
    ${userFields}
    query CurrentUser {
      currentUser {
        ...UserFields
      }
    }
  `,
  overview: gql`
    ${chartPointFields}
    ${kpiMetricFields}
    query OverviewDashboard($dateRange: String) {
      overview(dateRange: $dateRange) {
        kpis {
          ...KpiMetricFields
        }
        health {
          score
          level
          dimensions {
            label
            score
            weight
            value
          }
        }
        activeUsersTrend {
          ...ChartPointFields
        }
        revenueTrend {
          ...ChartPointFields
        }
        productGrowthTrend {
          ...ChartPointFields
        }
        retentionTrend {
          ...ChartPointFields
        }
        churnTrend {
          ...ChartPointFields
        }
      }
    }
  `,
  events: gql`
    ${chartPointFields}
    query EventsAnalytics($dateRange: String) {
      eventsAnalytics(dateRange: $dateRange) {
        events {
          id
          name
          type
          totalCount
          uniqueUsers
          averagePerUser
          trend
        }
        frequency {
          ...ChartPointFields
        }
        topEvents {
          ...ChartPointFields
        }
        distribution {
          ...ChartPointFields
        }
      }
    }
  `,
  funnel: gql`
    query FunnelAnalytics($dateRange: String) {
      funnelAnalytics(dateRange: $dateRange) {
        steps {
          id
          label
          users
          conversion
          dropOff
        }
        overallConversion
        insights
      }
    }
  `,
  retention: gql`
    ${chartPointFields}
    query RetentionAnalytics($dateRange: String) {
      retentionAnalytics(dateRange: $dateRange) {
        headline {
          retentionRate
          churnRate
          returningUsers
        }
        curves {
          ...ChartPointFields
        }
        cohorts {
          ...ChartPointFields
        }
        churnReasons {
          ...ChartPointFields
        }
      }
    }
  `,
  cohorts: gql`
    query Cohorts($dateRange: String) {
      cohorts(dateRange: $dateRange) {
        id
        cohort
        source
        plan
        users
        week0
        week1
        week2
        week3
        week4
        month2
        month3
      }
    }
  `,
  segments: gql`
    query Segments($dateRange: String) {
      segments(dateRange: $dateRange) {
        id
        segment
        users
        retention
        revenue
        churn
        ltv
      }
    }
  `,
  featureUsage: gql`
    ${chartPointFields}
    query FeatureUsage($dateRange: String) {
      featureUsage(dateRange: $dateRange) {
        features {
          id
          feature
          adoption
          engagement
          retention
          users
          status
        }
        adoptionTrend {
          ...ChartPointFields
        }
        popularity {
          ...ChartPointFields
        }
        featureRetention {
          ...ChartPointFields
        }
      }
    }
  `,
  experiments: gql`
    query Experiments($dateRange: String) {
      experiments(dateRange: $dateRange) {
        id
        name
        startDate
        endDate
        variantA
        variantB
        conversion
        confidence
        winner
        activationUplift
        revenueUplift
        retentionUplift
        status
      }
    }
  `,
  revenue: gql`
    ${chartPointFields}
    ${kpiMetricFields}
    query RevenueAnalytics($dateRange: String) {
      revenueAnalytics(dateRange: $dateRange) {
        metrics {
          ...KpiMetricFields
        }
        growth {
          ...ChartPointFields
        }
        bySegment {
          ...ChartPointFields
        }
        byPlan {
          ...ChartPointFields
        }
        topSegments {
          id
          segment
          mrr
          arr
          arpu
          ltv
          payingUsers
        }
      }
    }
  `,
  forecasts: gql`
    ${chartPointFields}
    query Forecasts($dateRange: String) {
      forecasts(dateRange: $dateRange) {
        id
        metric
        horizon
        confidenceScore
        mae
        mape
        explanation
        actualVsForecast {
          ...ChartPointFields
        }
      }
    }
  `,
  recommendations: gql`
    ${recommendationFields}
    query Recommendations {
      recommendations {
        ...RecommendationFields
      }
    }
  `,
  updateRecommendationStatus: gql`
    ${recommendationFields}
    mutation UpdateRecommendationStatus($id: ID!, $status: RecommendationStatus!) {
      updateRecommendationStatus(id: $id, status: $status) {
        ...RecommendationFields
      }
    }
  `,
  reports: gql`
    query Reports {
      reports {
        id
        name
        type
        owner
        updatedAt
        status
        preview
      }
    }
  `,
  exportReport: gql`
    mutation ExportReport($id: ID!, $format: ReportExportFormat!) {
      exportReport(id: $id, format: $format) {
        message
      }
    }
  `,
  integrations: gql`
    ${integrationFields}
    query Integrations {
      integrations {
        ...IntegrationFields
      }
    }
  `,
  updateIntegration: gql`
    ${integrationFields}
    mutation UpdateIntegration($id: ID!, $action: IntegrationAction!) {
      updateIntegration(id: $id, action: $action) {
        ...IntegrationFields
      }
    }
  `,
  settings: gql`
    ${settingsFields}
    query Settings {
      settings {
        ...SettingsFields
      }
    }
  `,
}
