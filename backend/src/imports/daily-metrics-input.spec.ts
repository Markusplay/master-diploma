import { parseMetricImport } from './daily-metrics-input';
const base = { source: 'Pilot', timezone: 'UTC' };
const header = 'date,dau,signups,activated,paid';
describe('Daily aggregate import', () => {
  it('recognizes quoted, reordered records from the same source as one batch', () => {
    const a = '2026-10-01,80,20,10,3',
      b = '2026-10-02,85,30,12,4';
    const input = parseMetricImport({
      ...base,
      csv: [header, a, b].join('\n'),
    });
    const replay = parseMetricImport({
      ...base,
      csv: ['\uFEFF' + header, b, '"2026-10-01",80,20,10,3'].join('\r\n'),
    });
    expect(replay).toEqual(input);
  });
  it.each([
    '2026-02-30,80,20,10,3',
    '2026-10-01,80,20,10,11',
    '2026-10-01,-1,0,0,0',
    '2026-10-01,80,2,2,1\n2026-10-01,81,2,2,1',
  ])('rejects invalid count, date, funnel or duplicate (%s)', (row) => {
    expect(() =>
      parseMetricImport({ ...base, csv: header + '\n' + row }),
    ).toThrow();
  });
});
