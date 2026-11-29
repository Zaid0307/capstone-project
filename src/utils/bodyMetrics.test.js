import { cleanValue, metricSeries, metricSummary, movingAverage, weeklyTrend, withBodyValues } from './bodyMetrics';

const entry = (date, values) => ({ id: `body-${date}`, date, values });

describe('body metrics (E137)', () => {
  it('accepts only sensible values, also with a decimal comma', () => {
    expect(cleanValue('weight', '80,46')).toBe(80.5);
    expect(cleanValue('waist', 84.3)).toBe(84.5);
    expect(cleanValue('weight', 5)).toBeNull();
    expect(cleanValue('weight', 'abc')).toBeNull();
    expect(cleanValue('shoe', 42)).toBeNull();
  });

  it('merges a second entry of the same day', () => {
    const entries = [entry('2026-11-20', { weight: 80 })];
    expect(withBodyValues(entries, '2026-11-20', { waist: '85' })).toMatchObject({ id: 'body-2026-11-20', values: { weight: 80, waist: 85 } });
    expect(withBodyValues(entries, '2026-11-21', { weight: '' })).toBeNull();
  });

  it('averages over calendar days, not over points', () => {
    const series = metricSeries([entry('2026-11-01', { weight: 80 }), entry('2026-11-10', { weight: 82 }), entry('2026-11-12', { weight: 81 })], 'weight');
    expect(movingAverage(series).map(point => point.average)).toEqual([80, 82, 81.5]);
  });

  it('gives the change per week from the last four weeks', () => {
    const series = Array.from({ length: 15 }, (_, index) => ({ date: `2026-11-${String(index * 2 + 1).padStart(2, '0')}`, value: 85 - index * 0.2 }));
    expect(weeklyTrend(series, '2026-11-29')).toBeCloseTo(-0.7, 5);
    expect(weeklyTrend(series.slice(-2), '2026-11-29')).toBeNull();
  });

  it('summarizes one metric', () => {
    const entries = [entry('2026-11-20', { weight: 80, waist: 85 }), entry('2026-11-22', { weight: 79.6 })];
    expect(metricSummary(entries, 'weight', '2026-11-29')).toMatchObject({ unit: 'kg', latest: { date: '2026-11-22', value: 79.6, average: 79.8 }, perWeek: null });
    expect(metricSummary(entries, 'arm', '2026-11-29')).toMatchObject({ latest: null, points: [] });
  });
});
