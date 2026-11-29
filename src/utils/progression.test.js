import { suggestProgression, weightStepFor } from './progression';
import { translate } from '../i18n/translations';

const working = (min, max, weight = null) => ({ type: 'working', dose: { unit: 'repetitions', min, max }, weight, rirTarget: 2 });
const entry = (exerciseId, sets) => ({ id: 'e', exerciseId, exercise: '', sets });
const log = (...sets) => ({ skipped: false, sets: sets.map(([weight, reps]) => ({ type: 'working', weight, reps, seconds: null })) });

describe('weightStepFor', () => {
  it('uses a sensible step per equipment', () => {
    expect(weightStepFor('barbell_squat', 80)).toBe(2.5);
    expect(weightStepFor('goblet_squat', 8)).toBe(1);
    expect(weightStepFor('goblet_squat', 16)).toBe(2);
    expect(weightStepFor('leg_press', 100)).toBe(5);
    expect(weightStepFor('cable_lat_pulldown', 15)).toBe(2.5);
  });
});

describe('suggestProgression (E129)', () => {
  const squat = entry('barbell_squat', [working(8, 12, 60), working(8, 12, 60), working(8, 12, 60)]);

  it('starts with the plan values the first time', () => {
    expect(suggestProgression({ entry: squat })).toMatchObject({ action: 'start', weight: 60, reps: [8, 8, 8] });
  });

  it('adds weight and goes back to the bottom of the range when every set reached the top', () => {
    const result = suggestProgression({ entry: squat, last: log([60, 12], [60, 12], [60, 12]) });
    expect(result).toMatchObject({ action: 'addWeight', weight: 62.5, step: 2.5, reps: [8, 8, 8] });
    expect(translate('de', result.reasonKey, result.reasonValues)).toMatch(/2,5|2\.5/);
  });

  it('adds one repetition in the sets below the top', () => {
    expect(suggestProgression({ entry: squat, last: log([60, 12], [60, 10], [60, 9]) })).toMatchObject({
      action: 'addReps',
      weight: 60,
      reps: [12, 11, 10],
    });
  });

  it('holds after an aborted training, a bad feeling or missing sets', () => {
    const last = log([60, 12], [60, 12], [60, 12]);
    expect(suggestProgression({ entry: squat, last, aborted: true })).toMatchObject({ action: 'hold', weight: 60, reasonKey: 'progression.reason.aborted' });
    expect(suggestProgression({ entry: squat, last, feeling: 2 })).toMatchObject({ action: 'hold', reasonKey: 'progression.reason.feeling' });
    expect(suggestProgression({ entry: squat, last: log([60, 12], [60, 12]) })).toMatchObject({
      action: 'hold',
      reps: [12, 12, 8],
      reasonValues: { done: 2, planned: 3 },
    });
  });

  it('suggests a harder variant for bodyweight exercises at the top', () => {
    const pushUp = entry('push_up', [working(8, 15), working(8, 15)]);
    const result = suggestProgression({ entry: pushUp, last: log([null, 15], [null, 15]) });
    expect(result.action).toBe('harder');
    expect(result.weight).toBeNull();
  });

  it('adds time to timed exercises when the hold was reached', () => {
    const plank = entry('plank', [{ type: 'working', dose: { unit: 'seconds', value: 30 }, weight: null, rirTarget: null }]);
    const held = { skipped: false, sets: [{ type: 'working', weight: null, reps: null, seconds: 32 }] };
    expect(suggestProgression({ entry: plank, last: held })).toMatchObject({ action: 'addTime', seconds: [35] });
    const short = { skipped: false, sets: [{ type: 'working', weight: null, reps: null, seconds: 20 }] };
    expect(suggestProgression({ entry: plank, last: short }).action).toBe('hold');
  });

  it('has a text for every reason in both languages', () => {
    for (const key of ['start', 'aborted', 'feeling', 'incomplete', 'timeNotReached', 'addTime', 'addReps', 'harderVariant', 'moreReps', 'addWeight']) {
      for (const language of ['de', 'en']) expect(translate(language, `progression.reason.${key}`)).not.toBe(`progression.reason.${key}`);
    }
  });
});
