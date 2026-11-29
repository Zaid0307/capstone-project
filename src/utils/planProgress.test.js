import { averageProgress, entryProgress, planEntryProgress } from './planProgress';

const reps = (min, max) => ({ type: 'working', dose: { unit: 'repetitions', min, max }, weight: null, rirTarget: null });
const entry = (sets, extra = {}) => ({ id: 'e1', exerciseId: 'barbell_squat', exercise: '', sets, ...extra });
const logged = (...values) => ({
  exerciseId: 'barbell_squat',
  skipped: false,
  sets: values.map(value => (typeof value === 'object' ? value : { type: 'working', weight: 60, reps: value, seconds: null })),
});

describe('entryProgress (E126)', () => {
  it('scores each planned set by the share of the top of its range that was reached', () => {
    // 3 × 8–12, last time 12, 10 and 8: (1 + 10/12 + 8/12) / 3 = 0.833…
    const progress = entryProgress(entry([reps(8, 12), reps(8, 12), reps(8, 12)]), logged(12, 10, 8));
    expect(progress.percent).toBe(83);
    expect(progress).toMatchObject({ setsPlanned: 3, setsDone: 3, reachedTop: false });
  });

  it('is 100 % only when every set reached the top, and counts missing sets as 0', () => {
    expect(entryProgress(entry([reps(8, 12), reps(8, 12)]), logged(12, 12))).toMatchObject({ percent: 100, reachedTop: true });
    expect(entryProgress(entry([reps(8, 12), reps(8, 12), reps(8, 12), reps(8, 12)]), logged(12, 12)).percent).toBe(50);
    // More reps than planned do not count above 100 %.
    expect(entryProgress(entry([reps(8, 12)]), logged(15)).percent).toBe(100);
  });

  it('ignores warm-up sets and handles time and per-side sets', () => {
    const warmup = { type: 'warmup', weight: 20, reps: 10, seconds: null };
    expect(entryProgress(entry([reps(8, 10)]), logged(warmup, 5)).percent).toBe(50);
    const hold = { type: 'working', dose: { unit: 'seconds', value: 60 }, weight: null, rirTarget: null };
    expect(entryProgress(entry([hold]), logged({ type: 'working', weight: null, reps: null, seconds: 45 })).percent).toBe(75);
    // Per side: the weaker side counts.
    const sides = { type: 'working', sides: { left: { weight: 10, reps: 12, seconds: null }, right: { weight: 10, reps: 9, seconds: null } } };
    expect(entryProgress(entry([reps(8, 12)]), logged(sides)).percent).toBe(75);
  });

  it('has no progress before the first training', () => {
    expect(entryProgress(entry([reps(8, 12)]), null)).toBeNull();
  });
});

describe('planEntryProgress and averageProgress', () => {
  it('uses the newest finished training of each exercise', () => {
    const plan = { days: [{ id: 'd', entries: [entry([reps(8, 12)]), { ...entry([reps(8, 12)]), id: 'e2', exerciseId: 'plank' }] }] };
    const workout = (date, value) => ({
      status: 'done',
      date,
      updatedAt: `${date}T10:00:00Z`,
      exercises: [{ ...logged(value), id: `x-${date}` }],
    });
    const result = planEntryProgress(plan, [workout('2026-11-01', 6), workout('2026-11-20', 12)]);
    expect(result.e1.percent).toBe(100);
    expect(result.e2).toBeNull();
    expect(averageProgress(Object.values(result))).toMatchObject({ percent: 100, trained: 1 });
    expect(averageProgress([null])).toBeNull();
  });
});
