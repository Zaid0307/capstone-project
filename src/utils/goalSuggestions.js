import { addDays } from './analysis/dates';
import { isPlanActive } from './analysis/adherence';
import { isCountable, isFirstRowOfSet, toSetRows } from './analysis/setRows';
import { estimateOneRepMax } from './analysis/strength';
import { weekGoal } from './analysis/weekGoal';
import { metricSeries, movingAverage, weeklyTrend } from './bodyMetrics';
import { goalProblems } from './goals';
import { weightStepFor } from './progression';

// Goal suggestions from the training history (E147): at most 3 ready goal drafts
// { type, fields, reasonKey, reasonParams } that pass goalProblems. The texts are the
// keys in reasonKey (goals.suggest.*) with reasonParams; names are resolved in the UI.
//   lift       – the 2 most trained exercises of the last 8 weeks (at least 3
//                sessions): the best set as weight at the same reps, +5 % (at least
//                +2.5 kg) in plate steps, deadline in 8 weeks
//   frequency  – with an active plan: its days a week for 8 weeks
//   bodyweight – with a trend (4+ entries in 4 weeks): average + 4 weeks of trend
// A goal of the same type (and exercise) that is not reached yet is not suggested again.

const WEEKS = 8;
const MAX_SUGGESTIONS = 3;
const MAX_LIFTS = 2;
const MIN_SESSIONS = 3;
const MIN_BODY_ENTRIES = 4;
const BODY_DAYS = 28;

const roundTo = (value, step) => Math.round(value / step) * step;
// Avoids float noise such as 52.5000000001.
const clean = value => Math.round(value * 100) / 100;

function liftSuggestion(exerciseId, rows, today) {
  let best = null;
  for (const row of rows) {
    const e1rm = estimateOneRepMax(row.weight, row.reps);
    if (e1rm !== null && (!best || e1rm > best.e1rm)) best = { e1rm, reps: row.reps };
  }
  if (!best) return null;
  const equivalent = best.reps === 1 ? best.e1rm : best.e1rm / (1 + best.reps / 30);
  const step = weightStepFor(exerciseId, equivalent);
  const current = roundTo(equivalent, step);
  let target = roundTo(current + Math.max(2.5, current * 0.05), step);
  if (target <= current) target = current + step;
  return {
    type: 'lift',
    fields: { exerciseId, weight: clean(target), reps: best.reps, deadline: addDays(today, 7 * WEEKS) },
    reasonKey: 'goals.suggest.reason.lift',
    reasonParams: { exerciseId, current: clean(current), reps: best.reps, weeks: WEEKS },
  };
}

function liftSuggestions(workouts, today) {
  const from = addDays(today, -(7 * WEEKS - 1));
  const rows = toSetRows(workouts).filter(
    row => row.exerciseId && row.type === 'working' && isCountable(row) && row.date >= from && row.date <= today
  );
  const byExercise = new Map();
  for (const row of rows) {
    if (!byExercise.has(row.exerciseId)) byExercise.set(row.exerciseId, { rows: [], sessions: new Set(), sets: 0 });
    const entry = byExercise.get(row.exerciseId);
    entry.rows.push(row);
    entry.sessions.add(row.workoutId);
    if (isFirstRowOfSet(row)) entry.sets += 1;
  }
  return [...byExercise.entries()]
    .filter(([, entry]) => entry.sessions.size >= MIN_SESSIONS)
    .sort((a, b) => b[1].sets - a[1].sets)
    .slice(0, MAX_LIFTS)
    .map(([exerciseId, entry]) => liftSuggestion(exerciseId, entry.rows, today))
    .filter(Boolean);
}

function frequencySuggestion(plans, today) {
  if (!plans.some(isPlanActive)) return null;
  const perWeek = weekGoal([], plans, today).target;
  // A fallback target of 1 (plan without planned days) is no useful goal.
  if (!(perWeek >= 2)) return null;
  return {
    type: 'frequency',
    fields: { perWeek, weeks: WEEKS, deadline: null },
    reasonKey: 'goals.suggest.reason.frequency',
    reasonParams: { perWeek, weeks: WEEKS },
  };
}

function bodyweightSuggestion(bodyEntries, today) {
  const from = addDays(today, -(BODY_DAYS - 1));
  const series = metricSeries(bodyEntries, 'weight').filter(point => point.date <= today);
  if (series.filter(point => point.date >= from).length < MIN_BODY_ENTRIES) return null;
  const trend = weeklyTrend(series, today, BODY_DAYS);
  if (!trend) return null;
  const current = movingAverage(series).at(-1).average;
  const target = clean(roundTo(current + 4 * trend, 0.5));
  if (target === clean(roundTo(current, 0.5))) return null;
  return {
    type: 'bodyweight',
    fields: { weight: target, startWeight: current, deadline: addDays(today, BODY_DAYS) },
    reasonKey: 'goals.suggest.reason.bodyweight',
    reasonParams: { current: clean(current), trend },
  };
}

export function suggestGoals({ workouts = [], plans = [], bodyEntries = [], goals = [], today }) {
  const open = goals.filter(goal => !goal.reachedAt);
  const taken = suggestion =>
    open.some(goal => goal.type === suggestion.type && (suggestion.type !== 'lift' || goal.exerciseId === suggestion.fields.exerciseId));
  return [...liftSuggestions(workouts, today), frequencySuggestion(plans, today), bodyweightSuggestion(bodyEntries, today)]
    .filter(Boolean)
    .filter(suggestion => !taken(suggestion))
    .filter(suggestion => goalProblems({ type: suggestion.type, ...suggestion.fields, startDate: today }).length === 0)
    .slice(0, MAX_SUGGESTIONS);
}
