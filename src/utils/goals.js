import { nanoid } from 'nanoid';
import { addDays, daysBetween, mondayOf } from './analysis/dates';
import { isCountable, toSetRows } from './analysis/setRows';
import { estimateOneRepMax, sessionBest } from './analysis/strength';
import { weekGoal } from './analysis/weekGoal';
import { metricSeries, movingAverage, weeklyTrend } from './bodyMetrics';

// Goals (E136). Three types:
//   lift       { exerciseId, weight, reps }  – "Squat 100 kg × 5": one working set
//              with at least that weight and those repetitions
//   frequency  { perWeek, weeks }            – "3 trainings a week for 8 weeks": that
//              many weeks in a row reaching perWeek, counted from the goal's start
//              with the weekly logic of E134 (weekGoal)
//   bodyweight { weight, startWeight }       – "80 kg": the 7-day average reaches it
// Every goal: { id, type, startDate, deadline | null, reachedAt | null, createdAt, updatedAt }.
//
// evaluateGoal(goal, { workouts, bodyEntries, plans, today }) →
//   { progress 0–1, percent, current, target, reached, forecast (date) | null, status }
//   status: 'reached' | 'onTrack' | 'late' (forecast after the deadline) |
//           'stalled' (data, but no trend towards the goal) | 'noData'
// Once reachedAt is set, a goal stays reached.

export const GOAL_TYPES = ['lift', 'frequency', 'bodyweight'];
const LIFT_TREND_DAYS = 56;

export function createGoal(type, fields, today) {
  return { id: `goal-${nanoid(10)}`, type, ...fields, startDate: today, deadline: fields.deadline ?? null, reachedAt: null, createdAt: today };
}

// Problems of a new goal as text-key suffixes; empty = fine.
export function goalProblems(goal) {
  const problems = [];
  const positive = (value, max) => typeof value === 'number' && Number.isFinite(value) && value > 0 && value <= max;
  if (!GOAL_TYPES.includes(goal.type)) problems.push('type');
  if (goal.type === 'lift') {
    if (!goal.exerciseId) problems.push('exercise');
    if (!positive(goal.weight, 1000)) problems.push('weight');
    if (!positive(goal.reps, 100) || !Number.isInteger(goal.reps)) problems.push('reps');
  }
  if (goal.type === 'frequency') {
    if (!positive(goal.perWeek, 14) || !Number.isInteger(goal.perWeek)) problems.push('perWeek');
    if (!positive(goal.weeks, 104) || !Number.isInteger(goal.weeks)) problems.push('weeks');
  }
  if (goal.type === 'bodyweight' && !positive(goal.weight, 400)) problems.push('weight');
  if (goal.deadline && goal.startDate && goal.deadline <= goal.startDate) problems.push('deadline');
  return problems;
}

const percentOf = progress => Math.round(progress * 100);
const clamp = value => Math.min(1, Math.max(0, value));

function result(goal, { progress, current, target, reached, forecast }) {
  const done = reached || Boolean(goal.reachedAt);
  let status;
  if (done) status = 'reached';
  else if (current === null || current === undefined) status = 'noData';
  else if (!forecast) status = 'stalled';
  else status = goal.deadline && forecast > goal.deadline ? 'late' : 'onTrack';
  const shown = done ? 1 : clamp(progress ?? 0);
  return { progress: shown, percent: percentOf(shown), current, target, reached: done, forecast: done ? null : forecast, status };
}

// Day a straight line through the points (x = days from the first point) reaches
// `target`, or null when it does not rise towards it.
function forecastDay(points, target, today) {
  if (points.length < 2) return null;
  const start = points[0].date;
  const xs = points.map(point => daysBetween(start, point.date));
  const meanX = xs.reduce((a, b) => a + b, 0) / xs.length;
  const meanY = points.reduce((sum, point) => sum + point.value, 0) / points.length;
  let top = 0;
  let bottom = 0;
  points.forEach((point, index) => {
    top += (xs[index] - meanX) * (point.value - meanY);
    bottom += (xs[index] - meanX) ** 2;
  });
  if (!bottom) return null;
  const slope = top / bottom;
  const last = points.at(-1).value;
  if ((target - last) * slope <= 0) return null;
  const days = Math.ceil((target - last) / slope);
  return addDays(today, Math.max(1, days));
}

function evaluateLift(goal, { workouts, today }) {
  // Sets from before the goal count as well: lifted once is reached.
  const rows = toSetRows(workouts).filter(
    row => row.exerciseId === goal.exerciseId && row.type === 'working' && row.done && isCountable(row) && row.date <= today
  );
  const reached = rows.some(row => (row.weight ?? 0) >= goal.weight && (row.reps ?? 0) >= goal.reps);
  // Best set as the weight it means at the goal's repetitions (Epley both ways).
  const equivalent = row => {
    const oneRepMax = estimateOneRepMax(row.weight, row.reps);
    if (oneRepMax === null) return null;
    return goal.reps === 1 ? oneRepMax : oneRepMax / (1 + goal.reps / 30);
  };
  const values = rows.map(equivalent).filter(value => value !== null);
  const current = values.length ? Math.round(Math.max(...values) * 10) / 10 : null;
  const targetMax = estimateOneRepMax(goal.weight, Math.min(goal.reps, 12));
  const from = addDays(today, -(LIFT_TREND_DAYS - 1));
  const points = sessionBest(rows.filter(row => row.date >= from))
    .filter(session => session.e1rm !== null)
    .map(session => ({ date: session.date, value: session.e1rm }));
  return result(goal, { progress: current === null ? 0 : current / goal.weight, current, target: goal.weight, reached, forecast: targetMax ? forecastDay(points, targetMax, today) : null });
}

function evaluateFrequency(goal, { workouts, plans, today }) {
  const since = workouts.filter(workout => workout.date >= mondayOf(goal.startDate));
  const week = weekGoal(since, plans, today, { goalPerWeek: goal.perWeek });
  const reached = week.streak >= goal.weeks;
  const needed = goal.weeks - week.streak;
  // Every week from now on reaching the goal: the end of the last needed week.
  const forecast = addDays(week.monday, 7 * (needed - (week.reached ? 0 : 1)) + 6);
  const anyTraining = since.length > 0;
  return result(goal, { progress: week.streak / goal.weeks, current: anyTraining ? week.streak : null, target: goal.weeks, reached, forecast });
}

function evaluateBodyweight(goal, { bodyEntries, today }) {
  const series = metricSeries(bodyEntries, 'weight').filter(point => point.date <= today);
  if (!series.length) return result(goal, { progress: 0, current: null, target: goal.weight, reached: false, forecast: null });
  const current = movingAverage(series).at(-1).average;
  const start = goal.startWeight ?? series.find(point => point.date >= goal.startDate)?.value ?? series[0].value;
  const losing = goal.weight < start;
  const reached = losing ? current <= goal.weight : current >= goal.weight;
  const progress = start === goal.weight ? 1 : (start - current) / (start - goal.weight);
  const perWeek = weeklyTrend(series, today);
  const forecast = perWeek && (goal.weight - current) * perWeek > 0 ? addDays(today, Math.ceil(((goal.weight - current) / perWeek) * 7)) : null;
  return result(goal, { progress, current, target: goal.weight, reached, forecast });
}

export function evaluateGoal(goal, { workouts = [], bodyEntries = [], plans = [], today }) {
  if (goal.type === 'lift') return evaluateLift(goal, { workouts, today });
  if (goal.type === 'frequency') return evaluateFrequency(goal, { workouts, plans, today });
  return evaluateBodyweight(goal, { bodyEntries, today });
}

// Goals reached now that were not marked yet: the page shows the notice once and
// saves reachedAt.
export function newlyReached(goals, context) {
  return goals.filter(goal => !goal.reachedAt && evaluateGoal(goal, context).reached);
}
