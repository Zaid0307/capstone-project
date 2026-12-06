import { exerciseLibrary } from '../../data/exerciseLibraryLoader';

// The name of a goal ("Squat 100 kg × 5"). Kept apart from GoalsCard so the
// Today page can name goals without pulling the exercise catalog into the app
// start: while the catalog is still loading, a lift goal shows its stored id
// once and the caller renders again when useExerciseLibrary() resolves.
export const goalExerciseName = (id, language) => {
  const exercise = exerciseLibrary()?.exerciseById(id);
  return exercise?.name?.[language] ?? exercise?.name?.en ?? id;
};

export function goalName(goal, t, language) {
  const format = value => Number(value).toLocaleString(language);
  if (goal.type === 'lift') {
    return t('goals.name.lift', { exercise: goalExerciseName(goal.exerciseId, language), weight: format(goal.weight), reps: goal.reps });
  }
  if (goal.type === 'frequency') return t('goals.name.frequency', { perWeek: goal.perWeek, weeks: goal.weeks });
  return t('goals.name.bodyweight', { weight: format(goal.weight) });
}
