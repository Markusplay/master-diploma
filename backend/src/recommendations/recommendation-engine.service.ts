import { Injectable } from '@nestjs/common';
import type {
  ChartPoint,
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
  locale?: string;
}

@Injectable()
export class RecommendationEngineService {
  generateRecommendations(
    input: RecommendationEngineInput,
  ): RecommendationPayload[] {
    const growth = input.overview.productGrowthTrend;
    const recommendations = [
      this.activation(growth.at(-1), growth.length, input.locale),
      this.featureRetention(input),
    ].filter((item): item is RecommendationPayload => Boolean(item));

    return recommendations
      .map((item) => ({
        ...item,
        status:
          (
            input.states.find((s) => s.id === item.id) ??
            input.states.find((s) => s.type === item.type)
          )?.status ?? 'Open',
      }))
      .sort(
        (left, right) =>
          severityRank(right.severity) - severityRank(left.severity) ||
          right.confidence - left.confidence,
      );
  }

  activation(
    point: ChartPoint | undefined,
    historyLength: number,
    locale?: string,
  ): RecommendationPayload | undefined {
    if (
      !point ||
      typeof point.signups !== 'number' ||
      point.signups <= 0 ||
      typeof point.activated !== 'number'
    )
      return undefined;
    const uk = locale === 'uk';
    const activation = (100 * point.activated) / point.signups;
    const payment =
      typeof point.paid === 'number' && point.activated > 0
        ? (100 * point.paid) / point.activated
        : undefined;
    const lowActivation = activation < 62;
    const lowPayment = payment !== undefined && payment < 35;
    if (!lowActivation && !lowPayment) return undefined;
    const gap = Math.max(0, 62 - activation);
    const reason: string[] = [];
    if (lowActivation)
      reason.push(
        uk
          ? `Активація становить ${percent(activation, uk)}, що нижче за поріг 62%.`
          : `Activation is ${percent(activation)}, below the 62% threshold.`,
      );
    if (lowPayment)
      reason.push(
        uk
          ? `Конверсія з активації в оплату становить ${percent(payment, uk)}, що нижче за поріг 35%.`
          : `Activation to paid conversion is ${percent(payment)}, below the 35% threshold.`,
      );
    const evidence: RecommendationPayload['evidence'] = [
      {
        label: uk ? 'Дата спостереження' : 'Observation date',
        value: point.date,
      },
      {
        label: uk ? 'Поточна активація' : 'Current activation rate',
        value: percent(activation, uk),
        ...(lowActivation ? { tone: 'warning' } : {}),
      },
      {
        label: uk ? 'Активації / реєстрації' : 'Activations / signups',
        value: `${point.activated} / ${point.signups}`,
      },
    ];
    if (lowActivation)
      evidence.push({
        label: uk ? 'Поріг активації' : 'Activation threshold',
        value: '62%',
      });
    if (payment !== undefined)
      evidence.push({
        label: uk ? 'Оплати / активації' : 'Payments / activations',
        value: `${point.paid} / ${point.activated} (${percent(payment, uk)})`,
      });
    if (lowPayment)
      evidence.push({
        label: uk ? 'Поріг конверсії в оплату' : 'Payment conversion threshold',
        value: '35%',
      });
    return {
      id: 'rec-activation-friction',
      type: 'activation_friction',
      conditions: [
        {
          metric: 'activationRate',
          numerator: point.activated,
          denominator: point.signups,
          value: activation,
          unit: 'percent',
          operator: '<',
          threshold: 62,
          triggered: lowActivation,
        },
        {
          metric: 'paymentConversion',
          numerator: typeof point.paid === 'number' ? point.paid : null,
          denominator: point.activated,
          value: payment ?? null,
          unit: 'percent',
          operator: '<',
          threshold: 35,
          triggered: lowPayment,
        },
      ],
      title: uk ? 'Перевірити воронку активації' : 'Reduce activation friction',
      reason: reason.join(' '),
      action: lowPayment
        ? uk
          ? 'Перевірте перехід від активації до оплати.'
          : 'Review the transition from activation to payment.'
        : uk
          ? 'Перевірте перехід від реєстрації до першої цільової дії.'
          : 'Review the transition from signup to the first key action.',
      impact: uk
        ? 'Оцініть зміну конверсії після втручання.'
        : 'Measure the conversion change after intervention.',
      relatedKpi: lowActivation
        ? uk
          ? 'Рівень активації'
          : 'Activation Rate'
        : uk
          ? 'Конверсія з активації в оплату'
          : 'Activation to paid conversion',
      evidence,
      category: 'Activation',
      severity: gap >= 3 || activation < 35 || lowPayment ? 'High' : 'Medium',
      confidence: clampInteger(82 + historyLength + Math.round(gap), 70, 95),
      status: 'Open',
    };
  }

  private featureRetention(
    input: RecommendationEngineInput,
  ): RecommendationPayload | undefined {
    const features = input.featureUsage.features;
    if (!features.length) return undefined;
    const weakest = features.reduce((lowest, feature) =>
      feature.retention < lowest.retention ? feature : lowest,
    );
    const average = round(
      features.reduce((total, feature) => total + feature.retention, 0) /
        features.length,
    );
    const gap = round(Math.max(0, average - weakest.retention));
    const byStatus =
      weakest.status === 'Warning' || weakest.status === 'Critical';
    if (!byStatus && gap < 8) return undefined;
    const uk = input.locale === 'uk';
    const statusLabel = uk
      ? ({ Critical: 'критичний', Warning: 'попередження' }[weakest.status] ??
        weakest.status)
      : weakest.status;
    const reason: string[] = [];
    if (byStatus)
      reason.push(
        uk
          ? `Статус функції «${weakest.feature}» — ${statusLabel}.`
          : `${weakest.feature} has status ${statusLabel}.`,
      );
    if (gap >= 8)
      reason.push(
        uk
          ? `Утримання нижче за середнє на ${String(gap).replace('.', ',')} в. п. за порогу 8 в. п.`
          : `Retention is ${gap} percentage points below the feature average (threshold 8 points).`,
      );
    return {
      id: 'rec-feature-retention-risk',
      type: 'feature_retention_risk',
      title: uk
        ? `Перевірити утримання для функції «${weakest.feature}»`
        : `Improve ${weakest.feature} retention`,
      reason: reason.join(' '),
      action: uk
        ? 'Порівняйте використання функції в когортах.'
        : 'Compare feature use across cohorts.',
      impact: uk
        ? 'Виміряйте зміну утримання в наступному періоді.'
        : 'Measure the change in retention in the next period.',
      relatedKpi: uk ? 'Утримання користувачів' : 'User retention',
      evidence: [
        { label: uk ? 'Функція' : 'Feature', value: weakest.feature },
        { label: uk ? 'Статус' : 'Status', value: statusLabel },
        {
          label: uk ? 'Утримання функції' : 'Feature retention',
          value: percent(weakest.retention, uk),
        },
        {
          label: uk ? 'Середнє утримання' : 'Mean retention',
          value: percent(average, uk),
        },
        {
          label: uk ? 'Відтік' : 'Churn',
          value: percent(input.retention.headline.churnRate, uk),
        },
      ],
      category: 'Engagement',
      severity:
        weakest.status === 'Critical' || gap >= 18 ? 'Critical' : 'High',
      confidence: clampInteger(
        76 +
          Math.round(Math.min(14, gap / 1.5)) +
          (weakest.status === 'Critical' ? 5 : 0),
        70,
        96,
      ),
      status: 'Open',
    };
  }
}

function severityRank(value: string) {
  return { Low: 1, Medium: 2, High: 3, Critical: 4 }[value] ?? 0;
}
function clampInteger(value: number, min: number, max: number) {
  return Math.round(Math.min(max, Math.max(min, value)));
}
function round(value: number) {
  return Math.round(value * 10) / 10;
}
function percent(value: number, uk = false) {
  const displayed = round(value);
  // Preserve the direction of comparisons immediately adjacent to a rule boundary.
  const number =
    (displayed === 62 || displayed === 35) && value !== displayed
      ? Number(value.toFixed(11))
      : displayed;
  return `${uk ? String(number).replace('.', ',') : number}%`;
}
