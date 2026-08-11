import type {
  CohortRow,
  ExperimentMetric,
  SegmentMetric,
} from '@prisma/client';
import type { DateRangeInput } from './product-analytics.types';

interface RangeConfig {
  pointLimit: number;
  tableLimit: number;
  volumeFactor: number;
  forecastWeeks: number;
  days: number;
}

interface NormalizedDateRange extends DateRangeInput {
  start: Date;
  end: Date;
  days: number;
}

export interface ChartPoint {
  date: string;
  [key: string]: string | number;
}

export interface KpiMetric {
  id: string;
  label: string;
  value: string;
  rawValue: number;
  delta: number;
  comparison: string;
  trend: number[];
  status: string;
  format: string;
}

export interface ProductHealthScore {
  score: number;
  level: string;
  dimensions: Array<{
    label: string;
    score: number;
    weight: number;
    value: string;
  }>;
}

export interface OverviewDashboard {
  kpis: KpiMetric[];
  health: ProductHealthScore;
  activeUsersTrend: ChartPoint[];
  revenueTrend: ChartPoint[];
  productGrowthTrend: ChartPoint[];
  retentionTrend: ChartPoint[];
  churnTrend: ChartPoint[];
}

export interface EventMetric {
  id: string;
  name: string;
  type: string;
  totalCount: number;
  uniqueUsers: number;
  averagePerUser: number;
  trend: number;
}

export interface EventsAnalytics {
  events: EventMetric[];
  frequency: ChartPoint[];
  topEvents: ChartPoint[];
  distribution: ChartPoint[];
}

export interface FunnelStep {
  id: string;
  label: string;
  users: number;
  conversion: number;
  dropOff: number;
}

export interface FunnelAnalytics {
  steps: FunnelStep[];
  overallConversion: number;
  insights: string[];
}

export interface RetentionAnalytics {
  headline: {
    retentionRate: number;
    churnRate: number;
    returningUsers: number;
  };
  curves: ChartPoint[];
  cohorts: ChartPoint[];
  churnReasons: ChartPoint[];
}

export interface FeatureMetric {
  id: string;
  feature: string;
  adoption: number;
  engagement: number;
  retention: number;
  users: number;
  status: string;
}

export interface FeatureUsageAnalytics {
  features: FeatureMetric[];
  adoptionTrend: ChartPoint[];
  popularity: ChartPoint[];
  featureRetention: ChartPoint[];
}

export interface RevenueSegment {
  id: string;
  segment: string;
  mrr: number;
  arr: number;
  arpu: number;
  ltv: number;
  payingUsers: number;
}

export interface RevenueAnalytics {
  metrics: KpiMetric[];
  growth: ChartPoint[];
  bySegment: ChartPoint[];
  byPlan: ChartPoint[];
  topSegments: RevenueSegment[];
}

const DATASET_END_DATE = new Date('2026-06-24T00:00:00.000Z');
const DAY_MS = 24 * 60 * 60 * 1000;
const DEFAULT_RANGE_DAYS = 30;

export function normalizeDateRangeInput(
  dateRange?: DateRangeInput | null,
): DateRangeInput {
  const normalized = normalizeDateRange(dateRange);

  return {
    startDate: normalized.startDate,
    endDate: normalized.endDate,
  };
}

export function applyDateRangeToOverview(
  dashboard: OverviewDashboard,
  dateRange?: DateRangeInput,
): OverviewDashboard {
  const config = getRangeConfig(dateRange);
  const activeUsersTrend = sliceByRange(dashboard.activeUsersTrend, config);
  const revenueTrend = sliceByRange(dashboard.revenueTrend, config);
  const productGrowthTrend = sliceByRange(dashboard.productGrowthTrend, config);
  const retentionTrend = sliceByRange(dashboard.retentionTrend, config);
  const churnTrend = sliceByRange(dashboard.churnTrend, config);

  const dauTrend = activeUsersTrend.map((point) => numberValue(point, 'dau'));
  const activationTrend = productGrowthTrend.map((point) =>
    rate(numberValue(point, 'activated'), numberValue(point, 'signups')),
  );
  const retentionRateTrend = retentionTrend.map((point) =>
    numberValue(point, 'day30'),
  );
  const mrrTrend = revenueTrend.map((point) => numberValue(point, 'mrr'));
  const arrTrend = revenueTrend.map((point) => numberValue(point, 'arr'));
  const activationRate = average(activationTrend);
  const retentionRate = average(retentionRateTrend);
  const mrr = average(mrrTrend);
  const arr = average(arrTrend);

  const kpis = dashboard.kpis.map((metric) => {
    switch (metric.id) {
      case 'dau':
        return withMetricValue(
          metric,
          average(dauTrend),
          previousAverage(dauTrend),
          dauTrend,
        );
      case 'activation':
        return withMetricValue(
          metric,
          activationRate,
          previousAverage(activationTrend),
          activationTrend,
        );
      case 'retention':
        return withMetricValue(
          metric,
          retentionRate,
          previousAverage(retentionRateTrend),
          retentionRateTrend,
        );
      case 'mrr':
        return withMetricValue(
          metric,
          mrr,
          previousAverage(mrrTrend),
          mrrTrend,
        );
      case 'arr':
        return withMetricValue(
          metric,
          arr,
          previousAverage(arrTrend),
          arrTrend,
        );
      default:
        return {
          ...metric,
          trend: sliceByRange(metric.trend, config),
        };
    }
  });

  return {
    ...dashboard,
    kpis,
    health: buildHealthScore(dashboard.health, {
      activationRate,
      retentionRate,
      mrr,
      dau: average(dauTrend),
      churn: numberValue(last(churnTrend), 'churn'),
    }),
    activeUsersTrend,
    revenueTrend,
    productGrowthTrend,
    retentionTrend,
    churnTrend,
  };
}

export function applyDateRangeToEvents(
  analytics: EventsAnalytics,
  dateRange?: DateRangeInput,
): EventsAnalytics {
  const config = getRangeConfig(dateRange);

  return {
    ...analytics,
    events: analytics.events.map((event) => {
      const totalCount = scaleVolume(event.totalCount, config.volumeFactor);
      const uniqueUsers = scaleVolume(event.uniqueUsers, config.volumeFactor);

      return {
        ...event,
        totalCount,
        uniqueUsers,
        averagePerUser: round(
          uniqueUsers > 0 ? totalCount / uniqueUsers : 0,
          2,
        ),
        trend: round(event.trend * trendFactor(config.volumeFactor), 1),
      };
    }),
    frequency: scaleChartPoints(analytics.frequency, config.volumeFactor, [
      'events',
      'uniqueUsers',
    ]),
    topEvents: scaleChartPoints(analytics.topEvents, config.volumeFactor, [
      'count',
    ]),
  };
}

export function applyDateRangeToFunnel(
  analytics: FunnelAnalytics,
  dateRange?: DateRangeInput,
): FunnelAnalytics {
  const config = getRangeConfig(dateRange);

  return {
    ...analytics,
    steps: analytics.steps.map((step) => ({
      ...step,
      users: scaleVolume(step.users, config.volumeFactor),
    })),
  };
}

export function applyDateRangeToRetention(
  analytics: RetentionAnalytics,
  dateRange?: DateRangeInput,
): RetentionAnalytics {
  const config = getRangeConfig(dateRange);
  const curves = sliceByRange(analytics.curves, config);
  const latestCurve = last(curves);

  return {
    ...analytics,
    headline: {
      retentionRate: numberValue(latestCurve, 'day30'),
      churnRate: round(
        analytics.headline.churnRate *
          (1 + Math.max(0, 1 - config.volumeFactor) * 0.08),
        1,
      ),
      returningUsers: scaleVolume(
        analytics.headline.returningUsers,
        config.volumeFactor,
      ),
    },
    curves,
    cohorts: analytics.cohorts.slice(
      0,
      Math.min(analytics.cohorts.length, config.forecastWeeks),
    ),
    churnReasons: scaleChartPoints(
      analytics.churnReasons,
      config.volumeFactor,
      ['value'],
    ),
  };
}

export function applyDateRangeToFeatureUsage(
  analytics: FeatureUsageAnalytics,
  dateRange?: DateRangeInput,
): FeatureUsageAnalytics {
  const config = getRangeConfig(dateRange);
  const adoptionTrend = sliceByRange(analytics.adoptionTrend, config);
  const latestAdoption = last(adoptionTrend);

  return {
    ...analytics,
    features: analytics.features.map((feature) => ({
      ...feature,
      adoption: latestFeatureAdoption(
        feature.id,
        feature.adoption,
        latestAdoption,
      ),
      users: scaleVolume(feature.users, config.volumeFactor),
    })),
    adoptionTrend,
    popularity: scaleChartPoints(analytics.popularity, config.volumeFactor, [
      'users',
    ]),
  };
}

export function applyDateRangeToRevenue(
  analytics: RevenueAnalytics,
  dateRange?: DateRangeInput,
): RevenueAnalytics {
  const config = getRangeConfig(dateRange);
  const growth = sliceByRange(analytics.growth, config);
  const mrrTrend = growth.map((point) => numberValue(point, 'mrr'));
  const arrTrend = growth.map((point) => numberValue(point, 'arr'));

  return {
    ...analytics,
    metrics: analytics.metrics.map((metric) => {
      switch (metric.id) {
        case 'mrr':
          return withMetricValue(
            metric,
            average(mrrTrend),
            previousAverage(mrrTrend),
            mrrTrend,
          );
        case 'arr':
          return withMetricValue(
            metric,
            average(arrTrend),
            previousAverage(arrTrend),
            arrTrend,
          );
        case 'paying-users':
          return withMetricValue(
            metric,
            scaleVolume(metric.rawValue, config.volumeFactor),
            scaleVolume(metric.rawValue, config.volumeFactor * 0.92),
            sliceByRange(metric.trend, config).map((value) =>
              scaleVolume(value, config.volumeFactor),
            ),
          );
        default:
          return {
            ...metric,
            trend: sliceByRange(metric.trend, config),
          };
      }
    }),
    growth,
    bySegment: scaleChartPoints(analytics.bySegment, config.volumeFactor, [
      'revenue',
    ]),
    byPlan: scaleChartPoints(analytics.byPlan, config.volumeFactor, [
      'revenue',
    ]),
    topSegments: analytics.topSegments.map((segment) => ({
      ...segment,
      mrr: scaleVolume(segment.mrr, config.volumeFactor),
      arr: scaleVolume(segment.arr, config.volumeFactor),
      payingUsers: scaleVolume(segment.payingUsers, config.volumeFactor),
    })),
  };
}

export function applyDateRangeToCohorts<T extends CohortRow>(
  rows: T[],
  dateRange?: DateRangeInput,
) {
  const config = getRangeConfig(dateRange);

  return rows.slice(Math.max(0, rows.length - config.tableLimit));
}

export function applyDateRangeToSegments<T extends SegmentMetric>(
  segments: T[],
  dateRange?: DateRangeInput,
) {
  const config = getRangeConfig(dateRange);
  const retentionLift = retentionFactor(config.volumeFactor);

  return segments.map((segment) => ({
    ...segment,
    users: scaleVolume(segment.users, config.volumeFactor),
    revenue: scaleVolume(segment.revenue, config.volumeFactor),
    retention: round(Math.min(99, segment.retention * retentionLift), 1),
    churn: round(Math.max(0.1, segment.churn / retentionLift), 1),
  }));
}

export function applyDateRangeToExperiments<T extends ExperimentMetric>(
  experiments: T[],
  dateRange?: DateRangeInput,
) {
  const normalizedRange = normalizeDateRange(dateRange);
  const filtered = experiments.filter((experiment) =>
    rangesOverlap(
      new Date(`${experiment.startDate}T00:00:00.000Z`),
      new Date(`${experiment.endDate}T00:00:00.000Z`),
      normalizedRange.start,
      normalizedRange.end,
    ),
  );

  return filtered.length > 0 ? filtered : experiments.slice(-1);
}

function getRangeConfig(dateRange?: DateRangeInput): RangeConfig {
  const normalizedRange = normalizeDateRange(dateRange);
  const days = normalizedRange.days;

  return {
    pointLimit: pointLimitForDays(days),
    tableLimit: clampInteger(Math.ceil(days / 30), 1, 12),
    volumeFactor: clamp(days / 30, 0.1, 12),
    forecastWeeks: clampInteger(Math.ceil(days / 7), 1, 4),
    days,
  };
}

function normalizeDateRange(
  dateRange?: DateRangeInput | null,
): NormalizedDateRange {
  const fallbackEnd = DATASET_END_DATE;
  const fallbackStart = new Date(
    fallbackEnd.getTime() - DEFAULT_RANGE_DAYS * DAY_MS,
  );
  const parsedStart = parseDateInput(dateRange?.startDate) ?? fallbackStart;
  const parsedEnd = parseDateInput(dateRange?.endDate) ?? fallbackEnd;
  const [start, end] =
    parsedStart <= parsedEnd
      ? [parsedStart, parsedEnd]
      : [parsedEnd, parsedStart];
  const days = Math.max(
    1,
    Math.ceil((end.getTime() - start.getTime()) / DAY_MS),
  );

  return {
    start,
    end,
    startDate: formatDateInput(start),
    endDate: formatDateInput(end),
    days,
  };
}

function parseDateInput(value?: string) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return undefined;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  return Number.isNaN(date.getTime()) ? undefined : date;
}

function formatDateInput(date: Date) {
  return date.toISOString().slice(0, 10);
}

function pointLimitForDays(days: number) {
  if (days <= 14) {
    return 2;
  }

  if (days <= 31) {
    return 3;
  }

  if (days <= 62) {
    return 4;
  }

  if (days <= 93) {
    return 5;
  }

  return 12;
}

function sliceByRange<T>(items: T[], config: RangeConfig) {
  const limit = config.pointLimit;

  return items.slice(Math.max(0, items.length - limit));
}

function last<T>(items: T[]) {
  return items[items.length - 1];
}

function numberValue(point: ChartPoint | undefined, key: string) {
  const value = point?.[key];

  return typeof value === 'number' ? value : 0;
}

function rate(numerator: number, denominator: number) {
  return denominator > 0 ? round((numerator / denominator) * 100, 1) : 0;
}

function average(values: number[]) {
  if (values.length === 0) {
    return 0;
  }

  return round(
    values.reduce((total, value) => total + value, 0) / values.length,
    1,
  );
}

function previousAverage(values: number[]) {
  return values.length > 1 ? average(values.slice(0, -1)) : average(values);
}

function withMetricValue(
  metric: KpiMetric,
  current: number,
  previousValue: number,
  trend: number[],
) {
  const delta =
    metric.format === 'percent'
      ? round(current - previousValue, 1)
      : percentChange(current, previousValue);

  return {
    ...metric,
    value: formatMetricValue(current, metric.format),
    rawValue: round(current, metric.format === 'currency' ? 0 : 1),
    delta,
    comparison: `vs ${formatMetricValue(previousValue, metric.format)} previous period`,
    trend,
    status: metricStatus(metric.id, current, delta),
  };
}

function buildHealthScore(
  health: ProductHealthScore,
  metrics: {
    activationRate: number;
    retentionRate: number;
    mrr: number;
    dau: number;
    churn: number;
  },
) {
  const scores = new Map<string, { score: number; value: string }>([
    [
      'Retention',
      {
        score: clamp(metrics.retentionRate * 1.85, 0, 100),
        value: formatMetricValue(metrics.retentionRate, 'percent'),
      },
    ],
    [
      'Activation',
      {
        score: clamp(metrics.activationRate * 1.15, 0, 100),
        value: formatMetricValue(metrics.activationRate, 'percent'),
      },
    ],
    [
      'Revenue',
      {
        score: clamp((metrics.mrr / 120000) * 91, 0, 100),
        value: `${formatMetricValue(metrics.mrr, 'currency')} MRR`,
      },
    ],
    [
      'Growth',
      {
        score: clamp((metrics.dau / 12000) * 86, 0, 100),
        value: formatMetricValue(metrics.dau, 'number'),
      },
    ],
    [
      'Engagement',
      {
        score: clamp(92 - metrics.churn * 2.5, 0, 100),
        value: `${formatMetricValue(metrics.churn, 'percent')} churn`,
      },
    ],
  ]);

  const dimensions = health.dimensions.map((dimension) => ({
    ...dimension,
    ...(scores.get(dimension.label) ?? {}),
  }));
  const score = Math.round(
    dimensions.reduce(
      (total, dimension) => total + dimension.score * dimension.weight,
      0,
    ),
  );

  return {
    ...health,
    dimensions,
    score,
    level: healthLevel(score),
  };
}

function scaleChartPoints(
  points: ChartPoint[],
  factor: number,
  keys: string[],
) {
  return points.map((point) => {
    const nextPoint = { ...point };

    for (const key of keys) {
      const value = point[key];

      if (typeof value === 'number') {
        nextPoint[key] = scaleVolume(value, factor);
      }
    }

    return nextPoint;
  });
}

function latestFeatureAdoption(
  featureId: string,
  fallback: number,
  latestAdoption: ChartPoint | undefined,
) {
  const featureKey = featureId.replace('feat-', '');
  const value = latestAdoption?.[featureKey];

  return typeof value === 'number' ? value : fallback;
}

function rangesOverlap(startA: Date, endA: Date, startB: Date, endB: Date) {
  return startA <= endB && endA >= startB;
}

function retentionFactor(volumeFactor: number) {
  return clamp(0.96 + Math.log2(Math.max(1, volumeFactor)) * 0.025, 0.92, 1.08);
}

function trendFactor(volumeFactor: number) {
  return clamp(0.82 + Math.log2(Math.max(1, volumeFactor)) * 0.07, 0.72, 1.2);
}

function scaleVolume(value: number, factor: number) {
  return Math.max(1, Math.round(value * factor));
}

function percentChange(current: number, previousValue: number) {
  if (previousValue === 0) {
    return 0;
  }

  return round(((current - previousValue) / previousValue) * 100, 1);
}

function metricStatus(metricId: string, value: number, delta: number) {
  if (metricId === 'activation' && value < 60) {
    return 'Warning';
  }

  if (metricId === 'retention' && value < 35) {
    return 'Warning';
  }

  if (delta < -5) {
    return 'Warning';
  }

  return 'Good';
}

function healthLevel(score: number) {
  if (score >= 90) {
    return 'Excellent';
  }

  if (score >= 75) {
    return 'Good';
  }

  if (score >= 55) {
    return 'Average';
  }

  return 'Poor';
}

function formatMetricValue(value: number, format: string) {
  if (format === 'currency') {
    return formatCurrency(value);
  }

  if (format === 'percent') {
    return `${round(value, 1)}%`;
  }

  return new Intl.NumberFormat('en-US', {
    maximumFractionDigits: 0,
  }).format(Math.round(value));
}

function formatCurrency(value: number) {
  if (Math.abs(value) >= 1000000) {
    return `$${trimTrailingZeros(value / 1000000)}M`;
  }

  if (Math.abs(value) >= 1000) {
    return `$${trimTrailingZeros(value / 1000)}K`;
  }

  return `$${Math.round(value)}`;
}

function trimTrailingZeros(value: number) {
  return value.toFixed(value >= 10 ? 1 : 2).replace(/\.?0+$/, '');
}

function round(value: number, digits = 0) {
  const factor = 10 ** digits;

  return Math.round(value * factor) / factor;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function clampInteger(value: number, min: number, max: number) {
  return Math.round(clamp(value, min, max));
}
