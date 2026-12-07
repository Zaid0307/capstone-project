import { isSetDone, lastLoggedExercise, setValues } from './workoutLog';

// Progress per exercise of a plan (E126, reference 2: "86 %"): how much of the
// planned work was reached the last time the exercise was trained.
//
// Every planned working set counts the same. A set scores the share of its
// target that was reached, at most 1:
// - repetitions: reps done ÷ top of the planned range (the top is the goal of
//   double progression; reaching it means "add weight next time"),
// - time: seconds held ÷ planned seconds.
// Logged working sets are matched to planned ones in order; planned sets that
// were not done score 0, extra sets are ignored. For exercises done per side
// the weaker side counts. Warm-up sets do not count.

const targetOf = dose => (dose.unit === 'seconds' ? dose.value : dose.max);

function amountOf(set, unit) {
  const amounts = setValues(set).map(values => (unit === 'seconds' ? values.seconds : values.reps));
  if (amounts.some(amount => amount === null || amount === undefined)) {
    // One side missing counts as not done for that side.
    return amounts.every(amount => amount === null || amount === undefined) ? null : 0;
  }
  return Math.min(...amounts);
}

// { percent, ratio, setsPlanned, setsDone, reachedTop } for one plan entry and
// the exercise as last logged, or null when it was never trained.
export function entryProgress(entry, logged) {
  if (!logged) return null;
  const planned = entry.sets.filter(set => set.type === 'working');
  if (planned.length === 0) return null;
  const done = logged.sets.filter(set => set.type !== 'warmup' && isSetDone(set));
  let total = 0;
  let reachedTop = true;
  planned.forEach((target, index) => {
    const goal = targetOf(target.dose);
    const set = done[index];
    const amount = set ? amountOf(set, target.dose.unit) : null;
    const score = amount === null || !(goal > 0) ? 0 : Math.min(1, amount / goal);
    if (score < 1) reachedTop = false;
    total += score;
  });
  const ratio = total / planned.length;
  return {
    ratio,
    percent: Math.round(ratio * 100),
    setsPlanned: planned.length,
    setsDone: Math.min(done.length, planned.length),
    reachedTop,
  };
}

// Progress of every entry of a plan from the training log: { [entryId]: progress | null }.
export function planEntryProgress(plan, workouts) {
  const result = {};
  for (const day of plan.days ?? []) {
    for (const entry of day.entries ?? []) {
      result[entry.id] = entryProgress(entry, lastLoggedExercise(workouts, entry));
    }
  }
  return result;
}

// Average progress of the entries that were trained (null if none was): for a day or a plan.
export function averageProgress(progresses) {
  const known = progresses.filter(Boolean);
  if (known.length === 0) return null;
  const ratio = known.reduce((sum, item) => sum + item.ratio, 0) / known.length;
  return { ratio, percent: Math.round(ratio * 100), trained: known.length };
}

// Per planned working set of an entry: how far the last training got, for the
// detail view: [{ ratio, percent, amount, weight, unit, goal }]; amount is null for a set
// that was not done. Empty when the exercise was never trained.
export function setProgresses(entry, logged) {
  if (!logged) return [];
  const planned = entry.sets.filter(set => set.type === 'working');
  const done = logged.sets.filter(set => set.type !== 'warmup' && isSetDone(set));
  return planned.map((target, index) => {
    const goal = targetOf(target.dose);
    const set = done[index];
    const amount = set ? amountOf(set, target.dose.unit) : null;
    const ratio = amount === null || !(goal > 0) ? 0 : Math.min(1, amount / goal);
    const weights = set ? setValues(set).map(values => values.weight ?? 0) : [];
    return {
      ratio,
      percent: Math.round(ratio * 100),
      amount,
      weight: weights.length ? Math.max(...weights) : null,
      unit: target.dose.unit,
      goal,
    };
  });
}
