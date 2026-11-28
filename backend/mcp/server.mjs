import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';

const api = new URL(
  process.env.PRODUCTPULSE_API_URL || 'http://127.0.0.1:4000',
);
const token = process.env.PRODUCTPULSE_TOKEN;
const source = process.env.PRODUCTPULSE_SOURCE;
if (!token || !source)
  throw new Error(
    'Set PRODUCTPULSE_TOKEN and PRODUCTPULSE_SOURCE for the account and source to read.',
  );
if (
  api.protocol !== 'https:' &&
  !(
    api.protocol === 'http:' &&
    ['127.0.0.1', 'localhost', '[::1]'].includes(api.hostname)
  )
) {
  throw new Error('Use HTTPS for a remote ProductPulse API.');
}

const server = new McpServer({ name: 'productpulse', version: '1.0.0' });
const date = z
  .string()
  .date()
  .describe('Calendar date in the reporting timezone (YYYY-MM-DD)');
const windowFields = { startDate: date, endDate: date };
const annotations = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: false,
};

async function readWindow({ startDate, endDate, locale = 'en' }) {
  if (startDate > endDate)
    throw new Error('startDate must be on or before endDate');
  const url = new URL('/imports/daily-metrics', api);
  url.search = new URLSearchParams({ source, startDate, endDate, locale });
  const response = await fetch(url, {
    headers: { Authorization: 'Bearer ' + token },
    redirect: 'error',
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok)
    throw new Error('ProductPulse returned HTTP ' + response.status);
  return response.json();
}

function result(data) {
  return {
    structuredContent: data,
    content: [{ type: 'text', text: JSON.stringify(data) }],
  };
}

server.registerTool(
  'get_metric_history',
  {
    description:
      'Read imported daily counts for the configured ProductPulse source. Missing dates have no observations.',
    annotations,
    inputSchema: {
      ...windowFields,
      metric: z.enum(['dau', 'signups', 'activated', 'paid']),
    },
  },
  async ({ metric, startDate, endDate }) => {
    const data = await readWindow({ startDate, endDate });
    return result({
      source: data.source,
      timezone: data.timezone,
      startDate,
      endDate,
      metric,
      unit: 'users',
      observations: data.rows.map((row) => ({
        date: row.date,
        value: row[metric],
        importId: row.importId,
      })),
    });
  },
);

server.registerTool(
  'get_recommendation_evidence',
  {
    description:
      'Read the detected rule, actual triggers and saved decision for the configured source and reporting window.',
    annotations,
    inputSchema: {
      ...windowFields,
      locale: z.enum(['uk', 'en']).default('en'),
    },
  },
  async ({ startDate, endDate, locale }) => {
    const data = await readWindow({ startDate, endDate, locale });
    return result({
      source: data.source,
      timezone: data.timezone,
      startDate,
      endDate,
      observationCount: data.rows.length,
      recommendations: data.recommendations,
    });
  },
);

await server.connect(new StdioServerTransport());
