import { countsAsTraining } from '../workoutLog';
import { addDays, asDateKey, mondayOf } from './dates';
import { weekGoal } from './weekGoal';
import { toSetRows } from './setRows';
import { volume } from './strength';

// Key numbers for Apple-like activity rings (E127). Each ring is
// { value, goal, ratio, percent, ... }: ratio = value ÷ goal, not capped, so a
// ring can show a second lap above 100 %; percent is rounded for text.
// Trainings and streak come from weekGoal (E134); the volume ring takes the
// training log (workouts) and today as 'YYYY-MM-DD'.

const ring = (value, goal, extra = {}) => {
  const ratio = goal > 0 ? value / goal : 0;
  return { value, goal, ratio, percent: Math.round(ratio * 100), ...extra };
};

// Trainings this week against the weekly goal: from weekGoal (E134), the same
// numbers as the today page and the summary.
export const weeklyGoalRing = goal => ring(goal.done, goal.target);

// Volume (kg × reps, working sets) of this week against the average week of the
// four weeks before. Without earlier training there is no goal yet (goal 0).
export const VOLUME_WEEKS = 4;
export function weeklyVolumeRing(workouts, today) {
  const monday = mondayOf(asDateKey(today));
  const done = workouts.filter(countsAsTraining);
  const weekVolume = start => {
    const end = addDays(start, 6);
    return volume(toSetRows(done.filter(workout => workout.date >= start && workout.date <= end)));
  };
  const current = weekVolume(monday);
  const earlier = Array.from({ length: VOLUME_WEEKS }, (_, index) => weekVolume(addDays(monday, -7 * (index + 1))));
  const trainedWeeks = earlier.filter(value => value > 0).length;
  const average = trainedWeeks ? earlier.reduce((sum, value) => sum + value, 0) / VOLUME_WEEKS : 0;
  return ring(current, average, { weeksCompared: trainedWeeks });
}

// Streak of weeks that reached the goal, against the next milestone (2, 4, 8,
// 12, 26, 52 weeks), with the longest streak for comparison.
export const STREAK_MILESTONES = [2, 4, 8, 12, 26, 52];
export function streakRing(goal) {
  const next = STREAK_MILESTONES.find(milestone => milestone > goal.streak) ?? goal.streak + 1;
  return ring(goal.streak, next, { longest: goal.longest });
}

// All three rings at once, e.g. for the analysis or the today page; options as
// for weekGoal ({ goalPerWeek, allWorkouts }).
export function activityRings(workouts, plans, today, options) {
  const goal = weekGoal(workouts, plans, today, options);
  return {
    trainings: weeklyGoalRing(goal),
    volume: weeklyVolumeRing(workouts, today),
    streak: streakRing(goal),
  };
}
