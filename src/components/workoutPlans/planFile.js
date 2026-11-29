import { exerciseById } from '../../data/exerciseLibrary';
import { EQUIPMENT } from '../../data/equipment';
import { copyPlan } from '../../utils/planEditing';
import { PLACES, PLAN_MUSCLES, SCHEDULE_TYPES, SET_TYPES, WEEKDAYS, migratePlan, planProblems } from '../../utils/workoutPlan';

// A plan as a file (E130): export one plan as JSON and take a file back in as a
// new own plan, e.g. for guests without an account or to pass a plan on next to
// the share link. The import trusts nothing in the file: it is read as data,
// every field is checked and rebuilt, and the plan gets new ids.

export const PLAN_FILE_FORMAT = 'getfit-plan';
export const PLAN_FILE_VERSION = 1;
const MAX_FILE_SIZE = 500_000;
const LIMITS = { days: 14, entries: 40, sets: 20, name: 100, text: 300 };

export function planFileName(plan) {
  const slug = (plan.nameOfWorkout || 'plan')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  return `getfit-plan-${slug || 'plan'}.json`;
}

// The file content: the plan without account or archive state.
export function planFileData(plan, exportedAt = new Date().toISOString()) {
  const { archived: _archived, isActive: _isActive, ...rest } = migratePlan(plan);
  return { format: PLAN_FILE_FORMAT, version: PLAN_FILE_VERSION, exportedAt, plan: rest };
}

class PlanFileError extends Error {}
const fail = reason => {
  throw new PlanFileError(reason);
};
const text = (value, max, required = false) => {
  if (value === undefined || value === null || value === '') return required ? fail('invalid') : '';
  if (typeof value !== 'string' || value.length > max) fail('invalid');
  return value;
};
const number = (value, { min = 0, max = 10_000, optional = true } = {}) => {
  if (value === null || value === undefined) return optional ? null : fail('invalid');
  if (typeof value !== 'number' || !Number.isFinite(value) || value < min || value > max) fail('invalid');
  return value;
};
const list = (value, max) => (Array.isArray(value) && value.length <= max ? value : fail('invalid'));

function cleanDose(dose) {
  if (!dose || typeof dose !== 'object') fail('invalid');
  if (dose.unit === 'seconds') return { unit: 'seconds', value: number(dose.value, { min: 1, max: 36_000, optional: false }) };
  if (dose.unit === 'repetitions') {
    return {
      unit: 'repetitions',
      min: number(dose.min, { min: 1, max: 1000, optional: false }),
      max: number(dose.max, { min: 1, max: 1000, optional: false }),
    };
  }
  return fail('invalid');
}

function cleanEntry(entry) {
  if (!entry || typeof entry !== 'object') fail('invalid');
  const exerciseId = typeof entry.exerciseId === 'string' && exerciseById(entry.exerciseId) ? entry.exerciseId : null;
  const exercise = text(entry.exercise, LIMITS.name);
  if (!exerciseId && !exercise.trim()) fail('invalid');
  return {
    exerciseId,
    exercise,
    muscle: PLAN_MUSCLES.includes(entry.muscle) ? entry.muscle : 'other',
    ...(entry.note ? { note: text(entry.note, LIMITS.text) } : {}),
    restSeconds: number(entry.restSeconds, { max: 3600 }),
    perSide: Boolean(entry.perSide),
    ...(typeof entry.groupId === 'string' && /^[\w-]{1,40}$/.test(entry.groupId) ? { groupId: entry.groupId } : {}),
    sets: list(entry.sets, LIMITS.sets).map(set => ({
      type: SET_TYPES.includes(set?.type) ? set.type : 'working',
      dose: cleanDose(set?.dose),
      weight: number(set?.weight, { max: 1000 }),
      rirTarget: number(set?.rirTarget, { max: 10 }),
    })),
  };
}

function cleanPlan(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) fail('invalid');
  const plan = migratePlan(raw);
  const schedule = plan.schedule ?? {};
  const clean = {
    id: 'imported',
    schemaVersion: plan.schemaVersion,
    nameOfWorkout: text(plan.nameOfWorkout, LIMITS.name, true),
    description: text(plan.description, LIMITS.text),
    schedule: {
      type: SCHEDULE_TYPES.includes(schedule.type) ? schedule.type : 'weekdays',
      ...(schedule.daysPerWeek ? { daysPerWeek: number(schedule.daysPerWeek, { min: 1, max: 7 }) } : {}),
    },
    days: list(plan.days, LIMITS.days).map(day => ({
      id: 'day',
      name: text(day?.name, LIMITS.name),
      weekdays: (Array.isArray(day?.weekdays) ? day.weekdays : []).filter(weekday => WEEKDAYS.includes(weekday)),
      ...(day?.note ? { note: text(day.note, LIMITS.text) } : {}),
      entries: list(day?.entries, LIMITS.entries).map(cleanEntry),
    })),
  };
  const setup = plan.setup;
  if (setup && PLACES.includes(setup.place)) {
    clean.setup = {
      place: setup.place,
      equipment: Array.isArray(setup.equipment) ? setup.equipment.filter(item => EQUIPMENT[item]) : null,
    };
  }
  return clean;
}

// { plan } with a new own plan from the file text, or { error } with
// 'tooLarge' | 'notJson' | 'notPlanFile' | 'newerVersion' | 'invalid'.
export function parsePlanFile(fileText) {
  if (typeof fileText !== 'string' || fileText.length > MAX_FILE_SIZE) return { error: 'tooLarge' };
  let data;
  try {
    data = JSON.parse(fileText);
  } catch {
    return { error: 'notJson' };
  }
  if (!data || data.format !== PLAN_FILE_FORMAT) return { error: 'notPlanFile' };
  if (typeof data.version !== 'number' || data.version > PLAN_FILE_VERSION) return { error: 'newerVersion' };
  try {
    const clean = cleanPlan(data.plan);
    if (planProblems(clean).length > 0) return { error: 'invalid' };
    // New ids for plan, days and entries: the copy belongs to the importer.
    return { plan: copyPlan(clean, clean.nameOfWorkout) };
  } catch (error) {
    if (error instanceof PlanFileError) return { error: error.message };
    throw error;
  }
}
