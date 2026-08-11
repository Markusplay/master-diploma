import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import type { User } from '@prisma/client';
import {
  applyDateRangeToCohorts,
  applyDateRangeToEvents,
  applyDateRangeToExperiments,
  applyDateRangeToFeatureUsage,
  applyDateRangeToFunnel,
  applyDateRangeToOverview,
  applyDateRangeToRetention,
  applyDateRangeToRevenue,
  applyDateRangeToSegments,
  type EventsAnalytics,
  type FeatureUsageAnalytics,
  type FunnelAnalytics,
  type OverviewDashboard,
  type RetentionAnalytics,
  type RevenueAnalytics,
} from './analytics-date-range';
import { ForecastingService } from './forecasting/forecasting.service';
import { PrismaService } from './prisma.service';
import type {
  DateRangeInput,
  ForgotPasswordInput,
  LoginInput,
  RegisterInput,
} from './product-analytics.types';
import { RecommendationEngineService } from './recommendations/recommendation-engine.service';

type AnalyticsDocumentKey =
  | 'overview'
  | 'eventsAnalytics'
  | 'funnelAnalytics'
  | 'retentionAnalytics'
  | 'featureUsage'
  | 'revenueAnalytics';

@Injectable()
export class ProductAnalyticsService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(ForecastingService)
    private readonly forecastingService: ForecastingService,
    @Inject(RecommendationEngineService)
    private readonly recommendationEngine: RecommendationEngineService,
  ) {}

  async getCurrentUser(authHeader?: string) {
    const token = authHeader?.replace(/^Bearer\s+/i, '');

    if (!token?.startsWith('app.jwt.')) {
      return null;
    }

    try {
      const payload = JSON.parse(
        Buffer.from(token.split('.')[2] ?? '', 'base64').toString('utf8'),
      ) as { sub?: string };

      if (!payload.sub) {
        return null;
      }

      const user = await this.prisma.user.findUnique({
        where: { id: payload.sub },
      });

      return user ? this.toUserPayload(user) : null;
    } catch {
      return null;
    }
  }

  async getOverview(dateRange?: DateRangeInput) {
    const overview =
      await this.getAnalyticsDocument<OverviewDashboard>('overview');

    return applyDateRangeToOverview(overview, dateRange);
  }

  async getEventsAnalytics(dateRange?: DateRangeInput) {
    const events =
      await this.getAnalyticsDocument<EventsAnalytics>('eventsAnalytics');

    return applyDateRangeToEvents(events, dateRange);
  }

  async getFunnelAnalytics(dateRange?: DateRangeInput) {
    const funnel =
      await this.getAnalyticsDocument<FunnelAnalytics>('funnelAnalytics');

    return applyDateRangeToFunnel(funnel, dateRange);
  }

  async getRetentionAnalytics(dateRange?: DateRangeInput) {
    const retention =
      await this.getAnalyticsDocument<RetentionAnalytics>('retentionAnalytics');

    return applyDateRangeToRetention(retention, dateRange);
  }

  async getCohorts(dateRange?: DateRangeInput) {
    const cohorts = await this.prisma.cohortRow.findMany();

    return applyDateRangeToCohorts(cohorts, dateRange);
  }

  async getSegments(dateRange?: DateRangeInput) {
    const segments = await this.prisma.segmentMetric.findMany();

    return applyDateRangeToSegments(segments, dateRange);
  }

  async getFeatureUsage(dateRange?: DateRangeInput) {
    const featureUsage =
      await this.getAnalyticsDocument<FeatureUsageAnalytics>('featureUsage');

    return applyDateRangeToFeatureUsage(featureUsage, dateRange);
  }

  async getExperiments(dateRange?: DateRangeInput) {
    const experiments = await this.prisma.experimentMetric.findMany();

    return applyDateRangeToExperiments(experiments, dateRange);
  }

  async getRevenueAnalytics(dateRange?: DateRangeInput) {
    const revenue =
      await this.getAnalyticsDocument<RevenueAnalytics>('revenueAnalytics');

    return applyDateRangeToRevenue(revenue, dateRange);
  }

  async getForecasts(dateRange?: DateRangeInput, horizonDays?: number) {
    const [overview, revenue] = await Promise.all([
      this.getAnalyticsDocument<OverviewDashboard>('overview'),
      this.getAnalyticsDocument<RevenueAnalytics>('revenueAnalytics'),
    ]);

    return this.forecastingService.generateForecasts({
      overview,
      revenue,
      dateRange,
      horizonDays,
    });
  }

  async getRecommendations() {
    const [overview, featureUsage, retention, states] = await Promise.all([
      this.getAnalyticsDocument<OverviewDashboard>('overview'),
      this.getAnalyticsDocument<FeatureUsageAnalytics>('featureUsage'),
      this.getAnalyticsDocument<RetentionAnalytics>('retentionAnalytics'),
      this.prisma.recommendationState.findMany(),
    ]);

    return this.recommendationEngine.generateRecommendations({
      overview,
      featureUsage,
      retention,
      states,
    });
  }

  getReports() {
    return this.prisma.report.findMany();
  }

  async getSettings() {
    const settings = await this.prisma.settingsRecord.findUniqueOrThrow({
      where: { id: 'default' },
    });

    return {
      general: settings.general,
      users: settings.users,
      roles: settings.roles,
      notificationRules: settings.notificationRules,
      kpiTargets: settings.kpiTargets,
    };
  }

  async login(input: LoginInput) {
    const user =
      (await this.prisma.user.findUnique({
        where: { email: input.email },
      })) ?? (await this.prisma.user.findFirstOrThrow());

    const userPayload = this.toUserPayload(user);

    return {
      token: this.createToken(user),
      user: userPayload,
    };
  }

  async register(input: RegisterInput) {
    const user = await this.prisma.user.create({
      data: {
        id: `usr-${Date.now()}`,
        name: input.name,
        email: input.email,
        role: input.role,
        createdAt: new Date(),
        avatarInitials: this.createAvatarInitials(input.name),
      },
    });

    return {
      token: this.createToken(user),
      user: this.toUserPayload(user),
    };
  }

  forgotPassword(input: ForgotPasswordInput) {
    return {
      message: `Password recovery instructions were sent to ${input.email}`,
    };
  }

  async updateRecommendationStatus(id: string, status: string) {
    const recommendation = (await this.getRecommendations()).find(
      (item) => item.id === id,
    );

    if (!recommendation) {
      throw new NotFoundException(`Recommendation ${id} was not generated.`);
    }

    await this.prisma.recommendationState.upsert({
      where: { id },
      create: { id, type: recommendation.type, status },
      update: { status, type: recommendation.type },
    });

    return {
      ...recommendation,
      status,
    };
  }

  async exportReport(id: string, format: string) {
    await this.prisma.report.findUniqueOrThrow({ where: { id } });

    return {
      message: `${format} export prepared for report ${id}`,
    };
  }

  private async getAnalyticsDocument<TResult>(key: AnalyticsDocumentKey) {
    const document = await this.prisma.analyticsDocument.findUniqueOrThrow({
      where: { key },
    });

    return document.payload as TResult;
  }

  private createAvatarInitials(name: string) {
    return name
      .split(' ')
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
  }

  private createToken(user: User) {
    const payload = Buffer.from(
      JSON.stringify({ sub: user.id, role: user.role, iat: Date.now() }),
    ).toString('base64');

    return `app.jwt.${payload}`;
  }

  private toUserPayload(user: User) {
    return {
      ...user,
      createdAt: user.createdAt.toISOString(),
    };
  }
}
