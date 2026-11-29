import {
  Body,
  Controller,
  Get,
  HttpCode,
  Inject,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import { ImportUserGuard } from '../imports/daily-metrics.controller';
import { GoogleIntegrationsService } from './google-integrations.service';

type UserRequest = Request & { metricUserId: string };

@Controller('integrations/google')
@UseGuards(ImportUserGuard)
export class GoogleIntegrationsController {
  constructor(
    @Inject(GoogleIntegrationsService)
    private readonly google: GoogleIntegrationsService,
  ) {}

  @Get('ga4/properties')
  properties(@Req() req: UserRequest) {
    return this.google.properties(req.metricUserId);
  }

  @Get('ga4')
  read(@Req() req: UserRequest, @Query() query: unknown) {
    return this.google.read(req.metricUserId, query);
  }

  @Post('ga4/sync')
  @HttpCode(200)
  sync(@Req() req: UserRequest, @Body() body: unknown) {
    return this.google.sync(req.metricUserId, body);
  }

  @Post('gmail/preview')
  @HttpCode(200)
  preview(@Req() req: UserRequest, @Body() body: unknown) {
    return this.google.preview(req.metricUserId, body);
  }

  @Post('gmail/send')
  @HttpCode(200)
  send(@Req() req: UserRequest, @Body() body: unknown) {
    return this.google.send(req.metricUserId, body);
  }
}
