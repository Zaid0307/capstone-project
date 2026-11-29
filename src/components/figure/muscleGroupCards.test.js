import { groupRegions, muscleGroupCard, muscleGroupCards, templateUsage } from './muscleGroupCards';
import { MUSCLE_REGIONS, regionById } from './muscleRegions';
import { MUSCLE_GROUP_NAMES } from '../../data/muscleGroups';
import { exercisesByGroup } from '../../data/exerciseLibrary';

describe('muscle group cards (E128)', () => {
  it('has one card per app muscle group with view, crop and marked regions of that view', () => {
    const cards = muscleGroupCards();
    expect(cards.map(card => card.group)).toEqual(MUSCLE_GROUP_NAMES);
    for (const card of cards) {
      expect(['front', 'back']).toContain(card.view);
      expect(['torso', 'arms', 'legs']).toContain(card.crop);
      expect(card.regions.length, card.group).toBeGreaterThan(0);
      for (const id of [...card.regions, ...card.alternateRegions]) expect(regionById(id).group).toBe(card.group);
      for (const id of card.regions) expect(regionById(id).views).toContain(card.view);
    }
  });

  it('marks the right regions for chest, back and arms', () => {
    expect(muscleGroupCard('chest').regions).toEqual(['pectoralis_major_clavicular', 'pectoralis_major_sternocostal', 'serratus_anterior']);
    const back = muscleGroupCard('back');
    expect(back.view).toBe('back');
    expect(back.regions).toEqual(expect.arrayContaining(['latissimus_dorsi', 'trapezius_transverse', 'erector_spinae']));
    expect(back.regions).not.toContain('sternocleidomastoid');
    const arms = muscleGroupCard('arms');
    expect(arms.regions).toContain('biceps_brachii');
    expect(arms.alternateView).toBe('back');
    expect(arms.alternateRegions).toContain('triceps_brachii');
  });

  it('marks every drawn region of a group in one of its views', () => {
    for (const group of MUSCLE_GROUP_NAMES) {
      const card = muscleGroupCard(group);
      const marked = new Set([...card.regions, ...card.alternateRegions]);
      const regions = MUSCLE_REGIONS.filter(region => region.group === group && !['sternocleidomastoid', 'splenius'].includes(region.id));
      for (const region of regions) expect(marked.has(region.id), `${group}: ${region.id}`).toBe(true);
    }
  });

  it('lists the group exercises, most used in the templates first', () => {
    const usage = templateUsage();
    const legs = muscleGroupCard('legs');
    expect(legs.exercises).toHaveLength(exercisesByGroup('en').legs.length);
    expect(legs.exercises[0]).toBe('glute_bridge');
    const counts = legs.exercises.map(id => usage[id] ?? 0);
    expect(counts).toEqual([...counts].sort((a, b) => b - a));
    expect(muscleGroupCard('nope')).toBeNull();
    expect(groupRegions('abs', 'back')).toEqual([]);
  });
});
