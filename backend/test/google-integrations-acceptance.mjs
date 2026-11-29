import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { NestFactory } from '@nestjs/core';

// Run against an isolated, schema-initialized PostgreSQL database after pnpm build.
if (!process.env.PRODUCTPULSE_TEST_DATABASE_URL)
  throw new Error(
    'Set PRODUCTPULSE_TEST_DATABASE_URL to an isolated test database.',
  );
process.env.DATABASE_URL = process.env.PRODUCTPULSE_TEST_DATABASE_URL;
process.env.PUBLIC_APP_URL = 'https://productpulse.example.test';
const { AppModule } = await import('../dist/app.module.js');
const app = await NestFactory.create(AppModule, { logger: false });
const http = globalThis.fetch;
const analyticsUrl =
  'https://analyticsdata.googleapis.com/v1beta/properties/123:runReport';
const gmailUrl = 'https://gmail.googleapis.com/gmail/v1/users/me/messages/send';
let reportRows = [
  ['20260601', '0'],
  ['20260602', '20'],
];
let mails = [];
let googleStatus = 200;
globalThis.fetch = async (url, init) => {
  assert.ok(url === analyticsUrl || url === gmailUrl);
  const payload = JSON.parse(init.body);
  assert.equal(init.method, 'POST');
  if (url === analyticsUrl) {
    assert.equal(init.headers.Authorization, 'Bearer ga4-test');
    assert.deepEqual(payload.metrics, [{ name: 'activeUsers' }]);
    assert.deepEqual(payload.dimensions, [{ name: 'date' }]);
    return Response.json(
      {
        metadata: { timeZone: 'Europe/Kyiv' },
        rowCount: reportRows.length,
        rows: reportRows.map(([date, dau]) => ({
          dimensionValues: [{ value: date }],
          metricValues: [{ value: dau }],
        })),
      },
      { status: googleStatus },
    );
  }
  assert.equal(init.headers.Authorization, 'Bearer gmail-test');
  mails.push(Buffer.from(payload.raw, 'base64url').toString());
  return Response.json({ id: 'test-message' });
};

try {
  await app.listen(0, '127.0.0.1');
  const base = await app.getUrl();
  async function api(path, body, session, expected = 200) {
    const response = await http(base + path, {
      method: body ? 'POST' : 'GET',
      headers: {
        ...(session && { Authorization: 'Bearer ' + session }),
        'Content-Type': 'application/json',
      },
      ...(body && { body: JSON.stringify(body) }),
    });
    const result = await response.json();
    assert.equal(response.status, expected, JSON.stringify(result));
    return result;
  }
  async function register() {
    const result = await api('/graphql', {
      query: 'mutation($input:RegisterInput!){register(input:$input){token}}',
      variables: {
        input: {
          email: randomUUID() + '@example.test',
          name: 'Integration test',
          password: randomUUID(),
          role: 'Analyst',
        },
      },
    });
    assert.ok(result.data?.register?.token);
    return result.data.register.token;
  }
  const session = await register(),
    other = await register();
  const prefix = '/integrations/google';
  const period = { propertyId: '123', from: '2026-06-01', to: '2026-06-02' };
  const sync = (range = period, expected = 200) =>
    api(
      prefix + '/ga4/sync',
      { ...range, accessToken: 'ga4-test' },
      session,
      expected,
    );
  const read = prefix + '/ga4?' + new URLSearchParams(period);
  const report = { ...period, locale: 'uk' };
  const preview = () => api(prefix + '/gmail/preview', report, session);
  const send = (message, expected, recipient = 'analyst@example.test') =>
    api(
      prefix + '/gmail/send',
      { ...report, ...message, recipient, accessToken: 'gmail-test' },
      session,
      expected,
    );
  await api(read, null, null, 401);
  await sync({ ...period, propertyId: 'abc' }, 400);
  await sync({ ...period, to: '2028-06-01' }, 400);
  const saved = await sync();
  assert.deepEqual(saved.rows, [
    { date: '2026-06-01', dau: 0 },
    { date: '2026-06-02', dau: 20 },
  ]);
  await Promise.all([sync(), sync()]);
  assert.deepEqual((await api(read, null, session)).rows, saved.rows);
  await api(read, null, other, 404);
  assert.deepEqual(await api(prefix + '/ga4/properties', null, other), []);
  reportRows = [
    ['20260530', '3'],
    ['20260531', '5'],
  ];
  await sync({ ...period, from: '2026-05-30', to: '2026-05-31' });
  const first = await preview();
  assert.match(first.body, /2\/2/);
  assert.match(first.body, /попереднього періоду: \+6/);
  assert.match(
    first.body,
    /https:\/\/productpulse\.example\.test\/uk\/integrations\?/,
  );
  assert.match(first.body, /2026-06-01 \| 0/);
  googleStatus = 403;
  await sync(period, 403);
  googleStatus = 200;
  reportRows = [['20260602', 'not-a-number']];
  await sync(period, 502);
  assert.deepEqual((await api(read, null, session)).rows, saved.rows);
  reportRows = [['20260602', '22']];
  await sync();
  const updated = await preview();
  assert.match(updated.body, /1\/2/);
  assert.doesNotMatch(updated.body, /попереднього періоду/);
  assert.doesNotMatch(updated.body, /2026-06-01 \|/);
  await send(first, 409);
  await send(updated, 400, 'analyst@example.test\r\nBcc:other@example.test');
  assert.equal(mails.length, 0);
  assert.equal((await send(updated, 200)).id, 'test-message');
  assert.equal(mails.length, 1);
  const [header, encoded] = mails[0].split('\r\n\r\n');
  assert.match(header, /To: analyst@example.test\r\n/);
  assert.equal(
    Buffer.from(encoded, 'base64').toString().replaceAll('\r\n', '\n'),
    updated.body,
  );
  reportRows = [];
  await sync();
  await api(prefix + '/gmail/preview', report, session, 422);
  console.log(
    'Google integration acceptance passed with real HTTP/PostgreSQL and simulated Google APIs.',
  );
} finally {
  globalThis.fetch = http;
  await app.close();
}
