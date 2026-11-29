import { exerciseById } from '../data/exerciseLibrary';
import { translate } from '../i18n/translations';
import { muscleContributions } from './analysis/muscleLoad';
import { plannedGroupSets } from './analysis/series';
import { weeklySetsFor } from './planAnalysis';
import { EFFECTIVE_SETS_INFO_KEY, EFFECTIVE_SETS_TARGET, exerciseShares, shareFor } from './setShares';
import { weeklySetsByMuscle } from './workoutPlan';

const bench = exerciseById('barbell_bench_press');
const working = { type: 'working', dose: { unit: 'repetitions', min: 8, max: 12 }, weight: null, rirTarget: 2 };
const plan = {
  id: 'p',
  schemaVersion: 4,
  nameOfWorkout: 'Push',
  schedule: { type: 'weekdays' },
  days: [{ id: 'd', name: 'A', weekdays: ['monday'], entries: [{ id: 'e', exerciseId: 'barbell_bench_press', exercise: '', muscle: 'chest', sets: [working, working, working] }] }],
};

describe('effective sets: one rule (E135)', () => {
  it('counts primary 1, secondary ½ and each group once per set', () => {
    const { groups, muscles } = exerciseShares(bench);
    expect(groups.chest).toBe(1);
    expect(groups.arms).toBe(0.5); // triceps with three heads: still ½, not 1½
    expect(muscles.pectoralis_major).toBe(1); // two parts: 1, not 2
    expect(muscles.triceps_brachii).toBe(0.5);
    expect(shareFor(bench, ['triceps_brachii', 'pectoralis_major'])).toBe(1);
  });

  it('gives the plan editor, the plan model and the analysis the same numbers', () => {
    const fromPlan = Object.fromEntries(weeklySetsByMuscle(plan).map(({ muscle, sets }) => [muscle, sets]));
    expect(fromPlan).toMatchObject({ chest: 3, arms: 1.5 });
    expect(plannedGroupSets([plan])).toMatchObject({ chest: 3, arms: 1.5 });
    const analysis = muscleContributions('barbell_bench_press');
    expect(analysis.groups).toEqual(exerciseShares(bench).groups);
    expect(weeklySetsFor(plan, ['pectoralis_major'])).toBe(3);
    expect(weeklySetsFor(plan, ['triceps_brachii'])).toBe(1.5);
  });

  it('explains the rule in both languages', () => {
    expect(EFFECTIVE_SETS_TARGET).toEqual({ min: 10, max: 20 });
    expect(translate('de', EFFECTIVE_SETS_INFO_KEY, EFFECTIVE_SETS_TARGET)).toBe('Primär 1, Sekundär ½, je Gruppe einmal pro Satz · Ziel 10–20');
    expect(translate('en', EFFECTIVE_SETS_INFO_KEY, EFFECTIVE_SETS_TARGET)).toContain('10–20');
  });
});
