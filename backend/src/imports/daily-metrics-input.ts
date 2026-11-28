import { BadRequestException, PayloadTooLargeException } from '@nestjs/common';
import { createHash } from 'node:crypto';

export interface MetricRow {
  date: string;
  dau: number;
  signups: number;
  activated: number;
  paid: number;
}

export function requireSource(value: unknown): string {
  if (
    typeof value !== 'string' ||
    !value.trim() ||
    value.trim().length > 120 ||
    Array.from(value).some(
      (char) => char.charCodeAt(0) < 32 || char.charCodeAt(0) === 127,
    )
  ) {
    throw new BadRequestException('Specify a source name (1–120 characters).');
  }
  return value.trim();
}

export function validDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value))
    return false;
  const parsed = Date.parse(value);
  return (
    Number.isFinite(parsed) &&
    new Date(parsed).toISOString().slice(0, 10) === value
  );
}

export function parseMetricImport(body: {
  source?: unknown;
  timezone?: unknown;
  csv?: unknown;
}) {
  const source = requireSource(body?.source);
  if (typeof body.timezone !== 'string' || !body.timezone)
    throw new BadRequestException('Specify the reporting timezone.');
  let timezone: string;
  try {
    timezone = new Intl.DateTimeFormat('en', {
      timeZone: body.timezone,
    }).resolvedOptions().timeZone;
  } catch {
    throw new BadRequestException('Invalid reporting timezone.');
  }
  if (typeof body.csv !== 'string')
    throw new BadRequestException('Expected CSV text.');
  if (Buffer.byteLength(body.csv) > 80 * 1024)
    throw new PayloadTooLargeException('CSV exceeds 80 KiB.');
  const lines = body.csv
    .replace(/^\uFEFF/, '')
    .trimEnd()
    .split(/\r?\n/);
  // All five fields have numeric/date domains, so a valid cell cannot contain a comma or newline.
  function cells(line: string) {
    return line
      .split(',')
      .map((part) => part.trim().replace(/^"([^"]*)"$/, '$1'));
  }
  if (
    cells(lines[0]).join(',') !== 'date,dau,signups,activated,paid' ||
    lines.length < 2
  ) {
    throw new BadRequestException(
      'Expected date,dau,signups,activated,paid and at least one data row.',
    );
  }
  const dates = new Set<string>();
  const rows: MetricRow[] = lines
    .slice(1)
    .map((line, index) => {
      const [date, ...fields] = cells(line);
      if (
        !validDate(date) ||
        dates.has(date) ||
        fields.length !== 4 ||
        !fields.every((v) => /^\d+$/.test(v) && Number(v) <= 2147483647)
      ) {
        throw new BadRequestException(
          `Invalid date, repeated date or invalid count on CSV line ${index + 2}.`,
        );
      }
      const [dau, signups, activated, paid] = fields.map(Number);
      if (activated > signups || paid > activated)
        throw new BadRequestException(
          `Expected paid ≤ activated ≤ signups on CSV line ${index + 2}.`,
        );
      dates.add(date);
      return { date, dau, signups, activated, paid };
    })
    .sort((left, right) => left.date.localeCompare(right.date));
  const importId = createHash('sha256')
    .update(JSON.stringify([source, timezone, rows]))
    .digest('hex');
  return { source, timezone, rows, importId };
}
