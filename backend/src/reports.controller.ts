import {
  Controller,
  Get,
  Header,
  Param,
  Query,
  Res,
  StreamableFile,
} from '@nestjs/common';
import type { Response } from 'express';
import { ReportExportService } from './report-export.service';

@Controller('reports')
export class ReportsController {
  constructor(private readonly reportExportService: ReportExportService) {}

  @Get(':id/export')
  @Header('Cache-Control', 'no-store')
  async exportReport(
    @Param('id') id: string,
    @Query('format') format: string | undefined,
    @Query('startDate') startDate: string | undefined,
    @Query('endDate') endDate: string | undefined,
    @Query('locale') locale: string | undefined,
    @Res({ passthrough: true }) response: Response,
  ) {
    const exportFile = await this.reportExportService.generateReportExport(
      id,
      format,
      startDate && endDate ? { startDate, endDate } : undefined,
      locale,
    );

    response.set({
      'Content-Type': exportFile.contentType,
      'Content-Length': exportFile.buffer.length.toString(),
      'Content-Disposition': `attachment; filename="${exportFile.fileName}"`,
    });

    return new StreamableFile(exportFile.buffer);
  }
}
