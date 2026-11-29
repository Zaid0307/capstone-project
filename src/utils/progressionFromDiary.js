import { isSetDone } from './workoutLog';
import { suggestProgression } from './progression';

// Bridge from the diary to suggestProgression (E132): the training page passes the
// plan entry and all workouts and gets the suggestion for the next training.
//
//   last    – this exercise in the latest finished workout that had it
//   feeling – "How was it?" of that workout (missing = null)
//   aborted – the exercise was skipped there, or the workout ended early: less
//             than half of its planned working sets were done
// Running workouts and the workout being trained (excludeWorkoutId) are ignored.

const EARLY_END_SHARE = 0.5;

const sameExercise = (item, entry) =>
  entry.exerciseId ? item.exerciseId === entry.exerciseId : !item.exerciseId && item.exercise === entry.exercise;

function endedEarly(workout) {
  const planned = workout.exercises.reduce((total, item) => total + (item.plannedWorkingSets ?? 0), 0);
  if (planned === 0) return false;
  const done = workout.exercises.reduce(
    (total, item) => total + (item.skipped ? 0 : item.sets.filter(set => set.type !== 'warmup' && isSetDone(set)).length),
    0
  );
  return done < planned * EARLY_END_SHARE;
}

export function lastTrainingOf(workouts, entry, { excludeWorkoutId = null } = {}) {
  const finished = workouts
    .filter(workout => workout.status === 'done' && workout.id !== excludeWorkoutId && !(workout.startedAt && !workout.finishedAt))
    .sort((a, b) => b.date.localeCompare(a.date) || (b.updatedAt ?? '').localeCompare(a.updatedAt ?? ''));
  for (const workout of finished) {
    const item = workout.exercises.find(exercise => sameExercise(exercise, entry));
    if (!item) continue;
    const skipped = Boolean(item.skipped) || !item.sets.some(isSetDone);
    return {
      last: skipped ? null : item,
      feeling: workout.feeling ?? null,
      aborted: skipped || endedEarly(workout),
      workoutId: workout.id,
    };
  }
  return null;
}

export function progressionFromDiary(entry, workouts, options) {
  const training = lastTrainingOf(workouts, entry, options);
  if (!training) return suggestProgression({ entry });
  if (!training.last) {
    // Skipped last time: look further back for values, but hold them.
    const earlier = lastTrainingOf(
      workouts.filter(workout => workout.id !== training.workoutId),
      entry,
      options
    );
    return suggestProgression({ entry, last: earlier?.last ?? null, aborted: true });
  }
  return suggestProgression({ entry, last: training.last, feeling: training.feeling, aborted: training.aborted });
}
