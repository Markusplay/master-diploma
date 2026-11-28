import {
  RecommendationEngineService,
  type RecommendationEngineInput,
} from './recommendation-engine.service';

describe('RecommendationEngineService', () => {
  it('explains the payment-only trigger using its counts in either language', () => {
    const engine = new RecommendationEngineService();
    const point = { date: '2026-11-01', signups: 100, activated: 70, paid: 20 };
    const uk = engine.activation(point, 1, 'uk');
    expect(uk?.reason).toBe(
      'Конверсія з активації в оплату становить 28,6%, що нижче за поріг 35%.',
    );
    expect(uk?.evidence).toContainEqual({
      label: 'Оплати / активації',
      value: '20 / 70 (28,6%)',
    });
    expect(uk?.relatedKpi).toBe('Конверсія з активації в оплату');
    expect(engine.activation(point, 1)?.reason).not.toContain('62%');
    expect(
      engine.activation({ ...point, activated: 0, paid: 0 }, 1)?.reason,
    ).not.toContain('Activation to paid');
    expect(
      engine.activation({ ...point, activated: 80, paid: 28 }, 1),
    ).toBeUndefined();
  });

  it.each(['Warning', 'Critical'])(
    'explains an independent feature status %s',
    (status) => {
      const engine = new RecommendationEngineService();
      const result = engine.generateRecommendations({
        overview: { productGrowthTrend: [] },
        featureUsage: {
          features: [{ feature: 'Export', retention: 80, status }],
        },
        retention: { headline: { churnRate: 3 } },
        states: [],
      } as unknown as RecommendationEngineInput);
      expect(result[0].reason).toContain(status);
      expect(result[0].reason).not.toContain('below');
    },
  );
  it('returns ready-to-display recommendation content without localization keys', () => {
    const service = new RecommendationEngineService();
    const input = {
      overview: {
        productGrowthTrend: [
          { date: '2026-08', signups: 1000, activated: 500, paid: 100 },
        ],
      },
      featureUsage: {
        features: [
          {
            feature: 'Notifications',
            retention: 20,
            status: 'Critical',
          },
        ],
      },
      retention: {
        headline: { churnRate: 6 },
      },
      states: [],
    } as unknown as RecommendationEngineInput;

    const recommendations = service.generateRecommendations(input);
    const activation = recommendations.find(
      (recommendation) => recommendation.id === 'rec-activation-friction',
    );

    expect(activation).toMatchObject({
      title: 'Reduce activation friction',
      relatedKpi: 'Activation Rate',
      category: 'Activation',
      severity: 'High',
      status: 'Open',
    });
    expect(activation?.evidence).toContainEqual({
      label: 'Current activation rate',
      value: '50%',
      tone: 'warning',
    });
    expect(activation?.reason).toContain('Activation to paid');
    expect(JSON.stringify(recommendations)).not.toContain('recommendations.');
    expect(activation).not.toHaveProperty('variables');
    expect(activation).not.toHaveProperty('titleKey');
  });
});
