import { exercisesByGroup } from '../../data/exerciseLibrary';
import { MUSCLE_GROUP_NAMES } from '../../data/muscleGroups';
import { PLAN_TEMPLATES } from '../../data/planTemplates';
import { MUSCLE_REGIONS } from './muscleRegions';

// Data of the muscle group cards (E128, picture language of V9): for each muscle
// group of the app the view and crop of the figure, the regions marked red and
// the group's exercises, most used in the templates first. The graphics team
// renders the cards from this; the app reads the exercise order from it.

// View and crop per group. Arms show the front (biceps, forearm flexors) with
// the back as second view (triceps); every other group has one view.
const LAYOUT = {
  chest: { view: 'front', crop: 'torso' },
  back: { view: 'back', crop: 'torso' },
  abs: { view: 'front', crop: 'torso' },
  shoulders: { view: 'front', crop: 'torso', alternateView: 'back' },
  arms: { view: 'front', crop: 'arms', alternateView: 'back' },
  legs: { view: 'front', crop: 'legs', alternateView: 'back' },
};

// Neck muscles belong to the back group in the muscle data, but a back card
// shows the upper back; the neck is not marked on group cards.
const NOT_ON_CARDS = new Set(['sternocleidomastoid', 'splenius']);

// Regions of a group drawn in a view.
export function groupRegions(group, view) {
  return MUSCLE_REGIONS.filter(
    region => region.group === group && region.views.includes(view) && !NOT_ON_CARDS.has(region.id)
  ).map(region => region.id);
}

// How often each exercise appears in the plan templates (all days and weeks).
export function templateUsage(templates = PLAN_TEMPLATES) {
  const counts = {};
  for (const template of templates) {
    for (const day of template.days ?? []) {
      for (const entry of day.entries ?? []) counts[entry.exerciseId] = (counts[entry.exerciseId] ?? 0) + 1;
    }
  }
  return counts;
}

// One card: { group, view, alternateView, crop, regions, alternateRegions, exercises: [ids] }.
export function muscleGroupCard(group, { language = 'en', usage = templateUsage() } = {}) {
  const layout = LAYOUT[group];
  if (!layout) return null;
  const exercises = (exercisesByGroup(language)[group] ?? [])
    .map(exercise => exercise.id)
    // Most used in the templates first; the rest keeps the order by name.
    .map((id, index) => ({ id, index, count: usage[id] ?? 0 }))
    .sort((a, b) => b.count - a.count || a.index - b.index)
    .map(item => item.id);
  return {
    group,
    view: layout.view,
    alternateView: layout.alternateView ?? null,
    crop: layout.crop,
    regions: groupRegions(group, layout.view),
    alternateRegions: layout.alternateView ? groupRegions(group, layout.alternateView) : [],
    exercises,
  };
}

export const muscleGroupCards = options => MUSCLE_GROUP_NAMES.map(group => muscleGroupCard(group, options));
