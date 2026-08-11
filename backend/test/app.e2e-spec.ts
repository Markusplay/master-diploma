import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AdminSeedVariantsService } from './../src/admin-seed-variants.service';
import { PrismaService } from './../src/prisma.service';
import { AppModule } from './../src/app.module';

jest.mock('./../src/prisma.service', () => ({
  PrismaService: class PrismaService {},
}));

interface OverviewResponseBody {
  data: {
    overview: {
      health: {
        score: number;
        level: string;
      };
      activeUsersTrend: Array<{
        date: string;
        dau: number;
      }>;
    };
  };
}

interface SeedVariantResponseBody {
  id: string;
  metrics: {
    healthScore: number;
  };
}

const overviewPayload = {
  kpis: [
    {
      id: 'dau',
      label: 'DAU',
      value: '12,000',
      rawValue: 12000,
      delta: 8.2,
      comparison: 'vs previous period',
      trend: [11200, 12000],
      status: 'Good',
      format: 'number',
    },
  ],
  health: {
    score: 82,
    level: 'Good',
    dimensions: [
      { label: 'Retention', score: 78, weight: 0.25, value: '42.7%' },
      { label: 'Activation', score: 66, weight: 0.2, value: '58.4%' },
      { label: 'Revenue', score: 91, weight: 0.25, value: '$120K MRR' },
      { label: 'Growth', score: 86, weight: 0.15, value: '+11.4%' },
      { label: 'Engagement', score: 88, weight: 0.15, value: '24% stickiness' },
    ],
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

describe('Product analytics GraphQL API (e2e)', () => {
  let app: INestApplication<App>;
  let adminSeedVariantsService: {
    listVariants: jest.Mock;
    applyVariant: jest.Mock;
  };

  beforeEach(async () => {
    adminSeedVariantsService = {
      listVariants: jest.fn().mockResolvedValue([
        {
          id: '1',
          name: 'Variant 1 - Excellent product health',
          description: 'Best-case dataset',
          qualityLabel: 'Best',
          metrics: { healthScore: 94 },
        },
      ]),
      applyVariant: jest.fn().mockResolvedValue({
        id: '5',
        name: 'Variant 5 - Critical product health',
        description: 'Worst-case dataset',
        qualityLabel: 'Worst',
        metrics: { healthScore: 36 },
        appliedAt: '2026-06-23T00:00:00.000Z',
      }),
    };

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue({
        analyticsDocument: {
          findUniqueOrThrow: jest.fn().mockResolvedValue({
            payload: overviewPayload,
          }),
        },
      })
      .overrideProvider(AdminSeedVariantsService)
      .useValue(adminSeedVariantsService)
      .compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('/graphql overview query', () => {
    return request(app.getHttpServer())
      .post('/graphql')
      .send({
        query:
          'query { overview(dateRange: { startDate: "2026-06-10", endDate: "2026-06-24" }) { health { score level } activeUsersTrend { date dau } } }',
      })
      .expect(200)
      .expect(({ body }) => {
        const responseBody = body as OverviewResponseBody;

        expect(responseBody.data.overview.health.level).toBe('Good');
        expect(responseBody.data.overview.activeUsersTrend).toHaveLength(2);
      });
  });

  it('/admin/seed-variants lists available seed scenarios', () => {
    return request(app.getHttpServer())
      .get('/admin/seed-variants')
      .expect(200)
      .expect(({ body }) => {
        const responseBody = body as SeedVariantResponseBody[];

        expect(responseBody).toHaveLength(1);
        expect(responseBody[0]?.id).toBe('1');
        expect(responseBody[0]?.metrics.healthScore).toBe(94);
      });
  });

  it('/admin/seed-variants/:id/apply applies a seed scenario', () => {
    return request(app.getHttpServer())
      .post('/admin/seed-variants/5/apply')
      .expect(201)
      .expect(({ body }) => {
        const responseBody = body as SeedVariantResponseBody;

        expect(responseBody.id).toBe('5');
        expect(responseBody.metrics.healthScore).toBe(36);
        expect(adminSeedVariantsService.applyVariant).toHaveBeenCalledWith('5');
      });
  });

  afterEach(async () => {
    await app.close();
  });
});
