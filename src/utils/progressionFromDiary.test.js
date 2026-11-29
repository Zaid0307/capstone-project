import { lastTrainingOf, progressionFromDiary } from './progressionFromDiary';

const working = { type: 'working', dose: { unit: 'repetitions', min: 8, max: 12 }, weight: 60, rirTarget: 2 };
const entry = { id: 'e', exerciseId: 'barbell_squat', exercise: '', sets: [working, working] };
const set = reps => ({ type: 'working', weight: 60, reps, seconds: null });
const squat = (reps, extra = {}) => ({ exerciseId: 'barbell_squat', exercise: '', skipped: false, plannedWorkingSets: 2, sets: reps.map(set), ...extra });
const other = (reps, planned = 3) => ({ exerciseId: 'barbell_row', exercise: '', skipped: false, plannedWorkingSets: planned, sets: reps.map(set) });
const workout = (id, date, exercises, extra = {}) => ({
  id, date, status: 'done', exercises, startedAt: null, finishedAt: `${date}T10:00:00Z`, updatedAt: `${date}T10:00:00Z`, ...extra,
});

describe('progressionFromDiary (E132)', () => {
  it('starts with the plan when the exercise was never trained', () => {
    expect(progressionFromDiary(entry, [workout('w1', '2026-11-01', [other([10, 10, 10])])]).action).toBe('start');
  });

  it('uses the latest finished workout and its feeling', () => {
    const workouts = [
      workout('w1', '2026-11-01', [squat([9, 9])]),
      workout('w2', '2026-11-05', [squat([12, 12]), other([10, 10, 10])], { feeling: 4 }),
    ];
    expect(progressionFromDiary(entry, workouts)).toMatchObject({ action: 'addWeight', weight: 62.5 });
    workouts[1].feeling = 1;
    expect(progressionFromDiary(entry, workouts)).toMatchObject({ action: 'hold', reasonKey: 'progression.reason.feeling' });
  });

  it('holds when the workout ended early', () => {
    const workouts = [workout('w1', '2026-11-05', [squat([12, 12]), other([], 3), other([], 3)])];
    expect(lastTrainingOf(workouts, entry).aborted).toBe(true);
    expect(progressionFromDiary(entry, workouts).reasonKey).toBe('progression.reason.aborted');
  });

  it('holds the earlier values when the exercise was skipped last time', () => {
    const workouts = [
      workout('w1', '2026-11-01', [squat([12, 12])]),
      workout('w2', '2026-11-05', [squat([], { skipped: true }), other([10, 10, 10])]),
    ];
    expect(progressionFromDiary(entry, workouts)).toMatchObject({ action: 'hold', weight: 60, reps: [12, 12] });
  });

  it('ignores running workouts and the one being trained', () => {
    const workouts = [
      workout('w1', '2026-11-01', [squat([10, 10])]),
      workout('run', '2026-11-05', [squat([12, 12])], { startedAt: '2026-11-05T09:00:00Z', finishedAt: null }),
      workout('now', '2026-11-06', [squat([12, 12])]),
    ];
    expect(progressionFromDiary(entry, workouts, { excludeWorkoutId: 'now' })).toMatchObject({ action: 'addReps', reps: [11, 11] });
  });
});
