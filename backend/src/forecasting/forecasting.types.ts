import type {
  OverviewDashboard,
  RevenueAnalytics,
} from '../analytics-date-range';
import type { DateRangeInput } from '../product-analytics.types';

export type ForecastMetricName =
  | 'DAU'
  | 'WAU'
  | 'MAU'
  | 'Revenue'
  | 'Retention Rate'
  | 'Churn Rate'
  | 'ARPU'
  | 'LTV';

export type TrendDirection = 'Upward' | 'Downward' | 'Stable';

export interface TimeSeriesPoint {
  label: string;
  value: number;
}

export interface ForecastPoint {
  date: string;
  actual?: number;
  forecast?: number;
  lowerBound?: number;
  upperBound?: number;
}

export interface EngineForecastResult {
  points: ForecastPoint[];
  mae: number;
  mape: number;
  confidenceScore: number;
  trendDirection: TrendDirection;
  explanation: string;
}

export interface ForecastingEngineInput {
  metric: ForecastMetricName;
  series: TimeSeriesPoint[];
  horizonDays: number;
  seasonLength?: number;
  dailyCadence?: boolean;
  clampMin?: number;
  clampMax?: number;
}

export interface ForecastingEngine {
  readonly name: string;
  forecast(input: ForecastingEngineInput): EngineForecastResult;
}

export interface ForecastMetric {
  id: string;
  metric: ForecastMetricName;
  horizon: string;
  algorithm: string;
  trendDirection: TrendDirection;
  confidenceScore: number;
  mae: number;
  mape: number;
  explanation: string;
  actualVsForecast: ForecastPoint[];
}

export interface ForecastingContext {
  overview: OverviewDashboard;
  revenue: RevenueAnalytics;
  dateRange?: DateRangeInput;
  horizonDays?: number;
}
