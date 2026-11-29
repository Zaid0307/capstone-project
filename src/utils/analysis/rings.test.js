import { activityRings, streakRing, weeklyGoalRing, weeklyVolumeRing } from './rings';
import { weekGoal } from './weekGoal';
import { loggedExercise, makeWorkout, set } from './testing';

// Today is Friday 27.11.2026; the week runs from Monday 23.11.
const TODAY = '2026-11-27';
const workout = (date, weight = 100, reps = 10) =>
  makeWorkout({ date, exercises: [loggedExercise({ exerciseId: 'barbell_squat', sets: [set({ weight, reps })] })] });

describe('weeklyGoalRing', () => {
  it('counts the trainings of this week against the goal', () => {
    const ring = weeklyGoalRing(weekGoal([workout('2026-11-23'), workout('2026-11-25'), workout('2026-11-20')], [], TODAY, { goalPerWeek: 3 }));
    expect(ring).toMatchObject({ value: 2, goal: 3, percent: 67 });
  });

  it('goes above 100 % when more than planned was done and ignores empty or missed days', () => {
    const missed = makeWorkout({ date: '2026-11-24', status: 'skipped' });
    const empty = makeWorkout({ date: '2026-11-26' });
    const ring = weeklyGoalRing(weekGoal([workout('2026-11-23'), workout('2026-11-25'), missed, empty], [], TODAY));
    expect(ring).toMatchObject({ value: 2, goal: 1, ratio: 2, percent: 200 });
  });
});

describe('weeklyVolumeRing', () => {
  it('compares this week with the average week of the four before', () => {
    // Earlier weeks: 1000, 1000, 0, 2000 kg → average 1000; this week 1500 kg.
    const workouts = [
      workout('2026-11-16'),
      workout('2026-11-09'),
      workout('2026-10-26', 200),
      workout('2026-11-24', 100, 15),
    ];
    expect(weeklyVolumeRing(workouts, TODAY)).toMatchObject({ value: 1500, goal: 1000, percent: 150, weeksCompared: 3 });
  });

  it('has no goal without earlier training', () => {
    expect(weeklyVolumeRing([workout('2026-11-24')], TODAY)).toMatchObject({ value: 1000, goal: 0, ratio: 0, weeksCompared: 0 });
  });
});

describe('streakRing', () => {
  it('measures the streak against the next milestone and knows the longest one', () => {
    const weeks = ['2026-11-04', '2026-11-11', '2026-11-18', '2026-11-25'].map(date => workout(date));
    expect(streakRing(weekGoal(weeks, [], TODAY))).toMatchObject({ value: 4, goal: 8, percent: 50, longest: 4 });
    expect(streakRing(weekGoal([], [], TODAY))).toMatchObject({ value: 0, goal: 2, percent: 0 });
  });
});

describe('activityRings', () => {
  it('gives all three rings', () => {
    expect(Object.keys(activityRings([workout('2026-11-24')], [], TODAY))).toEqual(['trainings', 'volume', 'streak']);
  });
});
