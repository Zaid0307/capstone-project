import { dashboardData } from '../../components/analysis/dashboardData';
import { defaultFilters } from './filters';
import { activityRings } from './rings';
import { loggedExercise, makePlan, makeWorkout, set } from './testing';
import { weekGoal } from './weekGoal';

// Today is Friday 27.11.2026; the week runs from Monday 23.11.
const TODAY = '2026-11-27';
const done = (date, planId = null) =>
  makeWorkout({
    date,
    plan: planId ? { planId, dayId: 'a' } : null,
    exercises: [loggedExercise({ exerciseId: 'barbell_squat', sets: [set({ weight: 100, reps: 10 })] })],
  });
const twoDays = (id, extra = {}) => makePlan({ id, days: [{ id: 'a', weekdays: ['monday'] }, { id: 'b', weekdays: ['thursday'] }], ...extra });

describe('weekGoal (E134)', () => {
  const active = twoDays('active');
  const archived = twoDays('old', { archived: true });
  const plans = [active, archived];
  const workouts = [
    done('2026-11-09', 'active'), done('2026-11-12', 'active'),
    done('2026-11-16', 'active'), done('2026-11-19'),
    done('2026-11-23', 'active'), done('2026-11-24', 'old'), done('2026-11-26', 'active'),
    done('2026-11-28', 'active'),
    makeWorkout({ date: '2026-11-25', status: 'skipped' }),
  ];

  it('counts this week up to today against the target and gives the streak', () => {
    expect(weekGoal(workouts, plans, TODAY)).toMatchObject({
      target: 2,
      done: 2, // the archived plan's training and the one after today do not count
      remaining: 0,
      reached: true,
      streak: 3,
      longest: 3,
      monday: '2026-11-23',
    });
  });

  it('shows an earlier day as it was', () => {
    expect(weekGoal(workouts, plans, '2026-11-23')).toMatchObject({ done: 1, reached: false, streak: 2 });
  });

  it('uses the own goal and all given workouts when asked', () => {
    expect(weekGoal(workouts, plans, TODAY, { goalPerWeek: 4, allWorkouts: true })).toMatchObject({ target: 4, done: 3, remaining: 1, streak: 0 });
  });

  it('counts an other training such as an imported run (E139)', () => {
    const run = { ...makeWorkout({ date: '2026-11-25' }), kind: 'activity', activity: { type: 'running', minutes: 30 } };
    const emptyActivity = { ...makeWorkout({ date: '2026-11-25', status: 'skipped' }), kind: 'activity' };
    expect(weekGoal([run, emptyActivity], [], TODAY)).toMatchObject({ done: 1, reached: true, streak: 1 });
  });

  it('gives the rings and the analysis the same numbers as the today page', () => {
    const goal = weekGoal(workouts, plans, TODAY);
    const rings = activityRings(workouts, plans, TODAY);
    expect(rings.trainings).toMatchObject({ value: goal.done, goal: goal.target });
    expect(rings.streak).toMatchObject({ value: goal.streak, longest: goal.longest });
    const analysis = dashboardData({ workouts, plans, filters: defaultFilters(), today: TODAY });
    expect(analysis.streak).toEqual({ weeklyTarget: goal.target, current: goal.streak, longest: goal.longest });
  });
});
