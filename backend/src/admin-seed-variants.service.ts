import { promises as fs } from 'node:fs';
import path from 'node:path';
import { Injectable, NotFoundException } from '@nestjs/common';
import type { ExperimentMetric, SegmentMetric } from '@prisma/client';
import { PrismaService } from './prisma.service';

type KpiStatus = 'Good' | 'Warning' | 'Critical';

interface SeedVariantMetricProfile {
  dau: number;
  wau: number;
  mau: number;
  signups: number;
  activationRate: number;
  paidConversionRate: number;
  retentionDay30: number;
  churnRate: number;
  mrr: number;
  arr: number;
  ltv: number;
  payingUsers: number;
  healthScore: number;
}

interface SeedVariantFeatureProfile {
  id: string;
  feature: string;
  adoption: number;
  engagement: number;
  retention: number;
  users: number;
  status: KpiStatus;
}

interface SeedVariantFile {
  id: string;
  name: string;
  description: string;
  qualityLabel: string;
  trendStartFactor: number;
  metrics: SeedVariantMetricProfile;
  features: SeedVariantFeatureProfile[];
}

interface ChartPoint {
  date: string;
  [key: string]: string | number;
}

export interface SeedVariantSummary {
  id: string;
  name: string;
  description: string;
  qualityLabel: string;
  metrics: SeedVariantMetricProfile;
}

export interface AppliedSeedVariant extends SeedVariantSummary {
  appliedAt: string;
}

const VARIANT_IDS = ['1', '2', '3', '4', '5'] as const;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];

@Injectable()
export class AdminSeedVariantsService {
  constructor(private readonly prisma: PrismaService) {}

  async listVariants(): Promise<SeedVariantSummary[]> {
    const variants = await Promise.all(
      VARIANT_IDS.map((variantId) => this.readVariant(variantId)),
    );

    return variants.map(toSummary);
  }

  async applyVariant(id: string): Promise<AppliedSeedVariant> {
    const variant = await this.readVariant(id);
    const data = buildVariantData(variant);

    await this.prisma.$transaction(async (transaction) => {
      await transaction.recommendationState.deleteMany();
      await Promise.all(
        Object.entries(data.analyticsDocuments).map(([key, payload]) =>
          transaction.analyticsDocument.upsert({
            where: { key },
            create: { key, payload },
            update: { payload },
          }),
        ),
      );
      await transaction.cohortRow.deleteMany();
      await transaction.segmentMetric.deleteMany();
      await transaction.experimentMetric.deleteMany();
      await transaction.report.deleteMany();
      await transaction.cohortRow.createMany({ data: data.cohorts });
      await transaction.segmentMetric.createMany({ data: data.segments });
      await transaction.experimentMetric.createMany({ data: data.experiments });
      await transaction.report.createMany({ data: data.reports });
    });

    return {
      ...toSummary(variant),
      appliedAt: new Date().toISOString(),
    };
  }

  private async readVariant(id: string) {
    if (!VARIANT_IDS.includes(id as (typeof VARIANT_IDS)[number])) {
      throw new NotFoundException(`Seed variant ${id} does not exist.`);
    }

    const filePath = path.join(
      process.cwd(),
      'prisma',
      'seed-variants',
      `${id}.json`,
    );
    const rawVariant = JSON.parse(
      await fs.readFile(filePath, 'utf8'),
    ) as unknown;

    return parseSeedVariant(rawVariant);
  }
}

function buildVariantData(variant: SeedVariantFile) {
  const metrics = variant.metrics;
  const activeUsersTrend = buildActiveUsersTrend(variant);
  const productGrowthTrend = buildProductGrowthTrend(variant);
  const retentionTrend = buildRetentionTrend(variant);
  const churnTrend = buildChurnTrend(variant);
  const revenueTrend = buildRevenueTrend(variant);
  const activationTrend = productGrowthTrend.map((point) =>
    rate(numberValue(point.activated), numberValue(point.signups)),
  );
  const dauTrend = activeUsersTrend.map((point) => numberValue(point.dau));
  const mrrTrend = revenueTrend.map((point) => numberValue(point.mrr));
  const arrTrend = revenueTrend.map((point) => numberValue(point.arr));
  const ltvTrend = buildNumberTrend(metrics.ltv, variant.trendStartFactor);
  const payingUsersTrend = buildNumberTrend(
    metrics.payingUsers,
    variant.trendStartFactor,
  );
  const overviewKpis = [
    buildKpi('dau', 'DAU', dauTrend, 'number', 'daily active users'),
    buildKpi(
      'activation',
      'Activation Rate',
      activationTrend,
      'percent',
      'signup to key action',
    ),
    buildKpi(
      'retention',
      'Retention Rate',
      retentionTrend.map((point) => numberValue(point.day30)),
      'percent',
      'month 1 retention',
    ),
    buildKpi('mrr', 'MRR', mrrTrend, 'currency', 'monthly recurring revenue'),
    buildKpi('arr', 'ARR', arrTrend, 'currency', 'annual run rate'),
    buildKpi('ltv', 'LTV', ltvTrend, 'currency', 'customer lifetime value'),
  ];
  const overviewDashboard = {
    kpis: overviewKpis,
    health: buildHealth(metrics),
    activeUsersTrend,
    revenueTrend,
    productGrowthTrend,
    retentionTrend,
    churnTrend,
  };
  const eventsAnalytics = buildEventsAnalytics(variant, productGrowthTrend);
  const funnelAnalytics = buildFunnelAnalytics(variant, productGrowthTrend);
  const retentionAnalytics = buildRetentionAnalytics(variant, retentionTrend);
  const cohorts = buildCohorts(variant);
  const segments = buildSegments(variant);
  const featureUsage = buildFeatureUsage(variant);
  const experiments = buildExperiments(variant);
  const revenueAnalytics = {
    metrics: [
      ...overviewKpis.filter((metric) =>
        ['mrr', 'arr', 'ltv'].includes(metric.id),
      ),
      buildKpi(
        'paying-users',
        'Paying Users',
        payingUsersTrend,
        'number',
        'paying users',
      ),
    ],
    growth: revenueTrend,
    bySegment: [
      { date: 'Enterprise', revenue: round(metrics.mrr * 0.43) },
      { date: 'SMB', revenue: round(metrics.mrr * 0.29) },
      { date: 'Startup', revenue: round(metrics.mrr * 0.2) },
      { date: 'Education', revenue: round(metrics.mrr * 0.08) },
    ],
    byPlan: [
      { date: 'Free to Pro', revenue: round(metrics.mrr * 0.18) },
      { date: 'Pro', revenue: round(metrics.mrr * 0.34) },
      { date: 'Team', revenue: round(metrics.mrr * 0.27) },
      { date: 'Enterprise', revenue: round(metrics.mrr * 0.21) },
    ],
    topSegments: [
      {
        id: 'rev-enterprise',
        segment: 'Enterprise Users',
        mrr: round(metrics.mrr * 0.43),
        arr: round(metrics.arr * 0.43),
        arpu: round((metrics.mrr / Math.max(1, metrics.payingUsers)) * 3.1),
        ltv: round(metrics.ltv * 2.8),
        payingUsers: round(metrics.payingUsers * 0.19),
      },
      {
        id: 'rev-power',
        segment: 'Power Users',
        mrr: round(metrics.mrr * 0.31),
        arr: round(metrics.arr * 0.31),
        arpu: round((metrics.mrr / Math.max(1, metrics.payingUsers)) * 2.2),
        ltv: round(metrics.ltv * 1.8),
        payingUsers: round(metrics.payingUsers * 0.24),
      },
    ],
  };

  return {
    analyticsDocuments: {
      overview: overviewDashboard,
      eventsAnalytics,
      funnelAnalytics,
      retentionAnalytics,
      featureUsage,
      revenueAnalytics,
    },
    cohorts,
    segments,
    experiments,
    reports: buildReports(variant),
  };
}

function buildActiveUsersTrend(variant: SeedVariantFile) {
  return MONTHS.map((date, index) => ({
    date,
    dau: trendValue(variant.metrics.dau, variant.trendStartFactor, index),
    wau: trendValue(variant.metrics.wau, variant.trendStartFactor, index),
    mau: trendValue(variant.metrics.mau, variant.trendStartFactor, index),
  }));
}

function buildProductGrowthTrend(variant: SeedVariantFile) {
  return MONTHS.map((date, index) => {
    const signups = trendValue(
      variant.metrics.signups,
      variant.trendStartFactor,
      index,
    );
    const activated = round((signups * variant.metrics.activationRate) / 100);
    const paid = round((activated * variant.metrics.paidConversionRate) / 100);

    return { date, signups, activated, paid };
  });
}

function buildRetentionTrend(variant: SeedVariantFile) {
  return MONTHS.map((date, index) => {
    const day30 = trendValue(
      variant.metrics.retentionDay30,
      variant.trendStartFactor,
      index,
      1,
    );

    return {
      date,
      day1: clamp(round(day30 + 34, 1), 0, 96),
      day7: clamp(round(day30 + 14, 1), 0, 88),
      day30,
      day90: clamp(round(day30 - 13, 1), 0, 78),
    };
  });
}

function buildChurnTrend(variant: SeedVariantFile) {
  const startFactor = variant.trendStartFactor >= 1 ? 0.78 : 1.35;

  return MONTHS.map((date, index) => ({
    date,
    churn: trendValue(variant.metrics.churnRate, startFactor, index, 1),
  }));
}

function buildRevenueTrend(variant: SeedVariantFile) {
  return MONTHS.map((date, index) => ({
    date,
    mrr: trendValue(variant.metrics.mrr, variant.trendStartFactor, index),
    arr: trendValue(variant.metrics.arr, variant.trendStartFactor, index),
  }));
}

function buildEventsAnalytics(
  variant: SeedVariantFile,
  productGrowthTrend: ChartPoint[],
) {
  const latestGrowth = productGrowthTrend.at(-1);
  const dau = variant.metrics.dau;
  const signups = numberValue(latestGrowth?.signups);
  const activated = numberValue(latestGrowth?.activated);
  const paid = numberValue(latestGrowth?.paid);

  return {
    events: [
      {
        id: 'evt-1',
        name: 'page_view',
        type: 'Engagement',
        totalCount: round(dau * 96),
        uniqueUsers: round(variant.metrics.mau * 0.92),
        averagePerUser: 25.5,
        trend: trendDelta(variant),
      },
      {
        id: 'evt-2',
        name: 'signup',
        type: 'Acquisition',
        totalCount: signups,
        uniqueUsers: round(signups * 0.98),
        averagePerUser: 1,
        trend: trendDelta(variant) * 0.6,
      },
      {
        id: 'evt-3',
        name: 'onboarding_completed',
        type: 'Activation',
        totalCount: activated,
        uniqueUsers: round(activated * 0.99),
        averagePerUser: 1,
        trend: variant.metrics.activationRate >= 62 ? 4.2 : -6.8,
      },
      {
        id: 'evt-4',
        name: 'purchase_completed',
        type: 'Revenue',
        totalCount: paid,
        uniqueUsers: round(paid * 0.96),
        averagePerUser: 1.04,
        trend: trendDelta(variant) * 0.7,
      },
    ],
    frequency: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map((date, index) => ({
      date,
      events: round(dau * (13 + index * 0.7)),
      uniqueUsers: round(dau * (0.92 + index * 0.03)),
    })),
    topEvents: [
      { date: 'page_view', count: round(dau * 96) },
      { date: 'file_uploaded', count: round(dau * 7.2) },
      { date: 'share_clicked', count: round(dau * 3.4) },
      { date: 'invite_sent', count: round(dau * 2.2) },
    ],
    distribution: [
      { date: 'Engagement', value: 68 },
      { date: 'Activation', value: 14 },
      { date: 'Revenue', value: 8 },
      { date: 'Acquisition', value: 7 },
    ],
  };
}

function buildFunnelAnalytics(
  variant: SeedVariantFile,
  productGrowthTrend: ChartPoint[],
) {
  const latestGrowth = productGrowthTrend.at(-1);
  const visits = round(variant.metrics.signups / 0.078);
  const signups = numberValue(latestGrowth?.signups);
  const activated = numberValue(latestGrowth?.activated);
  const paid = numberValue(latestGrowth?.paid);

  return {
    steps: [
      {
        id: 'visit',
        label: 'Visit',
        users: visits,
        conversion: 100,
        dropOff: 0,
      },
      {
        id: 'signup',
        label: 'Signup',
        users: signups,
        conversion: round((signups / visits) * 100, 1),
        dropOff: round(100 - (signups / visits) * 100, 1),
      },
      {
        id: 'onboarding',
        label: 'Onboarding',
        users: activated,
        conversion: variant.metrics.activationRate,
        dropOff: round(100 - variant.metrics.activationRate, 1),
      },
      {
        id: 'purchase',
        label: 'Purchase',
        users: paid,
        conversion: variant.metrics.paidConversionRate,
        dropOff: round(100 - variant.metrics.paidConversionRate, 1),
      },
    ],
    overallConversion: round((paid / visits) * 100, 2),
    insights:
      variant.metrics.healthScore >= 80
        ? [
            'Activation and retention are above target for the selected dataset.',
            'High-intent cohorts are converting into paid users efficiently.',
            'Revenue expansion is supported by strong feature engagement.',
          ]
        : [
            'Signup to activation conversion is below target.',
            'Feature engagement is concentrated in fewer retained cohorts.',
            'Purchase drop-off is creating revenue pressure.',
          ],
  };
}

function buildRetentionAnalytics(
  variant: SeedVariantFile,
  retentionTrend: ChartPoint[],
) {
  return {
    headline: {
      retentionRate: variant.metrics.retentionDay30,
      churnRate: variant.metrics.churnRate,
      returningUsers: round(
        variant.metrics.mau * (variant.metrics.retentionDay30 / 100),
      ),
    },
    curves: retentionTrend,
    cohorts: [
      { date: 'Week 0', newUsers: 100, returningUsers: 100 },
      {
        date: 'Week 1',
        newUsers: 62,
        returningUsers: clamp(variant.metrics.retentionDay30 + 23, 20, 92),
      },
      {
        date: 'Week 2',
        newUsers: 48,
        returningUsers: clamp(variant.metrics.retentionDay30 + 12, 12, 82),
      },
      {
        date: 'Week 3',
        newUsers: 39,
        returningUsers: clamp(variant.metrics.retentionDay30 + 5, 8, 72),
      },
    ],
    churnReasons: [
      {
        date: 'Missing feature',
        value: round(variant.metrics.churnRate * 5.2, 1),
      },
      { date: 'Budget', value: round(variant.metrics.churnRate * 3.1, 1) },
      {
        date: 'Setup friction',
        value: round((100 - variant.metrics.activationRate) * 0.38, 1),
      },
      {
        date: 'Low usage',
        value: round(
          (100 -
            average(variant.features.map((feature) => feature.engagement))) *
            0.22,
          1,
        ),
      },
    ],
  };
}

function buildCohorts(variant: SeedVariantFile) {
  return ['Jan 2026', 'Feb 2026', 'Mar 2026'].map((cohort, index) => {
    const retention = clamp(
      variant.metrics.retentionDay30 - 6 + index * 4,
      8,
      78,
    );

    return {
      id: `coh-${index + 1}`,
      cohort,
      source: ['Organic', 'Google Ads', 'Product Hunt'][index],
      plan: ['Free', 'Pro', 'Team'][index],
      users: round(variant.metrics.signups * (0.62 + index * 0.08)),
      week0: 100,
      week1: clamp(retention + 22, 20, 92),
      week2: clamp(retention + 13, 12, 84),
      week3: clamp(retention + 6, 8, 78),
      week4: retention,
      month2: clamp(retention - 8, 4, 70),
      month3: clamp(retention - 14, 2, 64),
    };
  });
}

function buildSegments(variant: SeedVariantFile): SegmentMetric[] {
  const metrics = variant.metrics;

  return [
    {
      id: 'seg-new',
      segment: 'New Users',
      users: metrics.signups,
      retention: clamp(metrics.retentionDay30 - 10, 5, 88),
      revenue: round(metrics.mrr * 0.16),
      churn: clamp(metrics.churnRate * 1.55, 0.4, 18),
      ltv: round(metrics.ltv * 0.38),
    },
    {
      id: 'seg-active',
      segment: 'Active Users',
      users: metrics.wau,
      retention: clamp(metrics.retentionDay30 + 12, 15, 94),
      revenue: round(metrics.mrr * 0.45),
      churn: clamp(metrics.churnRate * 0.78, 0.2, 14),
      ltv: metrics.ltv,
    },
    {
      id: 'seg-power',
      segment: 'Power Users',
      users: round(metrics.wau * 0.17),
      retention: clamp(metrics.retentionDay30 + 28, 25, 98),
      revenue: round(metrics.mrr * 0.28),
      churn: clamp(metrics.churnRate * 0.38, 0.1, 8),
      ltv: round(metrics.ltv * 2.15),
    },
    {
      id: 'seg-enterprise',
      segment: 'Enterprise Users',
      users: round(metrics.payingUsers * 0.22),
      retention: clamp(metrics.retentionDay30 + 32, 30, 99),
      revenue: round(metrics.mrr * 0.38),
      churn: clamp(metrics.churnRate * 0.48, 0.1, 10),
      ltv: round(metrics.ltv * 4.2),
    },
  ];
}

function buildFeatureUsage(variant: SeedVariantFile) {
  const features = variant.features;
  const adoptionTrend = MONTHS.slice(0, 4).map((date, index) => {
    const point: ChartPoint = { date };

    for (const feature of features) {
      point[featureKey(feature.id)] = trendValue(
        feature.adoption,
        variant.trendStartFactor,
        index,
        1,
        4,
      );
    }

    return point;
  });

  return {
    features,
    adoptionTrend,
    popularity: features
      .map((feature) => ({ date: feature.feature, users: feature.users }))
      .sort((left, right) => right.users - left.users),
    featureRetention: features.map((feature) => ({
      date: feature.feature,
      retention: feature.retention,
    })),
  };
}

function buildExperiments(variant: SeedVariantFile): ExperimentMetric[] {
  const strong = variant.metrics.healthScore >= 75;

  return [
    {
      id: 'exp-1',
      name: 'Onboarding Checklist Simplification',
      startDate: '2026-05-12',
      endDate: '2026-06-24',
      variantA: 'Current checklist',
      variantB: 'Three-step checklist',
      conversion: round(
        Math.max(4, (100 - variant.metrics.activationRate) / 3),
        1,
      ),
      confidence: strong ? 96 : 84,
      winner: strong ? 'Variant B' : 'Inconclusive',
      activationUplift: round(
        Math.max(1.2, (70 - variant.metrics.activationRate) / 2),
        1,
      ),
      revenueUplift: strong ? 4.6 : 1.2,
      retentionUplift: strong ? 6.1 : 2.3,
      status: 'Running',
    },
    {
      id: 'exp-2',
      name: 'Annual Plan Value Messaging',
      startDate: '2026-04-01',
      endDate: '2026-05-20',
      variantA: 'Savings headline',
      variantB: 'ROI calculator',
      conversion: round(Math.max(3, variant.metrics.paidConversionRate / 3), 1),
      confidence: strong ? 92 : 79,
      winner: strong ? 'Variant B' : 'Variant A',
      activationUplift: strong ? 2.1 : 0.7,
      revenueUplift: strong ? 11.7 : 2.8,
      retentionUplift: strong ? 1.9 : 0.5,
      status: 'Completed',
    },
  ];
}

function buildReports(variant: SeedVariantFile) {
  return [
    {
      id: 'report-1',
      name: 'Executive Summary',
      type: 'Executive Summary',
      owner: 'Marta Kovalenko',
      updatedAt: '2026-06-17',
      status: 'Ready',
      preview: `${variant.name}: product health score is ${variant.metrics.healthScore}/100 with ${variant.qualityLabel.toLowerCase()} KPI performance.`,
    },
    {
      id: 'report-2',
      name: 'Product Performance',
      type: 'Product Performance',
      owner: 'Denys Petrenko',
      updatedAt: '2026-06-16',
      status: 'Scheduled',
      preview: `${variant.description} Recommendations are generated dynamically from this active seed variant.`,
    },
  ];
}

function buildHealth(metrics: SeedVariantMetricProfile) {
  return {
    score: metrics.healthScore,
    level: healthLevel(metrics.healthScore),
    dimensions: [
      {
        label: 'Retention',
        score: clamp(metrics.retentionDay30 * 1.7, 0, 100),
        weight: 0.25,
        value: formatPercent(metrics.retentionDay30),
      },
      {
        label: 'Activation',
        score: clamp(metrics.activationRate * 1.15, 0, 100),
        weight: 0.2,
        value: formatPercent(metrics.activationRate),
      },
      {
        label: 'Revenue',
        score: clamp((metrics.mrr / 185000) * 95, 0, 100),
        weight: 0.25,
        value: `${formatCurrency(metrics.mrr)} MRR`,
      },
      {
        label: 'Growth',
        score: clamp((metrics.dau / 18000) * 92, 0, 100),
        weight: 0.15,
        value: formatNumber(metrics.dau),
      },
      {
        label: 'Engagement',
        score: clamp(96 - metrics.churnRate * 6, 0, 100),
        weight: 0.15,
        value: `${formatPercent(metrics.churnRate)} churn`,
      },
    ],
  };
}

function buildKpi(
  id: string,
  label: string,
  trend: number[],
  format: string,
  comparison: string,
) {
  const current = trend.at(-1) ?? 0;
  const previous = trend.length > 1 ? (trend.at(-2) ?? current) : current;

  return {
    id,
    label,
    value: formatMetricValue(current, format),
    rawValue: round(current, format === 'currency' ? 0 : 1),
    delta:
      format === 'percent'
        ? round(current - previous, 1)
        : percentChange(current, previous),
    comparison,
    trend,
    status: metricStatus(id, current),
    format,
  };
}

function trendValue(
  latest: number,
  startFactor: number,
  index: number,
  digits = 0,
  pointCount = MONTHS.length,
) {
  const start = latest * startFactor;
  const progress = pointCount <= 1 ? 1 : index / (pointCount - 1);

  return round(start + (latest - start) * progress, digits);
}

function buildNumberTrend(latest: number, startFactor: number) {
  return MONTHS.map((_, index) => trendValue(latest, startFactor, index));
}

function featureKey(featureId: string) {
  return featureId.replace('feat-', '').replace(/-/g, '');
}

function metricStatus(id: string, value: number): KpiStatus {
  if (id === 'activation' && value < 45) {
    return 'Critical';
  }

  if (id === 'activation' && value < 62) {
    return 'Warning';
  }

  if (id === 'retention' && value < 25) {
    return 'Critical';
  }

  if (id === 'retention' && value < 38) {
    return 'Warning';
  }

  return 'Good';
}

function trendDelta(variant: SeedVariantFile) {
  return round((1 - variant.trendStartFactor) * 40, 1);
}

function toSummary(variant: SeedVariantFile): SeedVariantSummary {
  return {
    id: variant.id,
    name: variant.name,
    description: variant.description,
    qualityLabel: variant.qualityLabel,
    metrics: variant.metrics,
  };
}

function parseSeedVariant(value: unknown): SeedVariantFile {
  if (!isRecord(value)) {
    throw new Error('Seed variant must be an object.');
  }

  return {
    id: stringValue(value.id),
    name: stringValue(value.name),
    description: stringValue(value.description),
    qualityLabel: stringValue(value.qualityLabel),
    trendStartFactor: numericValue(value.trendStartFactor),
    metrics: parseMetrics(value.metrics),
    features: parseFeatures(value.features),
  };
}

function parseMetrics(value: unknown): SeedVariantMetricProfile {
  if (!isRecord(value)) {
    throw new Error('Seed variant metrics must be an object.');
  }

  return {
    dau: numericValue(value.dau),
    wau: numericValue(value.wau),
    mau: numericValue(value.mau),
    signups: numericValue(value.signups),
    activationRate: numericValue(value.activationRate),
    paidConversionRate: numericValue(value.paidConversionRate),
    retentionDay30: numericValue(value.retentionDay30),
    churnRate: numericValue(value.churnRate),
    mrr: numericValue(value.mrr),
    arr: numericValue(value.arr),
    ltv: numericValue(value.ltv),
    payingUsers: numericValue(value.payingUsers),
    healthScore: numericValue(value.healthScore),
  };
}

function parseFeatures(value: unknown): SeedVariantFeatureProfile[] {
  if (!Array.isArray(value)) {
    throw new Error('Seed variant features must be an array.');
  }

  return value.map((feature) => {
    if (!isRecord(feature)) {
      throw new Error('Seed variant feature must be an object.');
    }

    return {
      id: stringValue(feature.id),
      feature: stringValue(feature.feature),
      adoption: numericValue(feature.adoption),
      engagement: numericValue(feature.engagement),
      retention: numericValue(feature.retention),
      users: numericValue(feature.users),
      status: parseStatus(feature.status),
    };
  });
}

function parseStatus(value: unknown): KpiStatus {
  if (value === 'Good' || value === 'Warning' || value === 'Critical') {
    return value;
  }

  throw new Error('Seed variant status must be Good, Warning, or Critical.');
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function stringValue(value: unknown) {
  if (typeof value !== 'string') {
    throw new Error('Seed variant field must be a string.');
  }

  return value;
}

function numericValue(value: unknown) {
  if (typeof value !== 'number' || Number.isNaN(value)) {
    throw new Error('Seed variant field must be a number.');
  }

  return value;
}

function numberValue(value: string | number | undefined) {
  return typeof value === 'number' ? value : 0;
}

function rate(numerator: number, denominator: number) {
  return denominator > 0 ? round((numerator / denominator) * 100, 1) : 0;
}

function average(values: number[]) {
  return values.length
    ? values.reduce((total, value) => total + value, 0) / values.length
    : 0;
}

function percentChange(current: number, previous: number) {
  return previous > 0 ? round(((current - previous) / previous) * 100, 1) : 0;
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
    return formatPercent(value);
  }

  return formatNumber(value);
}

function formatNumber(value: number) {
  return new Intl.NumberFormat('en-US', {
    maximumFractionDigits: 0,
  }).format(Math.round(value));
}

function formatPercent(value: number) {
  return `${round(value, 1)}%`;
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

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function round(value: number, digits = 0) {
  const factor = 10 ** digits;

  return Math.round(value * factor) / factor;
}
