import { exerciseKeyOf, toSetRows } from '../../utils/analysis/setRows';
import { personalRecords, repsAtWeightRecords } from '../../utils/analysis/records';
import { roundToHalf } from '../../utils/analysis/strength';
import memoizeLast from '../../utils/memoizeLast';

// Record types shown after a training (02-tagebuch 3.3, E107): heaviest weight,
// best estimated maximum (Epley), more reps at a weight lifted before, most
// repetitions without weight and longest hold.
export const SUMMARY_RECORD_TYPES = ['heaviestWeight', 'bestE1rm', 'repsAtWeight', 'mostReps', 'longestHold'];

const byDateThenCreated = (a, b) => a.date.localeCompare(b.date) || (a.createdAt ?? '').localeCompare(b.createdAt ?? '');
const typeOrder = record => SUMMARY_RECORD_TYPES.indexOf(record.type);

// All personal bests of the summary types over set rows, in date order:
// [{ exerciseKey, side, type, value, previous, weight?, date, workoutId }].
export function trainingRecords(rows) {
  return [...personalRecords(rows).filter(record => SUMMARY_RECORD_TYPES.includes(record.type)), ...repsAtWeightRecords(rows)]
    .sort((a, b) => a.date.localeCompare(b.date) || typeOrder(a) - typeOrder(b));
}

// New personal records set in this workout, compared with all earlier workouts:
// [{ exercise (the logged exercise), side, type, value, previous, weight? }].
export function newRecordsOf(workout, workouts) {
  const history = [...workouts.filter(item => item.id !== workout.id), workout].sort(byDateThenCreated);
  return trainingRecords(toSetRows(history))
    .filter(record => record.workoutId === workout.id)
    .map(({ exerciseKey, workoutId, date, ...record }) => ({
      ...record,
      exercise: workout.exercises.find(item => exerciseKeyOf(item) === exerciseKey) ?? null,
    }))
    .filter(record => record.exercise)
    .sort((a, b) => workout.exercises.indexOf(a.exercise) - workout.exercises.indexOf(b.exercise) || typeOrder(a) - typeOrder(b));
}

// Number of new personal records per workout id, for the diary list. Remembered
// while the diary array stays the same (300 trainings: computed once).
export const recordCountsByWorkout = memoizeLast(workouts => {
  const counts = new Map();
  const history = [...workouts].sort(byDateThenCreated);
  for (const record of trainingRecords(toSetRows(history))) {
    counts.set(record.workoutId, (counts.get(record.workoutId) ?? 0) + 1);
  }
  return counts;
});

// The value of a record as text: "62.5 kg", "45 s", "12", "9 reps at 60 kg".
export function recordValueText(record, value, { t, language }) {
  const format = number => number.toLocaleString(language, { maximumFractionDigits: 1 });
  if (record.type === 'longestHold') return `${format(value)} s`;
  if (record.type === 'heaviestWeight' || record.type === 'bestE1rm') return `${format(roundToHalf(value))} kg`;
  if (record.type === 'repsAtWeight') return t('records.repsAtWeight', { reps: format(value), weight: format(record.weight) });
  return format(value);
}

// One record as a line: "Bench press: Weight 62.5 kg (before 60 kg)".
export function recordText(record, exerciseName, { t, language }) {
  const side = record.side ? ` (${t(`workout.sides.${record.side}`)})` : '';
  return t('summary.records.item', {
    exercise: `${exerciseName}${side}`,
    type: t(`records.type.${record.type}`),
    value: recordValueText(record, record.value, { t, language }),
    previous: recordValueText(record, record.previous, { t, language }),
  });
}
