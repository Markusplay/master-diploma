import { ApolloDriver, type ApolloDriverConfig } from '@nestjs/apollo';
import { Module } from '@nestjs/common';
import { GraphQLModule } from '@nestjs/graphql';
import { AdminSeedVariantsController } from './admin-seed-variants.controller';
import { AdminSeedVariantsService } from './admin-seed-variants.service';
import { FORECASTING_ENGINE } from './forecasting/forecast-engine.token';
import { ForecastingService } from './forecasting/forecasting.service';
import { HoltWintersForecastingEngine } from './forecasting/holt-winters.engine';
import { PrismaService } from './prisma.service';
import { ProductAnalyticsResolver } from './product-analytics.resolver';
import { ProductAnalyticsService } from './product-analytics.service';
import { RecommendationEngineService } from './recommendations/recommendation-engine.service';
import { ReportExportService } from './report-export.service';
import { ReportsController } from './reports.controller';
import { GoogleIntegrationsController } from './google-integrations/google-integrations.controller';
import { GoogleIntegrationsService } from './google-integrations/google-integrations.service';
import { typeDefs } from './schema';
import {
  DailyMetricsController,
  ImportUserGuard,
} from './imports/daily-metrics.controller';
import { DailyMetricsService } from './imports/daily-metrics.service';

@Module({
  imports: [
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      path: '/graphql',
      typeDefs,
      context: ({ req }: { req: { headers: { authorization?: string } } }) => ({
        authHeader: req.headers.authorization,
      }),
    }),
  ],
  controllers: [
    GoogleIntegrationsController,
    ReportsController,
    AdminSeedVariantsController,
    DailyMetricsController,
  ],
  providers: [
    PrismaService,
    { provide: FORECASTING_ENGINE, useClass: HoltWintersForecastingEngine },
    ForecastingService,
    AdminSeedVariantsService,
    RecommendationEngineService,
    ProductAnalyticsResolver,
    ProductAnalyticsService,
    GoogleIntegrationsService,
    ReportExportService,
    DailyMetricsService,
    ImportUserGuard,
  ],
})
export class AppModule {}
