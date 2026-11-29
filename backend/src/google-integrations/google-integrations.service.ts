import {
  BadGatewayException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { z } from 'zod';
import { PrismaService } from '../prisma.service';
import {
  checkPeriod,
  googlePost,
  googleToken,
  parseGa4Report,
  rangeSchema,
  reportLocale,
  validate,
  type Period,
} from './google-api';

const previewSchema = rangeSchema.extend({ locale: reportLocale });
const sendSchema = previewSchema.extend({
  accessToken: googleToken,
  recipient: z
    .email()
    .max(254)
    .regex(/^[!-~]+$/),
  subject: z.string().min(1).max(240),
  body: z.string().min(1).max(32000),
});
type AudienceRow = { date: string; dau: number };

function dayBefore(date: string, days: number) {
  return new Date(Date.parse(date) - days * 86400000)
    .toISOString()
    .slice(0, 10);
}
function average(rows: AudienceRow[]) {
  return rows.reduce((sum, row) => sum + row.dau, 0) / rows.length;
}

@Injectable()
export class GoogleIntegrationsService {
  constructor(@Inject(PrismaService) private readonly db: PrismaService) {}

  properties(userId: string) {
    return this.db.ga4Property.findMany({
      where: { userId },
      select: { propertyId: true, timezone: true, syncedAt: true },
      orderBy: { syncedAt: 'desc' },
    });
  }

  private async saved(userId: string, range: Period) {
    const result = await this.db.ga4Property.findUnique({
      where: { userId_propertyId: { userId, propertyId: range.propertyId } },
      select: {
        timezone: true,
        syncedAt: true,
        rows: {
          where: { date: { gte: range.from, lte: range.to } },
          select: { date: true, dau: true },
          orderBy: { date: 'asc' },
        },
      },
    });
    if (!result)
      throw new NotFoundException('Synchronize this GA4 property first.');
    return result;
  }

  async read(userId: string, input: unknown) {
    const range = validate(rangeSchema, input);
    checkPeriod(range);
    return { ...range, ...(await this.saved(userId, range)) };
  }

  async sync(userId: string, input: unknown) {
    const { accessToken, ...range } = validate(
      rangeSchema.extend({ accessToken: googleToken }),
      input,
    );
    checkPeriod(range);
    const url =
      'https://analyticsdata.googleapis.com/v1beta/properties/' +
      range.propertyId +
      ':runReport';
    const raw = await googlePost(url, accessToken, {
      dateRanges: [{ startDate: range.from, endDate: range.to }],
      dimensions: [{ name: 'date' }],
      metrics: [{ name: 'activeUsers' }],
      keepEmptyRows: true,
      limit: '366',
    });
    const { timezone, rows } = parseGa4Report(raw, range);
    const key = { userId, propertyId: range.propertyId };
    const syncedAt = new Date();
    await this.db.$transaction(async (tx) => {
      // The upsert serializes concurrent replacements of overlapping ranges for one property.
      const [previous] = await tx.$queryRaw<{ timezone: string }[]>`
        INSERT INTO ga4_properties (user_id, property_id, timezone, synced_at)
        VALUES (${userId}, ${range.propertyId}, ${timezone}, ${syncedAt})
        ON CONFLICT (user_id, property_id) DO UPDATE SET synced_at = EXCLUDED.synced_at
        RETURNING timezone`;
      if (previous.timezone !== timezone) {
        // Old daily buckets refer to different boundaries. Do not relabel them.
        await tx.ga4DailyAudience.deleteMany({ where: key });
        await tx.ga4Property.update({
          where: { userId_propertyId: key },
          data: { timezone },
        });
      } else {
        await tx.ga4DailyAudience.deleteMany({
          where: { ...key, date: { gte: range.from, lte: range.to } },
        });
      }
      if (rows.length)
        await tx.ga4DailyAudience.createMany({
          data: rows.map((row) => ({ ...key, ...row })),
        });
    });
    return { ...range, timezone, rows, syncedAt };
  }

  async preview(userId: string, input: unknown) {
    const { locale, ...range } = validate(previewSchema, input);
    const days = checkPeriod(range);
    const priorFrom = dayBefore(range.from, days);
    const saved = await this.saved(userId, { ...range, from: priorFrom });
    const rows = saved.rows.filter((row) => row.date >= range.from);
    if (!rows.length)
      throw new UnprocessableEntityException(
        'No saved observations for the selected period.',
      );
    const prior = saved.rows.filter((row) => row.date < range.from);
    const uk = locale === 'uk';
    const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
    const value = average(rows);
    const subject = 'ProductPulse GA4 | ' + range.from + ' - ' + range.to;
    const lines = [
      (uk ? 'Ресурс GA4' : 'GA4 property') + ': ' + range.propertyId,
      (uk ? 'Період' : 'Period') +
        ': ' +
        range.from +
        ' — ' +
        range.to +
        ' (' +
        saved.timezone +
        ')',
      (uk ? 'Днів зі спостереженнями' : 'Days with observations') +
        ': ' +
        rows.length +
        '/' +
        days,
      (uk
        ? 'Середня денна аудиторія за наявними спостереженнями'
        : 'Average DAU across observed days') +
        ': ' +
        number.format(value),
    ];
    if (prior.length === days && rows.length === days) {
      const difference = value - average(prior);
      lines.push(
        (uk
          ? 'Зміна середньої DAU до попереднього періоду'
          : 'Change in average DAU versus the previous period') +
          ': ' +
          (difference > 0 ? '+' : '') +
          number.format(difference),
      );
    }
    lines.push(
      '',
      uk ? 'Дата | Активні користувачі' : 'Date | Active users',
      ...rows.map((row) => row.date + ' | ' + row.dau),
    );
    if (process.env.PUBLIC_APP_URL) {
      const link = new URL(
        '/' + locale + '/integrations',
        process.env.PUBLIC_APP_URL,
      );
      link.search = new URLSearchParams(range).toString();
      lines.push('', link.toString());
    }
    return { subject, body: lines.join('\n') };
  }

  async send(userId: string, input: unknown) {
    const request = validate(sendSchema, input);
    const { subject, body } = await this.preview(userId, request);
    if (subject !== request.subject || body !== request.body)
      throw new ConflictException(
        'The report changed. Preview it again before sending.',
      );
    const encodedBody = Buffer.from(body.replace(/\n/g, '\r\n'))
      .toString('base64')
      .match(/.{1,76}/g)!
      .join('\r\n');
    const mime = [
      'To: ' + request.recipient,
      'Subject: ' + subject,
      'Date: ' + new Date().toUTCString(),
      'MIME-Version: 1.0',
      'Content-Type: text/plain; charset=UTF-8',
      'Content-Transfer-Encoding: base64',
      '',
      encodedBody,
    ].join('\r\n');
    const result = await googlePost(
      'https://gmail.googleapis.com/gmail/v1/users/me/messages/send',
      request.accessToken,
      {
        raw: Buffer.from(mime).toString('base64url'),
      },
    );
    const message = z.object({ id: z.string().min(1) }).safeParse(result);
    if (!message.success)
      throw new BadGatewayException(
        'Gmail did not confirm the message ID. Check Sent mail before retrying.',
      );
    return message.data;
  }
}
