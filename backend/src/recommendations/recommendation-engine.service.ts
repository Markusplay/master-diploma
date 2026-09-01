import { Injectable } from '@nestjs/common';
import type {
  FeatureMetric,
  FeatureUsageAnalytics,
  OverviewDashboard,
  RetentionAnalytics,
} from '../analytics-date-range';
import type { RecommendationPayload } from '../product-analytics.types';

export interface RecommendationStateSnapshot {
  id: string;
  type: string;
  status: string;
}

export interface RecommendationEngineInput {
  overview: OverviewDashboard;
  featureUsage: FeatureUsageAnalytics;
  retention: RetentionAnalytics;
  states: RecommendationStateSnapshot[];
}

interface FunnelStepRate {
  label: string;
  rate: number;
}

@Injectable()
export class RecommendationEngineService {
  generateRecommendations(
    input: RecommendationEngineInput,
  ): RecommendationPayload[] {
    const statesById = new Map(
      input.states.map((state) => [state.id, state.status]),
    );
    const statesByType = new Map(
      input.states.map((state) => [state.type, state.status]),
    );

    return [
      this.buildActivationFrictionRecommendation(
        input.overview,
        statesById,
        statesByType,
      ),
      this.buildFeatureRetentionRiskRecommendation(
        input.featureUsage,
        input.retention,
        statesById,
        statesByType,
      ),
    ]
      .filter(
        (recommendation): recommendation is RecommendationPayload =>
          recommendation !== undefined,
      )
      .sort((left, right) => {
        const severityDelta =
          severityRank(right.severity) - severityRank(left.severity);

        return severityDelta || right.confidence - left.confidence;
      });
  }

  private buildActivationFrictionRecommendation(
    overview: OverviewDashboard,
    statesById: Map<string, string>,
    statesByType: Map<string, string>,
  ): RecommendationPayload | undefined {
    const latestGrowthPoint = overview.productGrowthTrend.at(-1);

    if (!latestGrowthPoint) {
      return undefined;
    }

    const currentActivationRate = rate(
      numberValue(latestGrowthPoint.activated),
      numberValue(latestGrowthPoint.signups),
    );
    const targetActivationRate = 62;
    const weakestStep = weakestFunnelStep(latestGrowthPoint);
    const activationGap = round(
      Math.max(0, targetActivationRate - currentActivationRate),
      1,
    );

    if (activationGap <= 0 && weakestStep.rate >= 35) {
      return undefined;
    }

    const id = 'rec-activation-friction';
    const type = 'activation_friction';
    const severity =
      activationGap >= 3 || weakestStep.rate < 35 ? 'High' : 'Medium';

    return {
      id,
      type,
      title: 'Reduce activation friction',
      reason: `Activation is ${formatPercent(currentActivationRate)} in ${String(latestGrowthPoint.date ?? 'latest period')}, below the ${formatPercent(targetActivationRate)} target. The weakest funnel conversion is ${weakestStep.label} at ${formatPercent(weakestStep.rate)}.`,
      action:
        'Analyze the weakest funnel step, simplify the onboarding path, improve first value delivery, and validate the change with an A/B test.',
      impact: `Expected activation lift of ${formatNumber(Math.max(0.2, activationGap))} percentage points and stronger downstream retention.`,
      relatedKpi: 'Activation Rate',
      evidence: [
        {
          label: 'Current activation rate',
          value: formatPercent(currentActivationRate),
          tone: 'warning',
        },
        {
          label: 'Target activation rate',
          value: formatPercent(targetActivationRate),
        },
        {
          label: 'Weakest funnel step',
          value: weakestStep.label,
        },
        {
          label: 'Weakest step conversion',
          value: formatPercent(weakestStep.rate),
          tone: weakestStep.rate < 30 ? 'critical' : 'warning',
        },
      ],
      category: 'Activation',
      severity,
      confidence: clampInteger(
        82 + overview.productGrowthTrend.length + Math.round(activationGap),
        70,
        95,
      ),
      status: statusFor(id, type, statesById, statesByType),
    };
  }

  private buildFeatureRetentionRiskRecommendation(
    featureUsage: FeatureUsageAnalytics,
    retention: RetentionAnalytics,
    statesById: Map<string, string>,
    statesByType: Map<string, string>,
  ): RecommendationPayload | undefined {
    const weakestFeature = lowestRetentionFeature(featureUsage.features);

    if (!weakestFeature) {
      return undefined;
    }

    const averageFeatureRetention = average(
      featureUsage.features.map((feature) => feature.retention),
    );
    const retentionGap = round(
      Math.max(0, averageFeatureRetention - weakestFeature.retention),
      1,
    );

    if (weakestFeature.status === 'Good' && retentionGap < 8) {
      return undefined;
    }

    const id = 'rec-feature-retention-risk';
    const type = 'feature_retention_risk';
    const severity =
      weakestFeature.status === 'Critical' || retentionGap >= 18
        ? 'Critical'
        : 'High';
    const churnReduction = round(clamp(retentionGap / 25, 0.2, 1.8), 1);

    return {
      id,
      type,
      title: `Improve ${weakestFeature.feature} retention`,
      reason: `${weakestFeature.feature} retention is ${formatPercent(weakestFeature.retention)}, below the ${formatPercent(averageFeatureRetention)} feature average by ${formatNumber(retentionGap)} percentage points while churn is ${formatPercent(retention.headline.churnRate)}.`,
      action: `Review ${weakestFeature.feature} defaults and usage triggers, reduce unnecessary prompts, add granular preferences, and monitor affected cohorts.`,
      impact: `Expected churn reduction of ${formatNumber(churnReduction)} percentage points.`,
      relatedKpi: 'Churn Rate',
      evidence: [
        {
          label: 'Feature',
          value: weakestFeature.feature,
        },
        {
          label: 'Feature retention',
          value: formatPercent(weakestFeature.retention),
          tone: 'critical',
        },
        {
          label: 'Average feature retention',
          value: formatPercent(averageFeatureRetention),
        },
        {
          label: 'Churn rate',
          value: formatPercent(retention.headline.churnRate),
          tone: 'warning',
        },
      ],
      category: 'Engagement',
      severity,
      confidence: clampInteger(
        76 +
          Math.round(Math.min(14, retentionGap / 1.5)) +
          (weakestFeature.status === 'Critical' ? 5 : 0),
        70,
        96,
      ),
      status: statusFor(id, type, statesById, statesByType),
    };
  }
}

function weakestFunnelStep(
  point: OverviewDashboard['productGrowthTrend'][number],
): FunnelStepRate {
  const signups = numberValue(point.signups);
  const activated = numberValue(point.activated);
  const paid = numberValue(point.paid);
  const steps: FunnelStepRate[] = [
    {
      label: 'Signup to activation',
      rate: rate(activated, signups),
    },
    {
      label: 'Activation to paid',
      rate: rate(paid, activated),
    },
  ];

  return steps.reduce((lowest, step) =>
    step.rate < lowest.rate ? step : lowest,
  );
}

function lowestRetentionFeature(features: FeatureMetric[]) {
  return features.reduce<FeatureMetric | undefined>(
    (lowest, feature) =>
      !lowest || feature.retention < lowest.retention ? feature : lowest,
    undefined,
  );
}

function statusFor(
  id: string,
  type: string,
  statesById: Map<string, string>,
  statesByType: Map<string, string>,
) {
  return statesById.get(id) ?? statesByType.get(type) ?? 'Open';
}

function numberValue(value: string | number | undefined) {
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

function formatPercent(value: number) {
  return `${formatNumber(value)}%`;
}

function formatNumber(value: number) {
  return String(round(value, 1));
}

function severityRank(severity: string) {
  return { Low: 1, Medium: 2, High: 3, Critical: 4 }[severity] ?? 0;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function clampInteger(value: number, min: number, max: number) {
  return Math.round(clamp(value, min, max));
}

function round(value: number, digits = 0) {
  const factor = 10 ** digits;

  return Math.round(value * factor) / factor;
}
