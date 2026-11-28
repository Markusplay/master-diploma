import { Inject } from '@nestjs/common';
import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import { ProductAnalyticsService } from './product-analytics.service';
import type {
  DateRangeInput,
  ExportReportInput,
  ForgotPasswordInput,
  GraphqlContext,
  LoginInput,
  RegisterInput,
  RecommendationStatusInput,
} from './product-analytics.types';

@Resolver()
export class ProductAnalyticsResolver {
  constructor(
    @Inject(ProductAnalyticsService)
    private readonly productAnalyticsService: ProductAnalyticsService,
  ) {}

  @Query('currentUser')
  currentUser(@Context() context: GraphqlContext) {
    return this.productAnalyticsService.getCurrentUser(context.authHeader);
  }

  @Query('overview')
  overview(@Args('dateRange') dateRange?: DateRangeInput) {
    return this.productAnalyticsService.getOverview(dateRange);
  }

  @Query('eventsAnalytics')
  eventsAnalytics(@Args('dateRange') dateRange?: DateRangeInput) {
    return this.productAnalyticsService.getEventsAnalytics(dateRange);
  }

  @Query('funnelAnalytics')
  funnelAnalytics(@Args('dateRange') dateRange?: DateRangeInput) {
    return this.productAnalyticsService.getFunnelAnalytics(dateRange);
  }

  @Query('retentionAnalytics')
  retentionAnalytics(@Args('dateRange') dateRange?: DateRangeInput) {
    return this.productAnalyticsService.getRetentionAnalytics(dateRange);
  }

  @Query('cohorts')
  cohorts(@Args('dateRange') dateRange?: DateRangeInput) {
    return this.productAnalyticsService.getCohorts(dateRange);
  }

  @Query('segments')
  segments(@Args('dateRange') dateRange?: DateRangeInput) {
    return this.productAnalyticsService.getSegments(dateRange);
  }

  @Query('featureUsage')
  featureUsage(@Args('dateRange') dateRange?: DateRangeInput) {
    return this.productAnalyticsService.getFeatureUsage(dateRange);
  }

  @Query('experiments')
  experiments(@Args('dateRange') dateRange?: DateRangeInput) {
    return this.productAnalyticsService.getExperiments(dateRange);
  }

  @Query('revenueAnalytics')
  revenueAnalytics(@Args('dateRange') dateRange?: DateRangeInput) {
    return this.productAnalyticsService.getRevenueAnalytics(dateRange);
  }

  @Query('forecasts')
  forecasts(
    @Args('dateRange') dateRange?: DateRangeInput,
    @Args('horizonDays') horizonDays?: number,
  ) {
    return this.productAnalyticsService.getForecasts(dateRange, horizonDays);
  }

  @Query('recommendations')
  recommendations(@Args('locale') locale?: string) {
    return this.productAnalyticsService.getRecommendations(locale);
  }

  @Query('reports')
  reports() {
    return this.productAnalyticsService.getReports();
  }

  @Query('settings')
  settings() {
    return this.productAnalyticsService.getSettings();
  }

  @Mutation('login')
  login(@Args('input') input: LoginInput) {
    return this.productAnalyticsService.login(input);
  }

  @Mutation('register')
  register(@Args('input') input: RegisterInput) {
    return this.productAnalyticsService.register(input);
  }

  @Mutation('forgotPassword')
  forgotPassword(@Args('input') input: ForgotPasswordInput) {
    return this.productAnalyticsService.forgotPassword(input);
  }

  @Mutation('updateRecommendationStatus')
  updateRecommendationStatus(@Args() input: RecommendationStatusInput) {
    return this.productAnalyticsService.updateRecommendationStatus(
      input.id,
      input.status,
      input.locale,
    );
  }

  @Mutation('exportReport')
  exportReport(@Args() input: ExportReportInput) {
    return this.productAnalyticsService.exportReport(input.id, input.format);
  }
}
