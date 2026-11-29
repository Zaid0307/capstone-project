import { exerciseById } from '../data/exerciseLibrary';
import { weightStepFor } from './progression';

// Warm-up ramp for the first heavy exercise of a training (E110): a share of the
// working weight with fewer reps each step, rounded to the weight steps of the
// equipment (weightStepFor of the plan helper).
export const WARMUP_STEPS = [
  { share: 0.4, reps: 8 },
  { share: 0.6, reps: 5 },
  { share: 0.8, reps: 3 },
];
// Below this working weight a ramp is not worth it (light isolation work).
export const MIN_RAMP_WEIGHT = 20;
const EMPTY_BAR = 20;
const BAR_EQUIPMENT = ['barbell', 'smith_machine'];

// The planned weight of the working sets, else the first one entered.
export function workingWeightOf(exercise) {
  const working = exercise.sets.filter(set => set.type === 'working');
  const planned = working.find(set => set.planned?.weight > 0)?.planned.weight;
  if (planned) return planned;
  const entered = working.map(set => set.weight ?? set.sides?.left?.weight ?? null).find(weight => weight > 0);
  return entered ?? null;
}

const isTimed = exercise => exercise.sets.some(set => set.type === 'working' && set.planned?.dose?.unit === 'seconds');

// The first exercise (in order, not skipped, with reps) whose working weight is
// at least MIN_RAMP_WEIGHT; null if there is none.
export function firstHeavyExercise(workout) {
  return (
    workout.exercises.find(exercise => !exercise.skipped && !isTimed(exercise) && workingWeightOf(exercise) >= MIN_RAMP_WEIGHT) ?? null
  );
}

// [{ weight, reps }] for a working weight: each step rounded to the weight step,
// at least the empty bar on barbell exercises, without steps that equal the
// one before or reach the working weight.
export function warmupRamp(workingWeight, exerciseId = null) {
  if (!(workingWeight > 0)) return [];
  const step = weightStepFor(exerciseId, workingWeight);
  const equipment = (exerciseId ? exerciseById(exerciseId)?.equipment : null) ?? [];
  const minimum = equipment.some(item => BAR_EQUIPMENT.includes(item)) ? EMPTY_BAR : step;
  const ramp = [];
  for (const { share, reps } of WARMUP_STEPS) {
    const weight = Math.max(minimum, Math.round((workingWeight * share) / step) * step);
    const rounded = Math.round(weight * 100) / 100;
    if (rounded >= workingWeight || ramp.some(item => item.weight === rounded)) continue;
    ramp.push({ weight: rounded, reps });
  }
  return ramp;
}
