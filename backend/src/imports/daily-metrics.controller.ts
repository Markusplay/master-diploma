import {
  Body,
  CanActivate,
  Controller,
  ExecutionContext,
  Get,
  HttpCode,
  Inject,
  Injectable,
  Patch,
  Post,
  Query,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import { ProductAnalyticsService } from '../product-analytics.service';
import {
  DailyMetricsService,
  type ImportInput,
  type MetricQuery,
} from './daily-metrics.service';

interface UserRequest extends Request {
  metricUserId: string;
}

@Injectable()
export class ImportUserGuard implements CanActivate {
  constructor(
    @Inject(ProductAnalyticsService)
    private readonly analytics: ProductAnalyticsService,
  ) {}
  async canActivate(context: ExecutionContext) {
    const req = context.switchToHttp().getRequest<UserRequest>();
    const user = await this.analytics.getCurrentUser(req.headers.authorization);
    if (!user)
      throw new UnauthorizedException('Sign in to access imported sources.');
    req.metricUserId = user.id;
    return true;
  }
}

@Controller('imports')
@UseGuards(ImportUserGuard)
export class DailyMetricsController {
  constructor(
    @Inject(DailyMetricsService) private readonly metrics: DailyMetricsService,
  ) {}

  @Get(['sources', 'daily-metrics/sources'])
  list(@Req() req: UserRequest) {
    return this.metrics.list(req.metricUserId);
  }

  @Post('daily-metrics/preview')
  @HttpCode(200)
  preview(@Req() req: UserRequest, @Body() input: ImportInput) {
    return this.metrics.import(req.metricUserId, input, true);
  }

  @Post('daily-metrics')
  import(@Req() req: UserRequest, @Body() input: ImportInput) {
    return this.metrics.import(req.metricUserId, input, false);
  }

  @Get('daily-metrics')
  read(@Req() req: UserRequest, @Query() query: MetricQuery) {
    return this.metrics.read(req.metricUserId, query);
  }

  @Patch('daily-metrics/status')
  change(
    @Req() req: UserRequest,
    @Body() input: Parameters<DailyMetricsService['changeStatus']>[1],
  ) {
    return this.metrics.changeStatus(req.metricUserId, input);
  }

  @Post('daily-metrics/status')
  @HttpCode(200)
  changeViaPost(
    @Req() req: UserRequest,
    @Body() input: Parameters<DailyMetricsService['changeStatus']>[1],
  ) {
    return this.change(req, input);
  }
}
