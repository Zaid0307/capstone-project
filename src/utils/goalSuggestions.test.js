import { loggedExercise, makePlan, makeWorkout, set } from './analysis/testing';
import { goalProblems } from './goals';
import { suggestGoals } from './goalSuggestions';

const TODAY = '2026-11-27';
const session = (date, exerciseId, weight, reps, count = 1) =>
  makeWorkout({ date, exercises: [loggedExercise({ exerciseId, sets: Array.from({ length: count }, () => set({ weight, reps })) })] });
const squats = (weight, reps) => ['2026-10-20', '2026-11-03', '2026-11-17'].map(date => session(date, 'barbell_squat', weight, reps, 3));
const body = (date, weight) => ({ id: `body-${date}`, date, values: { weight } });
const suggest = (input = {}) => suggestGoals({ workouts: [], plans: [], bodyEntries: [], goals: [], today: TODAY, ...input });
const lifts = list => list.filter(item => item.type === 'lift');

describe('goal suggestions (E147)', () => {
  it('suggests nothing without data', () => {
    expect(suggest()).toEqual([]);
  });

  it('suggests a lift goal +5 % in plate steps at the same reps, 8 weeks out', () => {
    const [first] = lifts(suggest({ workouts: squats(100, 5) }));
    expect(first).toMatchObject({
      type: 'lift',
      fields: { exerciseId: 'barbell_squat', weight: 105, reps: 5, deadline: '2027-01-22' },
      reasonKey: 'goals.suggest.reason.lift',
    });
  });

  it('adds at least 2.5 kg and rounds to the equipment step', () => {
    expect(lifts(suggest({ workouts: squats(40, 8) }))[0].fields.weight).toBe(42.5);
    // 62 kg rounds to 62.5, +5 % = 65.6 rounds to 65
    expect(lifts(suggest({ workouts: squats(62, 8) }))[0].fields.weight).toBe(65);
  });

  it('turns a 10-rep set into the weight it means at those reps', () => {
    const [first] = lifts(suggest({ workouts: squats(60, 10) }));
    expect(first.fields).toMatchObject({ reps: 10, weight: 62.5 });
  });

  it('needs 3 sessions in the last 8 weeks', () => {
    expect(lifts(suggest({ workouts: squats(100, 5).slice(1) }))).toEqual([]);
    const old = ['2026-08-01', '2026-08-08', '2026-08-15'].map(date => session(date, 'barbell_squat', 100, 5));
    expect(lifts(suggest({ workouts: old }))).toEqual([]);
  });

  it('takes the 2 exercises with the most working sets', () => {
    const bench = ['2026-10-21', '2026-11-04', '2026-11-18'].map(date => session(date, 'barbell_bench_press', 80, 5, 4));
    const rows = ['2026-10-22', '2026-11-05', '2026-11-19'].map(date => session(date, 'barbell_row', 70, 8, 1));
    const result = lifts(suggest({ workouts: [...squats(100, 5), ...bench, ...rows] }));
    expect(result.map(item => item.fields.exerciseId)).toEqual(['barbell_bench_press', 'barbell_squat']);
  });

  it('suggests the plan days as frequency goal only with an active plan', () => {
    const plan = makePlan({ days: [{ id: 'a', weekday: 'monday' }, { id: 'b', weekday: 'wednesday' }, { id: 'c', weekday: 'friday' }] });
    expect(suggest({ plans: [plan] })).toEqual([
      expect.objectContaining({ type: 'frequency', fields: { perWeek: 3, weeks: 8, deadline: null } }),
    ]);
    expect(suggest({ plans: [{ ...plan, isActive: false }] })).toEqual([]);
  });

  it('suggests a body weight goal from the trend, rounded to 0.5 kg', () => {
    const bodyEntries = [body('2026-11-01', 84), body('2026-11-09', 83.5), body('2026-11-16', 83), body('2026-11-23', 82.5), body('2026-11-27', 82.2)];
    const [item] = suggest({ bodyEntries });
    expect(item.type).toBe('bodyweight');
    expect(item.fields.weight % 0.5).toBe(0);
    expect(item.fields.weight).toBeLessThan(82.2);
  });

  it('needs 4 entries in 4 weeks for body weight', () => {
    expect(suggest({ bodyEntries: [body('2026-11-01', 84), body('2026-11-16', 83), body('2026-11-27', 82)] })).toEqual([]);
    expect(suggest({ bodyEntries: [body('2026-09-01', 84), body('2026-09-10', 83), body('2026-09-20', 82), body('2026-10-01', 81)] })).toEqual([]);
  });

  it('skips goals that duplicate an open one, but not reached ones', () => {
    const workouts = squats(100, 5);
    const open = { id: 'g1', type: 'lift', exerciseId: 'barbell_squat', weight: 110, reps: 3, reachedAt: null };
    expect(lifts(suggest({ workouts, goals: [open] }))).toEqual([]);
    expect(lifts(suggest({ workouts, goals: [{ ...open, reachedAt: '2026-11-01' }] }))).toHaveLength(1);
    expect(lifts(suggest({ workouts, goals: [{ ...open, exerciseId: 'barbell_bench_press' }] }))).toHaveLength(1);
    const plan = makePlan({ days: [{ id: 'a', weekday: 'monday' }] });
    expect(suggest({ plans: [plan], goals: [{ id: 'g2', type: 'frequency', perWeek: 1, weeks: 4, reachedAt: null }] })).toEqual([]);
  });

  it('gives at most 3 suggestions and all of them pass goalProblems', () => {
    const bench = ['2026-10-21', '2026-11-04', '2026-11-18'].map(date => session(date, 'barbell_bench_press', 80, 5, 4));
    const plan = makePlan({ days: [{ id: 'a', weekday: 'monday' }, { id: 'b', weekday: 'thursday' }] });
    const bodyEntries = [body('2026-11-01', 84), body('2026-11-09', 83.5), body('2026-11-16', 83), body('2026-11-23', 82.5)];
    const result = suggest({ workouts: [...squats(100, 5), ...bench], plans: [plan], bodyEntries });
    expect(result.length).toBeLessThanOrEqual(3);
    expect(result.length).toBeGreaterThan(0);
    for (const item of result) expect(goalProblems({ type: item.type, ...item.fields, startDate: TODAY })).toEqual([]);
    const all = suggest({ plans: [plan], bodyEntries });
    for (const item of all) expect(goalProblems({ type: item.type, ...item.fields, startDate: TODAY })).toEqual([]);
  });
});
