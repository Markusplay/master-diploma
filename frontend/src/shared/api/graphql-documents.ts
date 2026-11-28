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
    lowerBound
    upperBound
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
    type
    title
    reason
    action
    impact
    relatedKpi
    evidence {
      label
      value
      tone
    }
    category
    severity
    confidence
    status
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
    query OverviewDashboard($dateRange: DateRangeInput) {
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
    query EventsAnalytics($dateRange: DateRangeInput) {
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
    query FunnelAnalytics($dateRange: DateRangeInput) {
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
    query RetentionAnalytics($dateRange: DateRangeInput) {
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
    query Cohorts($dateRange: DateRangeInput) {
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
    query Segments($dateRange: DateRangeInput) {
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
    query FeatureUsage($dateRange: DateRangeInput) {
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
    query Experiments($dateRange: DateRangeInput) {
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
    query RevenueAnalytics($dateRange: DateRangeInput) {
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
    query Forecasts($dateRange: DateRangeInput, $horizonDays: Int) {
      forecasts(dateRange: $dateRange, horizonDays: $horizonDays) {
        id
        metric
        horizon
        algorithm
        trendDirection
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
    query Recommendations($locale: String) {
      recommendations(locale: $locale) {
        ...RecommendationFields
      }
    }
  `,
  updateRecommendationStatus: gql`
    ${recommendationFields}
    mutation UpdateRecommendationStatus($id: ID!, $status: String!, $locale: String) {
      updateRecommendationStatus(id: $id, status: $status, locale: $locale) {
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
  settings: gql`
    ${settingsFields}
    query Settings {
      settings {
        ...SettingsFields
      }
    }
  `,
}
