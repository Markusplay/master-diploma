jest.mock('./prisma.service', () => ({
  PrismaService: class PrismaService {},
}));

import type { PrismaService } from './prisma.service';
import type { ForecastingService } from './forecasting/forecasting.service';
import { ProductAnalyticsService } from './product-analytics.service';
import type { RecommendationEngineService } from './recommendations/recommendation-engine.service';

const user = {
  id: 'usr-admin',
  name: 'Marta Kovalenko',
  email: 'admin@analytics.local',
  role: 'Admin',
  createdAt: new Date('2025-09-01T00:00:00.000Z'),
  avatarInitials: 'MK',
};

const overviewPayload = {
  kpis: [
    {
      id: 'dau',
      label: 'DAU',
      value: '12,000',
      rawValue: 12000,
      delta: 8.2,
      comparison: 'vs previous period',
      trend: [9700, 10120, 10500, 11080, 11320, 11800, 12000],
      status: 'Good',
      format: 'number',
    },
  ],
  health: {
    score: 82,
    level: 'Good',
    dimensions: [],
  },
  activeUsersTrend: [
    { date: 'May', dau: 11200, wau: 30900, mau: 48200 },
    { date: 'Jun', dau: 12000, wau: 32400, mau: 50000 },
  ],
  revenueTrend: [
    { date: 'May', mrr: 116800, arr: 1401600 },
    { date: 'Jun', mrr: 120000, arr: 1440000 },
  ],
  productGrowthTrend: [
    { date: 'May', signups: 8700, activated: 5040, paid: 1550 },
    { date: 'Jun', signups: 9200, activated: 5370, paid: 1710 },
  ],
  retentionTrend: [
    { date: 'May', day1: 74, day7: 51, day30: 39, day90: 27 },
    { date: 'Jun', day1: 75, day7: 53, day30: 42, day90: 29 },
  ],
  churnTrend: [
    { date: 'May', churn: 3.9 },
    { date: 'Jun', churn: 3.7 },
  ],
};

const featureUsagePayload = {
  features: [
    {
      id: 'feat-notifications',
      feature: 'Notifications',
      adoption: 31,
      engagement: 29,
      retention: 34,
      users: 15500,
      status: 'Critical',
    },
  ],
  adoptionTrend: [],
  popularity: [],
  featureRetention: [],
};

const retentionPayload = {
  headline: {
    retentionRate: 42.7,
    churnRate: 3.7,
    returningUsers: 21400,
  },
  curves: [],
  cohorts: [],
  churnReasons: [],
};

describe('ProductAnalyticsService', () => {
  let service: ProductAnalyticsService;
  let prisma: {
    analyticsDocument: {
      findUniqueOrThrow: jest.Mock;
    };
    user: {
      findUnique: jest.Mock;
      findFirstOrThrow: jest.Mock;
    };
    recommendationState: {
      findMany: jest.Mock;
      upsert: jest.Mock;
    };
  };
  let forecastingService: {
    generateForecasts: jest.Mock;
  };
  let recommendationEngine: {
    generateRecommendations: jest.Mock;
  };

  beforeEach(() => {
    prisma = {
      analyticsDocument: {
        findUniqueOrThrow: jest.fn(),
      },
      user: {
        findUnique: jest.fn(),
        findFirstOrThrow: jest.fn(),
      },
      recommendationState: {
        findMany: jest.fn(),
        upsert: jest.fn(),
      },
    };
    forecastingService = {
      generateForecasts: jest.fn(),
    };
    recommendationEngine = {
      generateRecommendations: jest.fn(),
    };
    service = new ProductAnalyticsService(
      prisma as unknown as PrismaService,
      forecastingService as unknown as ForecastingService,
      recommendationEngine as unknown as RecommendationEngineService,
    );
  });

  it('returns overview dashboard data from the database document table', async () => {
    prisma.analyticsDocument.findUniqueOrThrow.mockResolvedValue({
      payload: overviewPayload,
    });

    await expect(
      service.getOverview({ startDate: '2026-06-10', endDate: '2026-06-24' }),
    ).resolves.toMatchObject({
      activeUsersTrend: [
        { date: 'May', dau: 11200 },
        { date: 'Jun', dau: 12000 },
      ],
      kpis: [
        {
          id: 'dau',
          rawValue: 11600,
          value: '11,600',
        },
      ],
    });
  });

  it('logs in a seeded user and resolves current user from token', async () => {
    prisma.user.findUnique.mockResolvedValue(user);

    const authResponse = await service.login({
      email: 'admin@analytics.local',
      password: 'password',
    });

    prisma.user.findUnique.mockResolvedValue(user);

    await expect(
      service.getCurrentUser(`Bearer ${authResponse.token}`),
    ).resolves.toMatchObject({
      email: 'admin@analytics.local',
      role: 'Admin',
    });
  });

  it('updates generated recommendation state in the database', async () => {
    const generatedRecommendations = [
      {
        id: 'rec-activation-friction',
        type: 'activation_friction',
        titleKey: 'recommendations.activationFriction.title',
        reasonKey: 'recommendations.activationFriction.reason',
        actionKey: 'recommendations.activationFriction.action',
        impactKey: 'recommendations.activationFriction.impact',
        relatedKpiKey: 'recommendations.kpi.activationRate',
        variables: [{ key: 'currentActivationRate', value: '58.4%' }],
        evidence: [
          {
            labelKey: 'recommendations.evidence.currentActivationRate',
            value: '58.4%',
          },
        ],
        category: 'Activation',
        severity: 'High',
        confidence: 91,
        status: 'Open',
      },
    ];

    prisma.analyticsDocument.findUniqueOrThrow.mockImplementation(
      ({ where }: { where: { key: string } }) =>
        Promise.resolve({
          payload:
            where.key === 'featureUsage'
              ? featureUsagePayload
              : where.key === 'retentionAnalytics'
                ? retentionPayload
                : overviewPayload,
        }),
    );
    prisma.recommendationState.findMany.mockResolvedValue([]);
    prisma.recommendationState.upsert.mockResolvedValue({
      id: 'rec-activation-friction',
      type: 'activation_friction',
      status: 'Done',
    });
    recommendationEngine.generateRecommendations.mockReturnValue(
      generatedRecommendations,
    );

    await expect(
      service.updateRecommendationStatus('rec-activation-friction', 'Done'),
    ).resolves.toMatchObject({
      id: 'rec-activation-friction',
      titleKey: 'recommendations.activationFriction.title',
      variables: [{ key: 'currentActivationRate', value: '58.4%' }],
      status: 'Done',
    });
    expect(prisma.recommendationState.upsert).toHaveBeenCalledWith({
      where: { id: 'rec-activation-friction' },
      create: {
        id: 'rec-activation-friction',
        type: 'activation_friction',
        status: 'Done',
      },
      update: { status: 'Done', type: 'activation_friction' },
    });
  });

  it('generates recommendations from analytics documents', async () => {
    const generatedRecommendations = [
      {
        id: 'rec-activation-friction',
        type: 'activation_friction',
        titleKey: 'recommendations.activationFriction.title',
        reasonKey: 'recommendations.activationFriction.reason',
        actionKey: 'recommendations.activationFriction.action',
        impactKey: 'recommendations.activationFriction.impact',
        relatedKpiKey: 'recommendations.kpi.activationRate',
        variables: [{ key: 'currentActivationRate', value: '58.4%' }],
        evidence: [],
        category: 'Activation',
        severity: 'High',
        confidence: 91,
        status: 'Open',
      },
    ];

    prisma.analyticsDocument.findUniqueOrThrow.mockImplementation(
      ({ where }: { where: { key: string } }) =>
        Promise.resolve({
          payload:
            where.key === 'featureUsage'
              ? featureUsagePayload
              : where.key === 'retentionAnalytics'
                ? retentionPayload
                : overviewPayload,
        }),
    );
    prisma.recommendationState.findMany.mockResolvedValue([
      {
        id: 'rec-activation-friction',
        type: 'activation_friction',
        status: 'Accepted',
      },
    ]);
    recommendationEngine.generateRecommendations.mockReturnValue(
      generatedRecommendations,
    );

    await expect(service.getRecommendations()).resolves.toBe(
      generatedRecommendations,
    );
    expect(recommendationEngine.generateRecommendations).toHaveBeenCalledWith({
      overview: overviewPayload,
      featureUsage: featureUsagePayload,
      retention: retentionPayload,
      states: [
        {
          id: 'rec-activation-friction',
          type: 'activation_friction',
          status: 'Accepted',
        },
      ],
    });
  });

  it('generates forecasts dynamically from historical analytics documents', async () => {
    const revenuePayload = {
      metrics: [
        {
          id: 'ltv',
          trend: [430, 448],
        },
        {
          id: 'paying-users',
          trend: [2120, 2290],
        },
      ],
      growth: [
        { date: 'May', mrr: 116800, arr: 1401600 },
        { date: 'Jun', mrr: 120000, arr: 1440000 },
      ],
      bySegment: [],
      byPlan: [],
      topSegments: [],
    };
    const generatedForecasts = [{ id: 'forecast-dau', metric: 'DAU' }];

    prisma.analyticsDocument.findUniqueOrThrow.mockImplementation(
      ({ where }: { where: { key: string } }) =>
        Promise.resolve({
          payload:
            where.key === 'revenueAnalytics' ? revenuePayload : overviewPayload,
        }),
    );
    forecastingService.generateForecasts.mockReturnValue(generatedForecasts);

    await expect(
      service.getForecasts(
        { startDate: '2026-06-10', endDate: '2026-06-24' },
        14,
      ),
    ).resolves.toBe(generatedForecasts);
    expect(forecastingService.generateForecasts).toHaveBeenCalledWith(
      expect.objectContaining({
        overview: overviewPayload,
        revenue: revenuePayload,
        horizonDays: 14,
      }),
    );
  });
});
