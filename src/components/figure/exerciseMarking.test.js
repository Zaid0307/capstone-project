import { EXERCISES, exerciseById } from '../../data/exerciseLibrary';
import { translate } from '../../i18n/translations';
import { deepMuscleNames, exerciseMarking } from './exerciseMarking';

describe('exerciseMarking (E131)', () => {
  it('marks primary and secondary regions of a normal exercise', () => {
    const marking = exerciseMarking(exerciseById('barbell_curl'));
    expect(marking.kind).toBe('trains');
    expect(marking.primary).toEqual(expect.arrayContaining(['biceps_brachii', 'brachialis']));
    expect(marking.noteKey).toBeNull();
  });

  it('names deep prime movers instead of marking nothing', () => {
    for (const id of ['band_internal_rotation', 'cable_internal_rotation', 'pilates_single_leg_circle']) {
      const marking = exerciseMarking(exerciseById(id));
      expect(marking.kind).toBe('deep');
      expect(marking.noteKey).toBe('figure.marking.deep');
      expect(marking.deepMuscles.length).toBeGreaterThan(0);
    }
    expect(deepMuscleNames(exerciseMarking(exerciseById('band_internal_rotation')), 'de')).toEqual(['Unterschulterblattmuskel']);
  });

  it('shows stretched regions for stretches and secondary regions for drills', () => {
    expect(exerciseMarking(exerciseById('standing_calf_stretch'))).toMatchObject({ kind: 'stretch', primary: [], noteKey: 'figure.marking.stretch' });
    expect(exerciseMarking(exerciseById('standing_calf_stretch')).stretched).toEqual(expect.arrayContaining(['gastrocnemius', 'soleus']));
    expect(exerciseMarking(exerciseById('brisk_walk'))).toMatchObject({ kind: 'whole', primary: [] });
  });

  it('leaves no catalog exercise without something to show', () => {
    const empty = EXERCISES.filter(exercise => exerciseMarking(exercise).kind === 'none').map(exercise => exercise.id);
    expect(empty).toEqual([]);
  });

  it('has the note texts in both languages', () => {
    for (const key of ['deep', 'stretch', 'whole']) {
      for (const language of ['de', 'en']) expect(translate(language, `figure.marking.${key}`, { muscles: 'X' })).not.toBe(`figure.marking.${key}`);
    }
  });
});
