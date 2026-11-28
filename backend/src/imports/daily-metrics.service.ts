import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma.service';
import { FORECASTING_ENGINE } from '../forecasting/forecast-engine.token';
import type {
  ForecastingEngine,
  ForecastMetric,
} from '../forecasting/forecasting.types';
import { RecommendationEngineService } from '../recommendations/recommendation-engine.service';
import {
  parseMetricImport,
  requireSource,
  validDate,
  type MetricRow,
} from './daily-metrics-input';

export interface ImportInput {
  source?: unknown;
  timezone?: unknown;
  csv?: unknown;
}
export interface MetricQuery {
  source?: string;
  startDate?: string;
  endDate?: string;
  locale?: string;
  horizonDays?: string;
}
const statuses = new Set(['Open', 'Accepted', 'Rejected', 'Ignored', 'Done']);
const fields = {
  date: true,
  dau: true,
  signups: true,
  activated: true,
  paid: true,
  importId: true,
} as const;

@Injectable()
export class DailyMetricsService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(RecommendationEngineService)
    private readonly rules: RecommendationEngineService,
    @Inject(FORECASTING_ENGINE) private readonly engine: ForecastingEngine,
  ) {}

  list(userId: string) {
    return this.prisma.metricSource.findMany({
      where: { userId },
      select: { source: true, timezone: true },
      orderBy: { source: 'asc' },
    });
  }

  async import(userId: string, input: ImportInput, preview: boolean) {
    const { source, timezone, rows, importId } = parseMetricImport(input);
    const key = { userId, source };
    const summary = {
      source,
      timezone,
      rows: rows.length,
      firstDate: rows[0].date,
      lastDate: rows[rows.length - 1].date,
      missingDaysCount:
        (Date.parse(rows[rows.length - 1].date) - Date.parse(rows[0].date)) /
          86400000 +
        1 -
        rows.length,
      sampleRows: rows.slice(0, 3),
      importId,
    };
    const checkZone = (stored?: string) => {
      if (stored && stored !== timezone)
        throw new ConflictException(
          'The source already uses another reporting timezone.',
        );
    };
    if (preview) {
      const existing = await this.prisma.metricSource.findUnique({
        where: { userId_source: key },
      });
      checkZone(existing?.timezone);
      return summary;
    }
    // A serializable batch changes all selected dates together, including under overlapping retries.
    for (let attempt = 0; ; attempt++) {
      try {
        return await this.prisma.$transaction(
          async (tx) => {
            const parent = await tx.metricSource.upsert({
              where: { userId_source: key },
              create: { ...key, timezone },
              update: {},
            });
            checkZone(parent.timezone);
            const batch = { ...key, importId };
            if (
              await tx.metricImportBatch.findUnique({
                where: { userId_source_importId: batch },
              })
            )
              return { ...summary, replayed: true };
            await tx.metricImportBatch.create({ data: batch });
            await tx.dailyMetric.deleteMany({
              where: { ...key, date: { in: rows.map((row) => row.date) } },
            });
            await tx.dailyMetric.createMany({
              data: rows.map((row) => ({ ...row, ...batch })),
            });
            return { ...summary, replayed: false };
          },
          { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
        );
      } catch (error) {
        if (
          attempt < 3 &&
          error instanceof Prisma.PrismaClientKnownRequestError &&
          ['P2034', 'P2002'].includes(error.code)
        )
          continue;
        throw error;
      }
    }
  }

  async read(userId: string, query: MetricQuery) {
    const source = requireSource(query.source);
    const { startDate, endDate } = query;
    if (
      (startDate !== undefined && !validDate(startDate)) ||
      (endDate !== undefined && !validDate(endDate)) ||
      (startDate && endDate && startDate > endDate)
    )
      throw new BadRequestException('Invalid date interval.');
    const horizonDays =
      query.horizonDays === undefined ? 7 : Number(query.horizonDays);
    if (![7, 14, 30, 90].includes(horizonDays))
      throw new BadRequestException('Unsupported forecast horizon.');
    const key = { userId, source };
    const [parent, rows, state] = await this.prisma.$transaction(
      [
        this.prisma.metricSource.findUnique({ where: { userId_source: key } }),
        this.prisma.dailyMetric.findMany({
          where: { ...key, date: { gte: startDate, lte: endDate } },
          select: fields,
          orderBy: { date: 'asc' },
        }),
        this.prisma.importedRecommendationState.findUnique({
          where: {
            userId_source_type: { ...key, type: 'activation_friction' },
          },
        }),
      ],
      { isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead },
    );
    if (!parent) throw new NotFoundException('Unknown metric source.');
    const latest = rows.at(-1);
    const recommendation =
      latest && this.rules.activation({ ...latest }, rows.length, query.locale);
    if (recommendation && latest) {
      recommendation.provenance = {
        source,
        importId: latest.importId,
        date: latest.date,
        timezone: parent.timezone,
      };
      recommendation.status = state?.status ?? 'Open';
      recommendation.evidence.push(
        { label: query.locale === 'uk' ? 'Джерело' : 'Source', value: source },
        {
          label: query.locale === 'uk' ? 'Ідентифікатор імпорту' : 'Import ID',
          value: latest.importId,
        },
      );
    }
    return {
      source,
      timezone: parent.timezone,
      rows,
      recommendations: recommendation ? [recommendation] : [],
      forecast: this.forecast(rows, horizonDays),
    };
  }

  async changeStatus(
    userId: string,
    input: {
      source?: string;
      id?: string;
      status?: string;
      locale?: string;
      startDate?: string;
      endDate?: string;
    },
  ) {
    if (!input?.status || !statuses.has(input.status))
      throw new BadRequestException('Unsupported recommendation status.');
    const result = await this.read(userId, input);
    const item = result.recommendations.find((r) => r.id === input.id);
    if (!item)
      throw new NotFoundException(
        'Recommendation does not apply in the selected period.',
      );
    const key = { userId, source: result.source, type: item.type };
    await this.prisma.importedRecommendationState.upsert({
      where: { userId_source_type: key },
      create: { ...key, status: input.status },
      update: { status: input.status },
    });
    return { ...item, status: input.status };
  }

  private forecast(
    rows: MetricRow[],
    horizonDays: number,
  ): ForecastMetric | null {
    if (
      rows.length < 14 ||
      rows.some(
        (row, i) =>
          i > 0 &&
          Date.parse(row.date) - Date.parse(rows[i - 1].date) !== 86400000,
      )
    )
      return null;
    const result = this.engine.forecast({
      metric: 'DAU',
      series: rows.map((row) => ({ label: row.date, value: row.dau })),
      seasonLength: 7,
      horizonDays,
      dailyCadence: true,
      clampMin: 0,
    });
    const { points, ...quality } = result;
    return {
      ...quality,
      id: 'forecast-dau',
      metric: 'DAU',
      horizon: `${horizonDays} days`,
      algorithm: this.engine.name,
      actualVsForecast: points,
    };
  }
}
