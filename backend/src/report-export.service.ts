import { BadRequestException, Injectable } from '@nestjs/common';
import type { Report } from '@prisma/client';
import ExcelJS from 'exceljs';
import PDFDocument from 'pdfkit';
import {
  type EventsAnalytics,
  type OverviewDashboard,
  type RetentionAnalytics,
  type RevenueAnalytics,
  normalizeDateRangeInput,
} from './analytics-date-range';
import { PrismaService } from './prisma.service';
import { ProductAnalyticsService } from './product-analytics.service';
import {
  type LocalizedRecommendation,
  localizeRecommendation,
  normalizeRecommendationLocale,
} from './recommendation-localization';
import type { DateRangeInput } from './product-analytics.types';

export type ReportExportFormat = 'PDF' | 'CSV' | 'XLSX';

export interface ReportExportFile {
  buffer: Buffer;
  contentType: string;
  fileName: string;
}

interface ReportExportDataset {
  report: Report;
  overview: OverviewDashboard;
  events: EventsAnalytics;
  revenue: RevenueAnalytics;
  retention: RetentionAnalytics;
  recommendations: LocalizedRecommendation[];
  dateRange: DateRangeInput;
  generatedAt: Date;
}

@Injectable()
export class ReportExportService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly productAnalyticsService: ProductAnalyticsService,
  ) {}

  async generateReportExport(
    id: string,
    formatInput?: string,
    dateRange?: DateRangeInput,
    localeInput?: string,
  ): Promise<ReportExportFile> {
    const format = this.normalizeFormat(formatInput);
    const locale = normalizeRecommendationLocale(localeInput);
    const normalizedDateRange = normalizeDateRangeInput(dateRange);
    const data = await this.getExportDataset(id, normalizedDateRange, locale);
    const baseFileName = `${this.slugify(data.report.name)}-${this.dateRangeSlug(data.dateRange)}`;

    if (format === 'PDF') {
      return {
        buffer: await this.createPdf(data),
        contentType: 'application/pdf',
        fileName: `${baseFileName}.pdf`,
      };
    }

    if (format === 'CSV') {
      return {
        buffer: Buffer.from(this.createCsv(data), 'utf8'),
        contentType: 'text/csv; charset=utf-8',
        fileName: `${baseFileName}.csv`,
      };
    }

    return {
      buffer: await this.createXlsx(data),
      contentType:
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      fileName: `${baseFileName}.xlsx`,
    };
  }

  private async getExportDataset(
    id: string,
    dateRange: DateRangeInput,
    locale: ReturnType<typeof normalizeRecommendationLocale>,
  ): Promise<ReportExportDataset> {
    const [report, overview, events, revenue, retention, recommendations] =
      await Promise.all([
        this.prisma.report.findUniqueOrThrow({ where: { id } }),
        this.productAnalyticsService.getOverview(dateRange),
        this.productAnalyticsService.getEventsAnalytics(dateRange),
        this.productAnalyticsService.getRevenueAnalytics(dateRange),
        this.productAnalyticsService.getRetentionAnalytics(dateRange),
        this.productAnalyticsService.getRecommendations(),
      ]);

    return {
      report,
      overview,
      events,
      revenue,
      retention,
      recommendations: recommendations.map((recommendation) =>
        localizeRecommendation(recommendation, locale),
      ),
      dateRange,
      generatedAt: new Date(),
    };
  }

  private createCsv(data: ReportExportDataset) {
    const rows: string[][] = [
      ['Section', 'Metric', 'Value', 'Notes'],
      ['Report', 'Name', data.report.name, data.report.preview],
      ['Report', 'Type', data.report.type, ''],
      ['Report', 'Owner', data.report.owner, ''],
      ['Report', 'Status', data.report.status, ''],
      ['Report', 'Updated', data.report.updatedAt, ''],
      [
        'Report',
        'Date range',
        `${data.dateRange.startDate} to ${data.dateRange.endDate}`,
        '',
      ],
      ['Report', 'Generated at', data.generatedAt.toISOString(), ''],
      ...data.overview.kpis.map((metric) => [
        'Overview KPI',
        metric.label,
        metric.value,
        `${metric.delta >= 0 ? '+' : ''}${metric.delta}% ${metric.comparison}`,
      ]),
      ...data.revenue.metrics.map((metric) => [
        'Revenue KPI',
        metric.label,
        metric.value,
        metric.comparison,
      ]),
      [
        'Retention',
        'Retention Rate',
        `${data.retention.headline.retentionRate}%`,
        'Selected date range',
      ],
      [
        'Retention',
        'Returning Users',
        data.retention.headline.returningUsers.toString(),
        'Selected date range',
      ],
      ...data.events.events.map((event) => [
        'Event',
        event.name,
        event.totalCount.toString(),
        `${event.uniqueUsers} unique users`,
      ]),
      ...data.recommendations.map((recommendation) => [
        'Recommendation',
        recommendation.title,
        recommendation.status,
        recommendation.impact,
      ]),
    ];

    return rows
      .map((row) => row.map((cell) => this.csvCell(cell)).join(','))
      .join('\n');
  }

  private async createXlsx(data: ReportExportDataset) {
    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'ProductPulse';
    workbook.created = data.generatedAt;

    const summarySheet = workbook.addWorksheet('Summary');
    summarySheet.columns = [
      { header: 'Field', key: 'field', width: 24 },
      { header: 'Value', key: 'value', width: 72 },
    ];
    summarySheet.addRows([
      { field: 'Report', value: data.report.name },
      { field: 'Type', value: data.report.type },
      { field: 'Owner', value: data.report.owner },
      { field: 'Status', value: data.report.status },
      { field: 'Updated', value: data.report.updatedAt },
      {
        field: 'Date Range',
        value: `${data.dateRange.startDate} to ${data.dateRange.endDate}`,
      },
      { field: 'Generated At', value: data.generatedAt.toISOString() },
      { field: 'Preview', value: data.report.preview },
    ]);
    this.styleWorksheet(summarySheet);

    const kpiSheet = workbook.addWorksheet('KPIs');
    kpiSheet.columns = [
      { header: 'Source', key: 'source', width: 18 },
      { header: 'Metric', key: 'metric', width: 28 },
      { header: 'Value', key: 'value', width: 16 },
      { header: 'Delta', key: 'delta', width: 12 },
      { header: 'Comparison', key: 'comparison', width: 42 },
      { header: 'Status', key: 'status', width: 16 },
    ];
    kpiSheet.addRows([
      ...data.overview.kpis.map((metric) => ({
        source: 'Overview',
        metric: metric.label,
        value: metric.value,
        delta: metric.delta,
        comparison: metric.comparison,
        status: metric.status,
      })),
      ...data.revenue.metrics.map((metric) => ({
        source: 'Revenue',
        metric: metric.label,
        value: metric.value,
        delta: metric.delta,
        comparison: metric.comparison,
        status: metric.status,
      })),
    ]);
    this.styleWorksheet(kpiSheet);

    const eventsSheet = workbook.addWorksheet('Events');
    eventsSheet.columns = [
      { header: 'Event', key: 'event', width: 32 },
      { header: 'Type', key: 'type', width: 18 },
      { header: 'Total Count', key: 'totalCount', width: 16 },
      { header: 'Unique Users', key: 'uniqueUsers', width: 16 },
      { header: 'Avg/User', key: 'averagePerUser', width: 12 },
      { header: 'Trend', key: 'trend', width: 12 },
    ];
    eventsSheet.addRows(
      data.events.events.map((event) => ({
        event: event.name,
        type: event.type,
        totalCount: event.totalCount,
        uniqueUsers: event.uniqueUsers,
        averagePerUser: event.averagePerUser,
        trend: event.trend,
      })),
    );
    this.styleWorksheet(eventsSheet);

    const recommendationsSheet = workbook.addWorksheet('Recommendations');
    recommendationsSheet.columns = [
      { header: 'Title', key: 'title', width: 36 },
      { header: 'Category', key: 'category', width: 18 },
      { header: 'Severity', key: 'severity', width: 14 },
      { header: 'Status', key: 'status', width: 14 },
      { header: 'Business Impact', key: 'impact', width: 60 },
    ];
    recommendationsSheet.addRows(
      data.recommendations.map((recommendation) => ({
        title: recommendation.title,
        category: recommendation.category,
        severity: recommendation.severity,
        status: recommendation.status,
        impact: recommendation.impact,
      })),
    );
    this.styleWorksheet(recommendationsSheet);

    const buffer = await workbook.xlsx.writeBuffer();

    return Buffer.isBuffer(buffer) ? buffer : Buffer.from(buffer);
  }

  private createPdf(data: ReportExportDataset) {
    return new Promise<Buffer>((resolve, reject) => {
      const document = new PDFDocument({ margin: 48, size: 'A4' });
      const chunks: Buffer[] = [];

      document.on('data', (chunk: Buffer) => chunks.push(Buffer.from(chunk)));
      document.on('end', () => resolve(Buffer.concat(chunks)));
      document.on('error', reject);

      document.fontSize(20).text(data.report.name, { underline: true });
      document.moveDown(0.5);
      document
        .fontSize(10)
        .fillColor('#555555')
        .text(`Type: ${data.report.type}`)
        .text(`Owner: ${data.report.owner}`)
        .text(`Updated: ${data.report.updatedAt}`)
        .text(`Status: ${data.report.status}`)
        .text(
          `Date range: ${data.dateRange.startDate} to ${data.dateRange.endDate}`,
        )
        .text(`Generated: ${data.generatedAt.toISOString()}`);
      document.moveDown();
      document.fillColor('#111111').fontSize(11).text(data.report.preview);

      this.pdfSection(document, 'Overview KPIs');
      for (const metric of data.overview.kpis) {
        document
          .fontSize(10)
          .text(
            `${metric.label}: ${metric.value} (${metric.delta >= 0 ? '+' : ''}${metric.delta}%, ${metric.status})`,
          );
      }

      this.pdfSection(document, 'Revenue KPIs');
      for (const metric of data.revenue.metrics) {
        document
          .fontSize(10)
          .text(`${metric.label}: ${metric.value} - ${metric.comparison}`);
      }

      this.pdfSection(document, 'Retention');
      document
        .fontSize(10)
        .text(`Retention rate: ${data.retention.headline.retentionRate}%`)
        .text(`Churn rate: ${data.retention.headline.churnRate}%`)
        .text(`Returning users: ${data.retention.headline.returningUsers}`);

      this.pdfSection(document, 'Top Events');
      for (const event of data.events.events) {
        document
          .fontSize(10)
          .text(
            `${event.name}: ${event.totalCount} events, ${event.uniqueUsers} unique users`,
          );
      }

      this.pdfSection(document, 'Recommendations');
      for (const recommendation of data.recommendations) {
        document
          .fontSize(10)
          .text(
            `${recommendation.title} [${recommendation.severity}, ${recommendation.status}]`,
          )
          .fontSize(9)
          .fillColor('#555555')
          .text(recommendation.impact)
          .fillColor('#111111')
          .moveDown(0.4);
      }

      document.end();
    });
  }

  private styleWorksheet(worksheet: ExcelJS.Worksheet) {
    const header = worksheet.getRow(1);
    header.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    header.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF1F2937' },
    };
    header.alignment = { vertical: 'middle' };
    worksheet.views = [{ state: 'frozen', ySplit: 1 }];

    worksheet.eachRow((row) => {
      row.eachCell((cell) => {
        cell.alignment = { vertical: 'top', wrapText: true };
        cell.border = {
          bottom: { style: 'thin', color: { argb: 'FFE5E7EB' } },
        };
      });
    });
  }

  private pdfSection(document: PDFKit.PDFDocument, title: string) {
    document.moveDown().fontSize(14).fillColor('#111111').text(title);
    document.moveDown(0.3);
  }

  private normalizeFormat(formatInput?: string): ReportExportFormat {
    const format = formatInput?.toUpperCase();

    if (format === 'PDF' || format === 'CSV' || format === 'XLSX') {
      return format;
    }

    throw new BadRequestException('Report format must be PDF, CSV, or XLSX.');
  }

  private slugify(value: string) {
    const slug = value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    return slug || 'report';
  }

  private csvCell(value: string) {
    return `"${value.replace(/"/g, '""')}"`;
  }

  private dateRangeSlug(dateRange: DateRangeInput) {
    return `${dateRange.startDate}-to-${dateRange.endDate}`;
  }
}
