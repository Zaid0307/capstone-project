import { countsAsTraining } from '../workoutLog';

// "Other training" (E139): a diary entry of kind 'activity' without sets, e.g. a
// run imported from Apple Health. It counts for the weekly goal and the streak
// like a strength training, but has no sets, volume or muscle load.
export const isActivity = workout => workout?.kind === 'activity' && workout.status === 'done';

// Counts for "trainings this week" and the weekly streak (weekGoal, E134).
export const countsForWeek = workout => countsAsTraining(workout) || isActivity(workout);
