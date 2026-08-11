import { Inject, Injectable } from '@nestjs/common';
import {
  applyDateRangeToOverview,
  applyDateRangeToRevenue,
} from '../analytics-date-range';
import { FORECASTING_ENGINE } from './forecast-engine.token';
import type {
  ForecastMetric,
  ForecastMetricName,
  ForecastingContext,
  ForecastingEngine,
  TimeSeriesPoint,
} from './forecasting.types';

@Injectable()
export class ForecastingService {
  constructor(
    @Inject(FORECASTING_ENGINE)
    private readonly engine: ForecastingEngine,
  ) {}

  generateForecasts(context: ForecastingContext): ForecastMetric[] {
    const horizonDays = normalizeHorizon(context.horizonDays);
    const overview = applyDateRangeToOverview(
      context.overview,
      context.dateRange,
    );
    const revenue = applyDateRangeToRevenue(context.revenue, context.dateRange);
    const payingUsers =
      revenue.metrics.find((metric) => metric.id === 'paying-users')?.trend ??
      [];
    const ltvTrend =
      revenue.metrics.find((metric) => metric.id === 'ltv')?.trend ??
      overview.kpis.find((metric) => metric.id === 'ltv')?.trend ??
      [];
    const definitions: Array<{
      id: string;
      metric: ForecastMetricName;
      series: TimeSeriesPoint[];
      clampMax?: number;
    }> = [
      {
        id: 'forecast-dau',
        metric: 'DAU',
        series: seriesFromChart(overview.activeUsersTrend, 'dau'),
      },
      {
        id: 'forecast-wau',
        metric: 'WAU',
        series: seriesFromChart(overview.activeUsersTrend, 'wau'),
      },
      {
        id: 'forecast-mau',
        metric: 'MAU',
        series: seriesFromChart(overview.activeUsersTrend, 'mau'),
      },
      {
        id: 'forecast-revenue',
        metric: 'Revenue',
        series: seriesFromChart(revenue.growth, 'mrr'),
      },
      {
        id: 'forecast-retention-rate',
        metric: 'Retention Rate',
        series: seriesFromChart(overview.retentionTrend, 'day30'),
        clampMax: 100,
      },
      {
        id: 'forecast-churn-rate',
        metric: 'Churn Rate',
        series: seriesFromChart(overview.churnTrend, 'churn'),
        clampMax: 100,
      },
      {
        id: 'forecast-arpu',
        metric: 'ARPU',
        series: arpuSeries(revenue.growth, payingUsers),
      },
      {
        id: 'forecast-ltv',
        metric: 'LTV',
        series: ltvTrend.map((value, index) => ({
          label: revenue.growth[index]?.date ?? `P${index + 1}`,
          value,
        })),
      },
    ];

    return definitions.map((definition) => {
      const result = this.engine.forecast({
        metric: definition.metric,
        series: definition.series,
        horizonDays,
        seasonLength: 3,
        clampMin: 0,
        clampMax: definition.clampMax,
      });

      return {
        id: definition.id,
        metric: definition.metric,
        horizon: `${horizonDays} days`,
        algorithm: this.engine.name,
        trendDirection: result.trendDirection,
        confidenceScore: result.confidenceScore,
        mae: result.mae,
        mape: result.mape,
        explanation: result.explanation,
        actualVsForecast: result.points,
      };
    });
  }
}

function seriesFromChart(
  points: Array<{ date: string; [key: string]: string | number }>,
  key: string,
): TimeSeriesPoint[] {
  return points
    .map((point) => {
      const value = point[key];

      return typeof value === 'number'
        ? {
            label: point.date,
            value,
          }
        : undefined;
    })
    .filter((point): point is TimeSeriesPoint => point !== undefined);
}

function arpuSeries(
  revenuePoints: Array<{ date: string; [key: string]: string | number }>,
  payingUsers: number[],
) {
  return revenuePoints
    .map((point, index) => {
      const mrr = point.mrr;
      const users = payingUsers[index];

      return typeof mrr === 'number' && typeof users === 'number' && users > 0
        ? {
            label: point.date,
            value: mrr / users,
          }
        : undefined;
    })
    .filter((point): point is TimeSeriesPoint => point !== undefined);
}

function normalizeHorizon(horizonDays?: number) {
  const allowed = [7, 14, 30, 90];

  return allowed.includes(horizonDays ?? 30) ? (horizonDays ?? 30) : 30;
}
