import {
  RecommendationEngineService,
  type RecommendationEngineInput,
} from './recommendation-engine.service';

describe('RecommendationEngineService', () => {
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
