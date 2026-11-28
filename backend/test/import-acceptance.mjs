import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

// Registers two temporary accounts. Point this at an isolated, schema-initialized test backend.
const base = process.env.PRODUCTPULSE_TEST_API;
if (!base) throw new Error('Set PRODUCTPULSE_TEST_API to an isolated API URL.');
const source = 'pilot';
const csv = await readFile(
  new URL('../../frontend/public/productpulse-sample.csv', import.meta.url),
  'utf8',
);
async function register() {
  const response = await fetch(base + '/graphql', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      query: 'mutation($input:RegisterInput!){register(input:$input){token}}',
      variables: {
        input: {
          email: randomUUID() + '@example.test',
          name: 'Acceptance',
          password: randomUUID(),
          role: 'Analyst',
        },
      },
    }),
  });
  const body = await response.json();
  assert.ok(body.data?.register?.token, JSON.stringify(body.errors));
  return body.data.register.token;
}
const account = await register();
const other = await register();
async function api(path, body, token = account, expected = 200) {
  const response = await fetch(base + '/imports/' + path, {
    method: body ? 'POST' : 'GET',
    headers: {
      Authorization: 'Bearer ' + token,
      'Content-Type': 'application/json',
    },
    ...(body && { body: JSON.stringify(body) }),
  });
  const result = await response.json();
  assert.equal(response.status, expected, JSON.stringify(result));
  return result;
}
const payload = { source, timezone: 'Europe/Kyiv', csv };
const preview = await api('daily-metrics/preview', payload);
assert.equal(preview.rows, 14);
assert.equal(preview.missingDaysCount, 0);
assert.equal(preview.sampleRows.length, 3);
assert.deepEqual(await api('sources'), []);
const saved = await api('daily-metrics', payload, account, 201);
assert.equal(saved.importId, preview.importId);
const path =
  'daily-metrics?source=pilot&locale=uk&startDate=2026-06-01&endDate=2026-06-14';
const start = await api(path);
assert.equal(start.rows.length, 14);
assert.equal(start.rows.at(-1).dau, 2330);
const rec = start.recommendations[0];
assert.equal(rec.status, 'Open');
assert.match(rec.reason, /34,9/);
assert.equal(rec.provenance.importId, preview.importId);
assert.deepEqual(
  rec.conditions
    .filter((c) => c.triggered)
    .map((c) => [c.metric, c.numerator, c.denominator, c.threshold]),
  [['paymentConversion', 489, 1400, 35]],
);
assert.match(rec.relatedKpi, /оплат/);
assert.doesNotMatch(rec.reason, /нижча за ціль 62/);
await api('daily-metrics/status', {
  source,
  id: rec.id,
  status: 'Accepted',
  locale: 'uk',
});
assert.equal(
  (await api('daily-metrics', payload, account, 201)).replayed,
  true,
);
const readback = await api(path);
assert.deepEqual(readback.rows, start.rows);
assert.equal(readback.recommendations[0].status, 'Accepted');
for (const days of [7, 14, 30, 90]) {
  const data = await api(path + '&horizonDays=' + days);
  const future = data.forecast.actualVsForecast.filter(
    (point) => point.actual == null,
  );
  assert.equal(future.length, days);
  assert.equal(future[0].date, '2026-06-15');
  assert.equal(
    future.at(-1).date,
    new Date(Date.UTC(2026, 5, 14 + days)).toISOString().slice(0, 10),
  );
}
await api(
  'daily-metrics',
  { ...payload, csv: csv.trimEnd() + '\n2026-06-15,2400,10,30,1' },
  account,
  400,
);
assert.deepEqual((await api(path)).rows, start.rows);
assert.deepEqual(await api('sources', undefined, other), []);
await api(path, undefined, other, 404);
await api(path, undefined, 'invalid', 401);
const client = new Client({ name: 'acceptance', version: '1.0.0' });
await client.connect(
  new StdioClientTransport({
    command: process.execPath,
    args: [fileURLToPath(new URL('../mcp/server.mjs', import.meta.url))],
    env: {
      PRODUCTPULSE_TOKEN: account,
      PRODUCTPULSE_SOURCE: source,
      PRODUCTPULSE_API_URL: base,
    },
  }),
);
try {
  assert.deepEqual((await client.listTools()).tools.map((t) => t.name).sort(), [
    'get_metric_history',
    'get_recommendation_evidence',
  ]);
  const range = { startDate: '2026-06-01', endDate: '2026-06-14' };
  const metrics = await client.callTool({
    name: 'get_metric_history',
    arguments: { ...range, metric: 'dau' },
  });
  assert.equal(metrics.structuredContent.observations.at(-1).value, 2330);
  assert.equal(
    metrics.structuredContent.observations.at(-1).importId,
    preview.importId,
  );
  const evidence = await client.callTool({
    name: 'get_recommendation_evidence',
    arguments: { ...range, locale: 'uk' },
  });
  assert.deepEqual(
    evidence.structuredContent.recommendations,
    readback.recommendations,
  );
  const empty = await client.callTool({
    name: 'get_metric_history',
    arguments: {
      startDate: '2025-01-01',
      endDate: '2025-01-31',
      metric: 'paid',
    },
  });
  assert.deepEqual(empty.structuredContent.observations, []);
} finally {
  await client.close();
}
console.log(
  'PASS: preview, source reconciliation, decision persistence, replay, invalid batch, source isolation, four calendar horizons and two read-only MCP tools.',
);
console.log(
  JSON.stringify({
    lastDate: start.rows.at(-1).date,
    dau: start.rows.at(-1).dau,
    reason: rec.reason,
    statusAfterReplay: readback.recommendations[0].status,
  }),
);
