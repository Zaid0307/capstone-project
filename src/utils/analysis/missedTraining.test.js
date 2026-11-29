import { calendarMonth, openSessionsOfWeek } from './calendar';
import { weekGoal } from './weekGoal';
import { loggedExercise, makePlan, makeWorkout, set } from './testing';

// E108: a missed planned training can be caught up on another day (moved) or
// marked as skipped. Weekly goal and streak come from weekGoal (E134).
const TODAY = '2026-11-13'; // Friday of week 46
const plan = makePlan({
  id: 'a',
  days: [
    { id: 'mon', weekday: 'monday' },
    { id: 'wed', weekday: 'wednesday' },
  ],
  schedule: { startDate: '2026-11-01' },
});
const trained = (date, dayId, extra = {}) =>
  makeWorkout({
    date,
    plan: { planId: 'a', dayId },
    exercises: [loggedExercise({ exerciseId: 'barbell_bench_press', sets: [set({ weight: 50, reps: 8 })] })],
    ...extra,
  });
const skipped = (date, dayId) => makeWorkout({ date, status: 'skipped', plan: { planId: 'a', dayId } });
// Week 45 reached the goal (2 of 2), so the streak starts at 1.
const lastWeek = [trained('2026-11-02', 'mon'), trained('2026-11-04', 'wed')];
const findDay = (weeks, date) => weeks.flatMap(week => week.days).find(day => day.date === date);

describe('openSessionsOfWeek', () => {
  it('lists past planned trainings of the running week that are not done yet', () => {
    const open = openSessionsOfWeek([plan], [...lastWeek, trained('2026-11-09', 'mon')], TODAY);
    expect(open.map(session => [session.date, session.dayId])).toEqual([['2026-11-11', 'wed']]);
  });

  it('leaves out skipped, moved and last week sessions', () => {
    expect(openSessionsOfWeek([plan], [...lastWeek, skipped('2026-11-09', 'mon'), trained('2026-11-12', 'wed')], TODAY)).toEqual([]);
    // Last week's Wednesday is over: missed by itself, not open.
    expect(openSessionsOfWeek([plan], [trained('2026-11-02', 'mon')], '2026-11-09')).toEqual([]);
  });
});

describe('missed trainings, weekly goal and streak', () => {
  it('a training moved to today covers the planned day and counts for the week', () => {
    const before = [...lastWeek, trained('2026-11-09', 'mon')];
    expect(weekGoal(before, [plan], TODAY)).toMatchObject({ done: 1, target: 2, reached: false, streak: 1 });

    const moved = [...before, trained(TODAY, 'wed')];
    expect(openSessionsOfWeek([plan], moved, TODAY)).toEqual([]);
    expect(findDay(calendarMonth([plan], moved, '2026-11', TODAY), '2026-11-11').planned[0].state).toBe('done');
    expect(weekGoal(moved, [plan], TODAY)).toMatchObject({ done: 2, reached: true, streak: 2 });
  });

  it('a skipped training is missed and never counts as a training', () => {
    const workouts = [...lastWeek, trained('2026-11-09', 'mon'), skipped('2026-11-11', 'wed')];
    expect(findDay(calendarMonth([plan], workouts, '2026-11', TODAY), '2026-11-11').status).toBe('missed');
    expect(weekGoal(workouts, [plan], TODAY)).toMatchObject({ done: 1, reached: false, streak: 1 });
    // The week ends below the goal: the streak starts again.
    expect(weekGoal(workouts, [plan], '2026-11-16')).toMatchObject({ done: 0, streak: 0 });
  });

  it('rest days between trainings do not break the streak', () => {
    const workouts = [...lastWeek, trained('2026-11-09', 'mon'), trained('2026-11-11', 'wed')];
    expect(weekGoal(workouts, [plan], '2026-11-15')).toMatchObject({ done: 2, streak: 2 });
  });
});
