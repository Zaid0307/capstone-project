import { exerciseById } from '../../data/exerciseLibrary';
import { OWN_TEMPLATES, PLAN_TEMPLATES } from '../../data/planTemplates';
import { translate } from '../../i18n/translations';
import { regionById } from '../figure/muscleRegions';
import { templateCover, templateCovers } from './templateCovers';

const byId = id => templateCover(PLAN_TEMPLATES.find(template => template.id === id));

describe('template covers (E133)', () => {
  it('gives each of the 23 own templates complete cover data', () => {
    expect(OWN_TEMPLATES).toHaveLength(23);
    for (const cover of templateCovers(OWN_TEMPLATES)) {
      expect(exerciseById(cover.exerciseId), cover.templateId).toBeTruthy();
      expect(cover.marking.kind, cover.templateId).not.toBe('none');
      expect(cover.focusRegions.length, cover.templateId).toBeGreaterThan(0);
      cover.focusRegions.forEach(id => expect(regionById(id), id).toBeTruthy());
      expect(['front', 'back']).toContain(cover.view);
      expect(cover.minutes.min).toBeGreaterThanOrEqual(5);
      expect(cover.minutes.max).toBeGreaterThanOrEqual(cover.minutes.min);
      expect(cover.daysPerWeek).toBeGreaterThanOrEqual(1);
      expect(['gym', 'home', 'mixed']).toContain(cover.place);
      for (const key of [cover.levelKey, cover.placeKey, cover.goalKey]) {
        for (const language of ['de', 'en']) expect(translate(language, key), `${cover.templateId} ${key}`).not.toBe(key);
      }
    }
  });

  it('works for the inspired templates as well', () => {
    for (const cover of templateCovers()) expect(cover.exerciseId, cover.templateId).toBeTruthy();
  });

  it('picks the main exercise and focus that fit the plan', () => {
    const glutes = byId('women_strength_glutes_4');
    expect(glutes.exerciseId).toBe('hip_thrust');
    expect(glutes.focusRegions).toContain('gluteus_maximus');
    // The legs always have the most sets; a whole-body plan still shows the chest.
    const split = byId('hypertrophy_chest_back_split_4');
    expect(split).toMatchObject({ exerciseId: 'barbell_bench_press', scope: 'fullBody' });
    expect(split.focusRegions).toEqual(expect.arrayContaining(['pectoralis_major_sternocostal', 'latissimus_dorsi', 'gluteus_maximus']));
    expect(byId('women_pilates_beginner_3')).toMatchObject({ scope: 'focused', view: 'back' });
    const ppl = byId('hypertrophy_ppl_6');
    expect(ppl.daysPerWeek).toBe(6);
    expect(ppl.goalKey).toBe('planCover.goal.hypertrophy');
  });
});
