import { Injectable } from '@nestjs/common';
import type {
  EngineForecastResult,
  ForecastPoint,
  ForecastingEngine,
  ForecastingEngineInput,
  TrendDirection,
} from './forecasting.types';

@Injectable()
export class HoltWintersForecastingEngine implements ForecastingEngine {
  readonly name = 'Holt-Winters Triple Exponential Smoothing';

  forecast(input: ForecastingEngineInput): EngineForecastResult {
    const values = input.series.map((point) => point.value);
    const labels = input.series.map((point) => point.label);
    const seasonLength = this.resolveSeasonLength(values.length, input);
    const steps = input.dailyCadence
      ? input.horizonDays
      : this.horizonToSteps(input.horizonDays);
    const alpha = 0.45;
    const beta = 0.25;
    const gamma = 0.2;
    const result = this.smooth(values, seasonLength, alpha, beta, gamma);
    const future = Array.from({ length: steps }, (_, index) =>
      this.clamp(
        result.level +
          (index + 1) * result.trend +
          result.seasonals[(values.length + index) % seasonLength],
        input.clampMin,
        input.clampMax,
      ),
    );
    const residualStd = standardDeviation(result.residuals);
    const points: ForecastPoint[] = labels.map((label, index) => ({
      date: label,
      actual: round(values[index], 2),
      forecast: round(
        this.clamp(result.fitted[index], input.clampMin, input.clampMax),
        2,
      ),
    }));

    for (const [index, forecast] of future.entries()) {
      const uncertainty = 1.96 * residualStd * Math.sqrt(index + 1);

      points.push({
        date: input.dailyCadence
          ? new Date(
              Date.parse(labels[labels.length - 1]) + (index + 1) * 86400000,
            )
              .toISOString()
              .slice(0, 10)
          : `+${this.stepLabel(index + 1, input.horizonDays, steps)}`,
        forecast: round(forecast, 2),
        lowerBound: round(
          this.clamp(forecast - uncertainty, input.clampMin, input.clampMax),
          2,
        ),
        upperBound: round(
          this.clamp(forecast + uncertainty, input.clampMin, input.clampMax),
          2,
        ),
      });
    }

    const mae = meanAbsoluteError(result.residuals);
    const mape = meanAbsolutePercentageError(values, result.fitted);
    const confidenceScore = this.confidenceScore(
      mape,
      residualStd,
      average(values),
    );
    const trendDirection = trendFrom(
      values[values.length - 1],
      future[future.length - 1],
    );

    return {
      points,
      mae: round(mae, 2),
      mape: round(mape, 2),
      confidenceScore,
      trendDirection,
      explanation: `${this.name} uses the historical ${input.metric} time series, estimated trend, and repeating seasonality over ${seasonLength} periods to project the next ${input.horizonDays} days. The model indicates a ${trendDirection.toLowerCase()} direction with confidence based on recent forecast error and volatility.`,
    };
  }

  private smooth(
    values: number[],
    seasonLength: number,
    alpha: number,
    beta: number,
    gamma: number,
  ) {
    const firstSeason = values.slice(0, seasonLength);
    const secondSeason = values.slice(seasonLength, seasonLength * 2);
    let level = average(firstSeason);
    let trend =
      secondSeason.length === seasonLength
        ? (average(secondSeason) - average(firstSeason)) / seasonLength
        : (values[values.length - 1] - values[0]) /
          Math.max(1, values.length - 1);
    const seasonals = firstSeason.map((value) => value - level);
    const fitted: number[] = [];
    const residuals: number[] = [];

    for (const [index, value] of values.entries()) {
      const seasonalIndex = index % seasonLength;
      const previousLevel = level;
      const seasonal = seasonals[seasonalIndex] ?? 0;
      const prediction = level + trend + seasonal;

      fitted.push(prediction);
      residuals.push(value - prediction);
      level = alpha * (value - seasonal) + (1 - alpha) * (level + trend);
      trend = beta * (level - previousLevel) + (1 - beta) * trend;
      seasonals[seasonalIndex] =
        gamma * (value - level) + (1 - gamma) * seasonal;
    }

    return { level, trend, seasonals, fitted, residuals };
  }

  private resolveSeasonLength(length: number, input: ForecastingEngineInput) {
    return Math.max(
      2,
      Math.min(input.seasonLength ?? 3, Math.floor(length / 2)),
    );
  }

  private horizonToSteps(horizonDays: number) {
    if (horizonDays <= 14) {
      return 2;
    }

    if (horizonDays <= 30) {
      return 4;
    }

    return 12;
  }

  private stepLabel(step: number, horizonDays: number, steps: number) {
    const days = Math.round((horizonDays / steps) * step);

    return `${days}d`;
  }

  private confidenceScore(mape: number, residualStd: number, baseline: number) {
    const volatilityPenalty = baseline > 0 ? (residualStd / baseline) * 100 : 0;

    return Math.round(clamp(100 - mape * 3 - volatilityPenalty * 2, 45, 96));
  }

  private clamp(value: number, min?: number, max?: number) {
    return clamp(
      value,
      min ?? Number.NEGATIVE_INFINITY,
      max ?? Number.POSITIVE_INFINITY,
    );
  }
}

function trendFrom(previous: number, projected: number): TrendDirection {
  if (previous === 0) {
    return 'Stable';
  }

  const change = ((projected - previous) / previous) * 100;

  if (change > 2) {
    return 'Upward';
  }

  if (change < -2) {
    return 'Downward';
  }

  return 'Stable';
}

function meanAbsoluteError(residuals: number[]) {
  return average(residuals.map((value) => Math.abs(value)));
}

function meanAbsolutePercentageError(actual: number[], fitted: number[]) {
  const errors = actual
    .map((value, index) =>
      value === 0 ? undefined : Math.abs((value - fitted[index]) / value) * 100,
    )
    .filter((value): value is number => typeof value === 'number');

  return average(errors);
}

function standardDeviation(values: number[]) {
  const mean = average(values);
  const variance = average(values.map((value) => (value - mean) ** 2));

  return Math.sqrt(variance);
}

function average(values: number[]) {
  if (values.length === 0) {
    return 0;
  }

  return values.reduce((total, value) => total + value, 0) / values.length;
}

function round(value: number, digits = 0) {
  const factor = 10 ** digits;

  return Math.round(value * factor) / factor;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}
