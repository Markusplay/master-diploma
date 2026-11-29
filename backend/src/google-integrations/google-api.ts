import {
  BadGatewayException,
  BadRequestException,
  ForbiddenException,
  HttpException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { z } from 'zod';
import { validDate } from '../imports/daily-metrics-input';

const date = z.string().refine(validDate);
export const rangeSchema = z.object({
  propertyId: z.string().regex(/^[1-9]\d{0,19}$/),
  from: date,
  to: date,
});
export type Period = z.infer<typeof rangeSchema>;
export const googleToken = z
  .string()
  .min(1)
  .max(8192)
  .regex(/^[!-~]+$/);
export const reportLocale = z.enum(['uk', 'en']).default('uk');

export function validate<T>(schema: z.ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input);
  if (!result.success)
    throw new BadRequestException(
      'Invalid integration input: ' +
        result.error.issues.map((i) => i.path.join('.')).join(', '),
    );
  return result.data;
}

export function checkPeriod(range: Period) {
  const days = (Date.parse(range.to) - Date.parse(range.from)) / 86400000 + 1;
  if (days < 1 || days > 366)
    throw new BadRequestException('Select a period of 1 to 366 days.');
  return days;
}

export async function googlePost(
  url: string,
  token: string,
  body: unknown,
): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + token,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
      redirect: 'error',
      signal: AbortSignal.timeout(20000),
    });
  } catch {
    throw new ServiceUnavailableException(
      'The Google request could not be confirmed.',
    );
  }
  if (response.status === 401 || response.status === 403) {
    throw new ForbiddenException(
      'Check Google account access, consent and enabled APIs.',
    );
  }
  if (response.status === 429)
    throw new HttpException('Google quota exceeded. Try again later.', 429);
  if (!response.ok)
    throw new BadGatewayException(
      'Google could not complete the request (HTTP ' + response.status + ').',
    );
  try {
    return await response.json();
  } catch {
    throw new BadGatewayException('Google returned an unreadable response.');
  }
}

const reportSchema = z.object({
  metadata: z.object({ timeZone: z.string().min(1) }),
  rows: z
    .array(
      z.object({
        dimensionValues: z.tuple([
          z.object({ value: z.string().regex(/^\d{8}$/) }),
        ]),
        metricValues: z.tuple([z.object({ value: z.string().regex(/^\d+$/) })]),
      }),
    )
    .default([]),
  rowCount: z.number().int().nonnegative().optional(),
});

export function parseGa4Report(input: unknown, range: Period) {
  const parsed = reportSchema.safeParse(input);
  if (!parsed.success)
    throw new BadGatewayException('GA4 returned an invalid daily report.');
  const { metadata, rows: inputRows, rowCount } = parsed.data;
  if (rowCount !== undefined && rowCount !== inputRows.length) {
    throw new BadGatewayException('GA4 returned an incomplete report.');
  }
  try {
    new Intl.DateTimeFormat('en', { timeZone: metadata.timeZone });
  } catch {
    throw new BadGatewayException(
      'GA4 returned an unknown property time zone.',
    );
  }
  const dates = new Set<string>();
  const rows = inputRows
    .map(({ dimensionValues, metricValues }) => {
      const value = dimensionValues[0].value;
      const date =
        value.slice(0, 4) + '-' + value.slice(4, 6) + '-' + value.slice(6);
      const dau = Number(metricValues[0].value);
      if (
        !validDate(date) ||
        date < range.from ||
        date > range.to ||
        dates.has(date) ||
        dau > 2147483647
      ) {
        throw new BadGatewayException('GA4 returned invalid dates or counts.');
      }
      dates.add(date);
      return { date, dau };
    })
    .sort((a, b) => a.date.localeCompare(b.date));
  return { timezone: metadata.timeZone, rows };
}
