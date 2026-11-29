import { EXERCISES, exerciseGroups } from '../data/exerciseLibrary';
import { filterExercises } from './exerciseSearch';

// Filters of the exercise library and of the exercise selection in the plan
// editor (user feedback 27.11.: "filter by bodyweight, bands, yoga …").
// Three filters that combine: muscle group, equipment and kind of training.
// Within equipment and within kind several chips can be on (any of them).

export const ALL = 'all';

export const EQUIPMENT_FILTERS = [
  'bodyweight',
  'dumbbells',
  'barbell',
  'kettlebell',
  'bands',
  'cable',
  'machines',
  'suspension',
  'other',
];

// Kinds of training, straight from the catalog's category.
export const KIND_FILTERS = ['strength', 'yoga', 'pilates', 'mobility', 'stretch', 'cardio', 'plyometric', 'isometric', 'boxing'];

// Equipment that does not stop an exercise from being bodyweight: it only holds
// or supports the body.
const BODYWEIGHT_EQUIPMENT = new Set(['mat', 'chair', 'step', 'pullup_bar', 'dip_station']);

const EQUIPMENT_CLASS = {
  dumbbells: 'dumbbells',
  barbell: 'barbell',
  ez_bar: 'barbell',
  landmine: 'barbell',
  rack: 'barbell',
  smith_machine: 'barbell',
  kettlebell: 'kettlebell',
  resistance_band: 'bands',
  miniband: 'bands',
  assist_band: 'bands',
  anchor: 'bands',
  cable_machine: 'cable',
  suspension_trainer: 'suspension',
  gymnastic_rings: 'suspension',
  // Cardio machines count as machines; ropes, ladders and sleds are "other".
  treadmill: 'machines',
  elliptical: 'machines',
  stationary_bike: 'machines',
  rowing_machine: 'machines',
  ski_erg: 'machines',
  stair_climber: 'machines',
};

function classOfItem(item) {
  if (EQUIPMENT_CLASS[item]) return EQUIPMENT_CLASS[item];
  if (item.endsWith('_machine')) return 'machines';
  return null;
}

// Equipment chips an exercise belongs to, e.g. ['bodyweight'] for a push-up on a
// mat, ['dumbbells'] for a dumbbell press on a bench, ['other'] for the heavy bag.
export function equipmentClasses(exercise) {
  const equipment = exercise.equipment ?? [];
  if (equipment.every(item => BODYWEIGHT_EQUIPMENT.has(item))) return ['bodyweight'];
  const classes = new Set(equipment.map(classOfItem).filter(Boolean));
  if (classes.size === 0) classes.add('other');
  return EQUIPMENT_FILTERS.filter(name => classes.has(name));
}

export const NO_FILTERS = Object.freeze({ query: '', muscle: ALL, equipment: [], kinds: [] });

export const hasActiveFilters = filters =>
  Boolean(filters.query.trim()) || filters.muscle !== ALL || filters.equipment.length > 0 || filters.kinds.length > 0;

const matchesMuscle = (exercise, muscle) => {
  if (muscle === ALL) return true;
  const groups = exerciseGroups(exercise);
  return muscle === 'other' ? groups.length === 0 : groups.includes(muscle);
};
const matchesEquipment = (exercise, equipment) =>
  equipment.length === 0 || equipmentClasses(exercise).some(name => equipment.includes(name));
const matchesKinds = (exercise, kinds) => kinds.length === 0 || kinds.includes(exercise.category);

// The exercises that fit all filters, sorted by name; the search text matches
// names and aliases in both languages.
export function applyExerciseFilters(filters, language, exercises = EXERCISES) {
  return filterExercises({ query: filters.query }, language, exercises).filter(
    exercise =>
      matchesMuscle(exercise, filters.muscle) &&
      matchesEquipment(exercise, filters.equipment) &&
      matchesKinds(exercise, filters.kinds)
  );
}

// How many exercises each chip would show together with the other filters, so
// chips without hits can be dimmed and the counts stay honest.
export function filterCounts(filters, muscles, language, exercises = EXERCISES) {
  const found = filterExercises({ query: filters.query }, language, exercises);
  const count = test => found.filter(test).length;
  return {
    muscle: Object.fromEntries(
      [ALL, ...muscles].map(name => [
        name,
        count(
          exercise =>
            matchesMuscle(exercise, name) && matchesEquipment(exercise, filters.equipment) && matchesKinds(exercise, filters.kinds)
        ),
      ])
    ),
    equipment: Object.fromEntries(
      EQUIPMENT_FILTERS.map(name => [
        name,
        count(
          exercise =>
            matchesMuscle(exercise, filters.muscle) && matchesEquipment(exercise, [name]) && matchesKinds(exercise, filters.kinds)
        ),
      ])
    ),
    kinds: Object.fromEntries(
      KIND_FILTERS.map(name => [
        name,
        count(
          exercise =>
            matchesMuscle(exercise, filters.muscle) && matchesEquipment(exercise, filters.equipment) && matchesKinds(exercise, [name])
        ),
      ])
    ),
  };
}

// Switches one chip of a multi-choice filter on or off.
export function toggleFilterValue(filters, key, value) {
  const values = filters[key];
  return { ...filters, [key]: values.includes(value) ? values.filter(item => item !== value) : [...values, value] };
}
