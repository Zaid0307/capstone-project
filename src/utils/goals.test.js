import { loggedExercise, makeWorkout, set } from './analysis/testing';
import { createGoal, evaluateGoal, goalProblems, newlyReached } from './goals';

const TODAY = '2026-11-27'; // Friday; the week runs from Monday 23.11.
const squat = (date, weight, reps) =>
  makeWorkout({ date, exercises: [loggedExercise({ exerciseId: 'barbell_squat', sets: [set({ weight, reps })] })] });
const body = (date, weight) => ({ id: `body-${date}`, date, values: { weight } });

describe('goals (E136)', () => {
  it('checks new goals', () => {
    expect(goalProblems(createGoal('lift', { exerciseId: 'barbell_squat', weight: 100, reps: 5 }, TODAY))).toEqual([]);
    expect(goalProblems(createGoal('lift', { exerciseId: '', weight: -1, reps: 2.5 }, TODAY))).toEqual(['exercise', 'weight', 'reps']);
    expect(goalProblems(createGoal('frequency', { perWeek: 3, weeks: 8, deadline: '2026-11-01' }, TODAY))).toEqual(['deadline']);
  });

  describe('lift: Squat 100 kg × 5', () => {
    const goal = createGoal('lift', { exerciseId: 'barbell_squat', weight: 100, reps: 5 }, '2026-10-01');

    it('measures the best set at the goal repetitions and forecasts from the trend', () => {
      const workouts = [squat('2026-10-05', 80, 5), squat('2026-10-19', 85, 5), squat('2026-11-02', 90, 5), squat('2026-11-16', 92.5, 5)];
      const result = evaluateGoal(goal, { workouts, today: TODAY });
      expect(result).toMatchObject({ current: 92.5, target: 100, percent: 93, reached: false, status: 'onTrack' });
      expect(result.forecast > TODAY).toBe(true);
    });

    it('is reached by one set with that weight and those repetitions, and says so once', () => {
      const workouts = [squat('2026-11-20', 100, 6)];
      expect(evaluateGoal(goal, { workouts, today: TODAY })).toMatchObject({ reached: true, percent: 100, status: 'reached' });
      expect(newlyReached([goal], { workouts, today: TODAY })).toEqual([goal]);
      expect(newlyReached([{ ...goal, reachedAt: TODAY }], { workouts, today: TODAY })).toEqual([]);
    });

    it('has no data without that exercise and is late when the forecast misses the deadline', () => {
      expect(evaluateGoal(goal, { workouts: [], today: TODAY })).toMatchObject({ status: 'noData', percent: 0 });
      const slow = [squat('2026-10-05', 80, 5), squat('2026-11-16', 81, 5)];
      expect(evaluateGoal({ ...goal, deadline: '2026-12-01' }, { workouts: slow, today: TODAY }).status).toBe('late');
    });
  });

  describe('frequency: 2 trainings a week for 4 weeks', () => {
    const goal = createGoal('frequency', { perWeek: 2, weeks: 4 }, '2026-11-09');
    const workouts = ['2026-11-02', '2026-11-04', '2026-11-10', '2026-11-12', '2026-11-16', '2026-11-18', '2026-11-24']
      .map(date => squat(date, 60, 8));

    it('counts weeks in a row since the start with the weekly logic of E134', () => {
      // Weeks of 9.11. and 16.11. reached; this week has 1 of 2. Weeks before the start do not count.
      expect(evaluateGoal(goal, { workouts, today: TODAY })).toMatchObject({ current: 2, target: 4, percent: 50, forecast: '2026-12-06', status: 'onTrack' });
    });

    it('is reached after enough weeks', () => {
      const more = [...workouts, squat('2026-11-26', 60, 8), squat('2026-11-30', 60, 8), squat('2026-12-02', 60, 8)];
      expect(evaluateGoal(goal, { workouts: more, today: '2026-12-03' })).toMatchObject({ reached: true, status: 'reached' });
    });
  });

  describe('body weight: 80 kg', () => {
    const goal = createGoal('bodyweight', { weight: 80, startWeight: 85 }, '2026-10-30');
    const entries = Array.from({ length: 15 }, (_, index) => body(`2026-11-${String(index * 2 + 1).padStart(2, '0')}`, 84 - index * 0.2));

    it('measures the way from the start weight with the 7-day average and forecasts the date', () => {
      const result = evaluateGoal(goal, { bodyEntries: entries, today: '2026-11-29' });
      expect(result.current).toBe(81.5); // average of 23.–29.11.
      expect(result.percent).toBe(70);
      expect(result.status).toBe('onTrack');
      expect(result.forecast > '2026-11-29').toBe(true);
    });

    it('works for gaining as well and has no data without weight entries', () => {
      const gain = createGoal('bodyweight', { weight: 70, startWeight: 65 }, '2026-11-01');
      expect(evaluateGoal(gain, { bodyEntries: [body('2026-11-20', 70.2)], today: TODAY })).toMatchObject({ reached: true });
      expect(evaluateGoal(goal, { bodyEntries: [], today: TODAY }).status).toBe('noData');
    });
  });
});
