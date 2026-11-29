import { EQUIPMENT } from '../data/equipment';
import { exerciseById } from '../data/exerciseLibrary';
import { isSetDone, setValues } from './workoutLog';

// Automatic progression suggestion (E129, double progression) for the next
// training of one exercise, as a pure function. The training page (diary helper)
// shows it; the texts are the keys in reasonKey with reasonValues.
//
// suggestProgression({ entry, last, feeling, aborted }):
//   entry   – the plan entry (sets with dose { unit, min, max | value } and weight)
//   last    – the exercise as last logged (lastLoggedExercise), or null
//   feeling – "How was it?" of that training, 1–5, or null
//   aborted – true when that training was ended early or the exercise skipped
// returns { action, weight, reps, seconds, step, reasonKey, reasonValues }
//   action: 'start'   – first time: the plan's values
//           'hold'    – keep weight and reps (incomplete, aborted or felt bad)
//           'addReps' – same weight, one more repetition in the sets below the top
//           'addWeight' – every working set reached the top: more weight, reps back to the bottom
//           'addTime' – timed exercise: hold 5 s longer
//           'harder'  – bodyweight exercise at the top: harder variant (variantId) or more reps
//   reps/seconds: the target per working set for the next training.

const ROUND = value => Math.round(value * 100) / 100;

// Weight step by equipment: dumbbells 1 kg up to 10 kg, then 2 kg; barbells
// (also EZ bar, trap bar, Smith machine) 2.5 kg; kettlebells 4 kg; machines and
// cable stacks one plate, usually 5 kg (2.5 kg below 20 kg); else 2.5 kg.
export function weightStepFor(exerciseId, weight = 0) {
  const equipment = exerciseById(exerciseId)?.equipment ?? [];
  const has = item => equipment.includes(item);
  if (has('barbell') || has('ez_bar') || has('trap_bar') || has('smith_machine')) return 2.5;
  if (has('dumbbells')) return weight < 10 ? 1 : 2;
  if (has('kettlebell')) return 4;
  if (equipment.some(item => item === 'cable_machine' || EQUIPMENT[item]?.kind === 'machine')) return weight < 20 ? 2.5 : 5;
  return 2.5;
}

const LOW_FEELING = 2;
const TIME_STEP = 5;

function doneWorkingSets(last) {
  return (last?.sets ?? []).filter(set => set.type !== 'warmup' && isSetDone(set));
}

// The weaker side counts for one-sided exercises.
const amount = (set, key) => Math.min(...setValues(set).map(values => values[key] ?? 0));
const heaviest = sets => Math.max(0, ...sets.flatMap(set => setValues(set).map(values => values.weight ?? 0)));

export function suggestProgression({ entry, last = null, feeling = null, aborted = false }) {
  const planned = entry.sets.filter(set => set.type === 'working');
  const dose = planned[0]?.dose ?? { unit: 'repetitions', min: 8, max: 12 };
  const isTimed = dose.unit === 'seconds';
  const plannedWeight = planned[0]?.weight ?? null;
  const base = { step: null, reasonValues: {} };

  if (!last || doneWorkingSets(last).length === 0) {
    return {
      ...base,
      action: 'start',
      weight: plannedWeight,
      reps: isTimed ? null : planned.map(() => dose.min),
      seconds: isTimed ? planned.map(() => dose.value) : null,
      reasonKey: 'progression.reason.start',
    };
  }

  const done = doneWorkingSets(last);
  const weight = heaviest(done) || plannedWeight;
  const lastAmounts = planned.map((_, index) => (done[index] ? amount(done[index], isTimed ? 'seconds' : 'reps') : 0));
  const hold = reasonKey => ({
    ...base,
    action: 'hold',
    weight,
    reps: isTimed ? null : lastAmounts.map(value => Math.max(value, dose.min)),
    seconds: isTimed ? lastAmounts.map(value => Math.max(value, 1)) : null,
    reasonKey,
  });

  if (aborted) return hold('progression.reason.aborted');
  if (feeling !== null && feeling <= LOW_FEELING) return hold('progression.reason.feeling');
  if (done.length < planned.length) {
    return { ...hold('progression.reason.incomplete'), reasonValues: { done: done.length, planned: planned.length } };
  }

  if (isTimed) {
    const reached = lastAmounts.every(value => value >= dose.value);
    if (!reached) return hold('progression.reason.timeNotReached');
    return {
      ...base,
      action: 'addTime',
      weight,
      reps: null,
      seconds: planned.map(() => dose.value + TIME_STEP),
      step: TIME_STEP,
      reasonKey: 'progression.reason.addTime',
      reasonValues: { seconds: TIME_STEP },
    };
  }

  const atTop = lastAmounts.every(value => value >= dose.max);
  if (!atTop) {
    return {
      ...base,
      action: 'addReps',
      weight,
      reps: lastAmounts.map(value => Math.min(dose.max, Math.max(dose.min, value + (value < dose.max ? 1 : 0)))),
      seconds: null,
      reasonKey: 'progression.reason.addReps',
      reasonValues: { max: dose.max },
    };
  }

  if (!weight) {
    // Bodyweight at the top of the range: a harder variant, else more reps.
    const variantId = exerciseById(entry.exerciseId)?.progression ?? null;
    return {
      ...base,
      action: 'harder',
      weight: null,
      reps: planned.map(() => (variantId ? dose.min : dose.max + 1)),
      seconds: null,
      variantId,
      reasonKey: variantId ? 'progression.reason.harderVariant' : 'progression.reason.moreReps',
      reasonValues: { max: dose.max },
    };
  }

  const step = weightStepFor(entry.exerciseId, weight);
  return {
    ...base,
    action: 'addWeight',
    weight: ROUND(weight + step),
    reps: planned.map(() => dose.min),
    seconds: null,
    step,
    reasonKey: 'progression.reason.addWeight',
    reasonValues: { step, max: dose.max, min: dose.min },
  };
}
