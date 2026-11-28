import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { randomBytes, randomUUID } from 'node:crypto';
import { hashPassword, verifyPassword, tokenDigest } from './auth-credentials';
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
    const token = /^Bearer ([a-f0-9]{64})$/i.exec(authHeader ?? '')?.[1];
    if (!token) return null;
    const session = await this.prisma.userSession.findUnique({
      where: { tokenHash: tokenDigest(token) },
      include: { user: true },
    });
    return session && session.expiresAt > new Date()
      ? this.toUserPayload(session.user)
      : null;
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

  async getRecommendations(locale?: string) {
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
      ...(locale ? { locale } : {}),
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
    const user = await this.prisma.user.findUnique({
      where: { email: input.email.trim().toLowerCase() },
    });
    if (
      !user ||
      input.password.length > 1024 ||
      !(await verifyPassword(input.password, user.passwordHash))
    ) {
      throw new UnauthorizedException('Invalid email or password.');
    }

    const userPayload = this.toUserPayload(user);

    return {
      token: await this.createToken(user),
      user: userPayload,
    };
  }

  async register(input: RegisterInput) {
    if (
      input.password.length < 6 ||
      input.password.length > 1024 ||
      !input.name.trim()
    ) {
      throw new BadRequestException(
        'A name and a password of 6–1024 characters are required.',
      );
    }
    const user = await this.prisma.user.create({
      data: {
        id: `usr-${randomUUID()}`,
        name: input.name,
        email: input.email.trim().toLowerCase(),
        passwordHash: await hashPassword(input.password),
        role: input.role,
        createdAt: new Date(),
        avatarInitials: this.createAvatarInitials(input.name),
      },
    });

    return {
      token: await this.createToken(user),
      user: this.toUserPayload(user),
    };
  }

  forgotPassword(input: ForgotPasswordInput) {
    return {
      message: `Password recovery instructions were sent to ${input.email}`,
    };
  }

  async updateRecommendationStatus(
    id: string,
    status: string,
    locale?: string,
  ) {
    const recommendation = (await this.getRecommendations(locale)).find(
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

  private async createToken(user: User) {
    const token = randomBytes(32).toString('hex');
    await this.prisma.userSession.create({
      data: {
        userId: user.id,
        tokenHash: tokenDigest(token),
        expiresAt: new Date(Date.now() + 7 * 86400000),
      },
    });
    return token;
  }

  private toUserPayload(user: User) {
    return {
      id: user.id,
      name: user.name,
      role: user.role,
      email: user.email,
      avatarInitials: user.avatarInitials,
      createdAt: user.createdAt.toISOString(),
    };
  }
}
