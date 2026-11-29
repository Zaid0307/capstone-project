import { addDays, daysBetween } from './analysis/dates';

// Body weight and measurements (E137), without photos. One entry per day:
//   { id: 'body-YYYY-MM-DD', date, values: { weight?, waist?, chest?, arm?, thigh? },
//     source?: 'appleHealth', updatedAt }
// Weight in kg, measurements in cm. A second entry on the same day replaces the
// values it names (merge), so weight from the morning and the waist later both stay.

export const BODY_METRICS = {
  weight: { unit: 'kg', min: 20, max: 400, step: 0.1 },
  waist: { unit: 'cm', min: 30, max: 250, step: 0.5 },
  chest: { unit: 'cm', min: 40, max: 250, step: 0.5 },
  arm: { unit: 'cm', min: 10, max: 100, step: 0.5 },
  thigh: { unit: 'cm', min: 20, max: 150, step: 0.5 },
};
export const BODY_METRIC_IDS = Object.keys(BODY_METRICS);

// Days of the trailing moving average and of the trend window.
export const AVERAGE_DAYS = 7;
export const TREND_DAYS = 28;

export const bodyEntryId = date => `body-${date}`;

// A valid value of a metric (rounded to its step) or null.
export function cleanValue(metric, value) {
  const spec = BODY_METRICS[metric];
  const number = typeof value === 'string' ? Number.parseFloat(value.replace(',', '.')) : value;
  if (!spec || typeof number !== 'number' || !Number.isFinite(number) || number < spec.min || number > spec.max) return null;
  return Math.round(Math.round(number / spec.step) * spec.step * 100) / 100;
}

// Adds the values of one day to the entries: { entries, entry } with the merged
// entry of that day, or null when no value was valid.
export function withBodyValues(entries, date, values, extra = {}) {
  const clean = Object.fromEntries(
    BODY_METRIC_IDS.map(metric => [metric, cleanValue(metric, values[metric])]).filter(([, value]) => value !== null)
  );
  if (!Object.keys(clean).length) return null;
  const id = bodyEntryId(date);
  const old = entries.find(entry => entry.id === id);
  return { ...old, id, date, ...extra, values: { ...old?.values, ...clean } };
}

// Points of one metric, oldest first: [{ date, value }].
export function metricSeries(entries, metric) {
  return entries
    .filter(entry => typeof entry.values?.[metric] === 'number')
    .map(entry => ({ date: entry.date, value: entry.values[metric] }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

// Trailing moving average over the last AVERAGE_DAYS calendar days of each point
// (not the last 7 points: gaps in logging do not stretch the window).
export function movingAverage(series, days = AVERAGE_DAYS) {
  return series.map((point, index) => {
    const from = addDays(point.date, -(days - 1));
    const window = series.slice(0, index + 1).filter(other => other.date >= from);
    const average = window.reduce((sum, other) => sum + other.value, 0) / window.length;
    return { ...point, average: Math.round(average * 100) / 100 };
  });
}

// Linear trend over the last TREND_DAYS days up to `today`: change per week
// (least squares), or null with fewer than 3 points or less than a week covered.
export function weeklyTrend(series, today, days = TREND_DAYS) {
  const from = addDays(today, -(days - 1));
  const points = series.filter(point => point.date >= from && point.date <= today);
  if (points.length < 3 || daysBetween(points[0].date, points.at(-1).date) < 7) return null;
  const xs = points.map(point => daysBetween(from, point.date));
  const meanX = xs.reduce((a, b) => a + b, 0) / xs.length;
  const meanY = points.reduce((sum, point) => sum + point.value, 0) / points.length;
  let top = 0;
  let bottom = 0;
  points.forEach((point, index) => {
    top += (xs[index] - meanX) * (point.value - meanY);
    bottom += (xs[index] - meanX) ** 2;
  });
  return bottom ? Math.round((top / bottom) * 7 * 100) / 100 : null;
}

// Summary of one metric for the page: latest value, its moving average, the
// change per week and the points for a chart.
export function metricSummary(entries, metric, today) {
  const series = metricSeries(entries, metric);
  const averaged = movingAverage(series);
  const latest = averaged.at(-1) ?? null;
  return {
    metric,
    unit: BODY_METRICS[metric].unit,
    latest: latest ? { date: latest.date, value: latest.value, average: latest.average } : null,
    perWeek: weeklyTrend(series, today),
    points: averaged,
  };
}
