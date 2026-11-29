import { countsForWeek } from './activity';
import { asDateKey, mondayOf } from './dates';
import { longestWeekStreak, streakWorkouts, weekStreak, weeklyTargetOf } from './consistency';

// The one source for "trainings this week / goal" and the weekly streak (E134).
// Today, the workout summary, the analysis and the rings all read it, so they can
// never show different numbers.
//
// weekGoal(workouts, plans, today, { goalPerWeek, allWorkouts }) →
//   { target, done, remaining, reached, streak, longest, monday }
//   target  – weeklyTargetOf(plans, goalPerWeek): the most planned days of the
//             active strength plans, or the user's own goal, else 1
//   done    – trainings (at least one done set) and other trainings (kind
//             'activity', e.g. from Apple Health, E139) from Monday up to today
//   streak  – weeks in a row that reached the target (the running week counts once
//             it is reached, see weekStreak); longest – over the whole history
// Counted are free workouts and workouts of active plans (streakWorkouts); with
// allWorkouts the given workouts are taken as they are (analysis with a plan filter).
// Nothing after today counts, so a summary of an earlier training shows that day.
export function weekGoal(workouts, plans = [], today, { goalPerWeek = null, allWorkouts = false } = {}) {
  const todayKey = asDateKey(today);
  const monday = mondayOf(todayKey);
  const target = weeklyTargetOf(plans, goalPerWeek);
  const counted = (allWorkouts ? workouts : streakWorkouts(workouts, plans)).filter(
    workout => countsForWeek(workout) && workout.date <= todayKey
  );
  const done = counted.filter(workout => workout.date >= monday).length;
  return {
    target,
    done,
    remaining: Math.max(0, target - done),
    reached: done >= target,
    streak: weekStreak(counted, target, todayKey),
    longest: longestWeekStreak(counted, target, todayKey),
    monday,
  };
}
