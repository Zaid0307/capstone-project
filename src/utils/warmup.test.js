import { addWarmupRamp, createWorkoutFromPlan, finishWorkout, updateLoggedSet, workoutSummary } from './workoutLog';
import { firstHeavyExercise, warmupRamp, workingWeightOf } from './warmup';
import { addDay, addEntry, updateAllSets } from './planEditing';
import { createEmptyPlan, createEntry } from './workoutPlan';
import { newRecordsOf } from '../components/workout/workoutRecords';

// A plan day with the given exercises and working weights.
function training(entries, date = '2026-11-23') {
  let plan = createEmptyPlan();
  const added = addDay(plan, { name: 'A', weekdays: ['monday'] });
  plan = added.plan;
  for (const [exerciseId, weight] of entries) {
    const entry = createEntry({ exerciseId });
    plan = addEntry(plan, added.day.id, entry);
    if (weight !== null) plan = updateAllSets(plan, added.day.id, entry.id, { weight });
  }
  return createWorkoutFromPlan(plan, plan.days[0], date);
}

describe('warmupRamp (E110)', () => {
  it('builds 40 % Ã— 8, 60 % Ã— 5, 80 % Ã— 3 rounded to the barbell step', () => {
    expect(warmupRamp(100, 'barbell_bench_press')).toEqual([
      { weight: 40, reps: 8 },
      { weight: 60, reps: 5 },
      { weight: 80, reps: 3 },
    ]);
    expect(warmupRamp(85, 'barbell_bench_press')).toEqual([
      { weight: 35, reps: 8 },
      { weight: 50, reps: 5 },
      { weight: 67.5, reps: 3 },
    ]);
  });

  it('starts at the empty bar and drops steps that repeat or reach the working weight', () => {
    expect(warmupRamp(30, 'barbell_bench_press')).toEqual([
      { weight: 20, reps: 8 },
      { weight: 25, reps: 3 },
    ]);
    expect(warmupRamp(20, 'barbell_bench_press')).toEqual([]);
  });

  it('uses the steps of dumbbells and machines', () => {
    expect(warmupRamp(30, 'dumbbell_bench_press')).toEqual([
      { weight: 12, reps: 8 },
      { weight: 18, reps: 5 },
      { weight: 24, reps: 3 },
    ]);
    expect(warmupRamp(null, 'barbell_bench_press')).toEqual([]);
  });
});

describe('first heavy exercise', () => {
  it('is the first exercise with a working weight of at least 20 kg', () => {
    const workout = training([['plank', null], ['dumbbell_lateral_raise', 8], ['barbell_squat', 100], ['barbell_bench_press', 80]]);
    const heavy = firstHeavyExercise(workout);
    expect(heavy.exerciseId).toBe('barbell_squat');
    expect(workingWeightOf(heavy)).toBe(100);
    expect(firstHeavyExercise(training([['dumbbell_lateral_raise', 8]]))).toBeNull();
  });
});

describe('addWarmupRamp', () => {
  it('puts warm-up sets with targets before the working sets; they count in neither volume nor records', () => {
    const earlier = (() => {
      let workout = training([['barbell_bench_press', 100]], '2026-11-16');
      for (const set of workout.exercises[0].sets) workout = updateLoggedSet(workout, workout.exercises[0].id, set.id, { weight: 100, reps: 5 });
      return finishWorkout(workout);
    })();
    let workout = training([['barbell_bench_press', 100]]);
    const exercise = workout.exercises[0];
    workout = addWarmupRamp(workout, exercise.id, warmupRamp(100, 'barbell_bench_press'));
    const sets = workout.exercises[0].sets;
    expect(sets.map(set => set.type)).toEqual(['warmup', 'warmup', 'warmup', 'working', 'working', 'working']);
    expect(sets[0].planned).toMatchObject({ dose: { unit: 'repetitions', min: 8, max: 8 }, weight: 40 });
    expect(sets[0].weight).toBeNull();

    // Warm-ups done with many reps: no volume, no "reps at the same weight" record.
    for (const set of sets.filter(item => item.type === 'warmup')) {
      workout = updateLoggedSet(workout, exercise.id, set.id, { weight: 100, reps: 12 });
    }
    workout = finishWorkout(workout);
    expect(workoutSummary(workout).volume).toBe(0);
    expect(newRecordsOf(workout, [earlier, workout])).toEqual([]);
  });
});
