import {
  EQUIPMENT_FILTERS,
  KIND_FILTERS,
  NO_FILTERS,
  applyExerciseFilters,
  equipmentClasses,
  filterCounts,
  hasActiveFilters,
  toggleFilterValue,
} from './exerciseFilters';
import { EXERCISES, exerciseById } from '../data/exerciseLibrary';
import { MUSCLE_GROUP_NAMES } from '../data/muscleGroups';

const ids = filters => applyExerciseFilters({ ...NO_FILTERS, ...filters }, 'en').map(exercise => exercise.id);

describe('equipmentClasses', () => {
  it('sorts exercises into the equipment chips', () => {
    expect(equipmentClasses(exerciseById('push_up'))).toEqual(['bodyweight']);
    expect(equipmentClasses(exerciseById('pull_up'))).toEqual(['bodyweight']);
    expect(equipmentClasses(exerciseById('goblet_squat'))).toEqual(['dumbbells']);
    expect(equipmentClasses(exerciseById('barbell_bench_press'))).toEqual(['barbell']);
    expect(equipmentClasses(exerciseById('band_row'))).toEqual(['bands']);
    expect(equipmentClasses(exerciseById('leg_press'))).toEqual(['machines']);
    expect(equipmentClasses(exerciseById('heavy_bag_jab'))).toEqual(['other']);
  });

  it('gives every exercise at least one known chip', () => {
    for (const exercise of EXERCISES) {
      const classes = equipmentClasses(exercise);
      expect(classes.length, exercise.id).toBeGreaterThan(0);
      for (const name of classes) expect(EQUIPMENT_FILTERS).toContain(name);
    }
  });
});

describe('applyExerciseFilters', () => {
  it('filters by equipment, kind, muscle group and text together', () => {
    const bodyweightYoga = ids({ equipment: ['bodyweight'], kinds: ['yoga'] });
    expect(bodyweightYoga).toContain('downward_facing_dog');
    for (const id of bodyweightYoga) {
      expect(exerciseById(id).category).toBe('yoga');
      expect(equipmentClasses(exerciseById(id))).toEqual(['bodyweight']);
    }
    expect(ids({ equipment: ['bands'], muscle: 'back' })).toContain('band_row');
    expect(ids({ equipment: ['bands'], muscle: 'back' })).not.toContain('barbell_row');
    expect(ids({ query: 'squat', equipment: ['barbell'] })).toContain('barbell_squat');
    expect(ids({ query: 'squat', equipment: ['barbell'] })).not.toContain('goblet_squat');
  });

  it('shows exercises of any chosen chip within one filter', () => {
    const either = ids({ equipment: ['dumbbells', 'kettlebell'] });
    expect(either).toEqual(expect.arrayContaining(['goblet_squat', ...ids({ equipment: ['kettlebell'] })]));
    expect(ids({ kinds: ['yoga', 'pilates'] }).length).toBe(ids({ kinds: ['yoga'] }).length + ids({ kinds: ['pilates'] }).length);
  });
});

describe('filterCounts', () => {
  it('counts each chip together with the other filters', () => {
    const counts = filterCounts({ ...NO_FILTERS, kinds: ['strength'] }, MUSCLE_GROUP_NAMES, 'en');
    expect(counts.equipment.bodyweight).toBe(ids({ kinds: ['strength'], equipment: ['bodyweight'] }).length);
    expect(counts.kinds.yoga).toBe(ids({ kinds: ['yoga'] }).length);
    expect(counts.muscle.all).toBe(ids({ kinds: ['strength'] }).length);
    expect(Object.keys(counts.kinds)).toEqual(KIND_FILTERS);
  });
});

describe('filter state', () => {
  it('toggles chips and knows when filters are on', () => {
    expect(hasActiveFilters(NO_FILTERS)).toBe(false);
    const on = toggleFilterValue(NO_FILTERS, 'equipment', 'bands');
    expect(on.equipment).toEqual(['bands']);
    expect(hasActiveFilters(on)).toBe(true);
    expect(toggleFilterValue(on, 'equipment', 'bands').equipment).toEqual([]);
  });
});
