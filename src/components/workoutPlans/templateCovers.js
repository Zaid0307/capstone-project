import { exerciseById } from '../../data/exerciseLibrary';
import { PLAN_TEMPLATES } from '../../data/planTemplates';
import { exerciseMarking } from '../figure/exerciseMarking';
import { exerciseRegions, regionById } from '../figure/muscleRegions';

// Cover data of a plan template for the V9 plan cards (E133), without looks:
//   exerciseId – main exercise: most working sets over the week, ties by first use
//   marking    – what the cover figure marks for it (exerciseMarking, E131)
//   scope      – 'fullBody' or 'focused' (see focusOf)
//   focusRegions – the regions the whole plan trains most
//   view       – 'front' or 'back': where most focus regions are seen
//   minutes    – { min, max } per training day (about 40 s per set plus rest)
//   daysPerWeek, level, place ('gym' | 'home' | 'mixed'), goal (first goal), goals
//   levelKey, placeKey, goalKey – text keys for the labels
const MAX_FOCUS_GROUPS = 2;
const FULL_BODY_GROUPS = 4;
const FULL_BODY_SHARE = 0.25;
const SET_SECONDS = 40;

const trainingDays = template => template.days.filter(day => day.type !== 'rest' && day.entries.length > 0);

// Compound exercises first (a squat says more about a plan than a leg curl),
// then the most working sets, ties by first use.
function mainExercise(days) {
  const sets = new Map();
  for (const entry of days.flatMap(day => day.entries)) sets.set(entry.exerciseId, (sets.get(entry.exerciseId) ?? 0) + entry.sets);
  const score = ([exerciseId, count]) => count + (exerciseById(exerciseId)?.mechanics === 'compound' ? 1000 : 0);
  let best = null;
  for (const item of sets) if (!best || score(item) > score(best)) best = item;
  return best?.[0] ?? null;
}

// What the plan is about: only prime movers count (secondary muscles such as the
// arms in every press and row would blur the picture); per set an app group
// counts once. The legs nearly always have the most sets, so a plan that trains
// at least 4 groups with a quarter of the top group's sets is a whole-body plan:
// it marks the strongest region of each of these groups. Otherwise the plan has
// a focus: the groups with at least 60 % of the top group, up to 2, with their
// regions of at least half the group's top region.
function focusOf(days) {
  const regionLoad = new Map();
  const groupLoad = new Map();
  const add = (map, id, value) => map.set(id, (map.get(id) ?? 0) + value);
  for (const entry of days.flatMap(day => day.entries)) {
    const { primary } = exerciseRegions(exerciseById(entry.exerciseId));
    const groups = new Set();
    for (const id of primary) {
      add(regionLoad, id, entry.sets);
      const group = regionById(id)?.group;
      if (group) groups.add(group);
    }
    for (const group of groups) add(groupLoad, group, entry.sets);
  }
  const groups = [...groupLoad].sort((a, b) => b[1] - a[1]);
  const topGroup = groups[0]?.[1] ?? 0;
  const regionsOf = group => [...regionLoad].filter(([id]) => regionById(id)?.group === group).sort((a, b) => b[1] - a[1]);
  const trained = groups.filter(([, value]) => value >= topGroup * FULL_BODY_SHARE);
  if (trained.length >= FULL_BODY_GROUPS) {
    return { scope: 'fullBody', regions: trained.map(([group]) => regionsOf(group)[0][0]) };
  }
  const focusGroups = groups.filter(([, value]) => value >= topGroup * 0.6).slice(0, MAX_FOCUS_GROUPS);
  return {
    scope: 'focused',
    regions: focusGroups.flatMap(([group]) => {
      const regions = regionsOf(group);
      return regions.filter(([, value]) => value >= regions[0][1] / 2).map(([id]) => id);
    }),
  };
}

function viewOf(regions) {
  const count = view => regions.filter(id => regionById(id)?.views.includes(view)).length;
  return count('back') > count('front') ? 'back' : 'front';
}

const dayMinutes = day => {
  const seconds = day.entries.reduce(
    (total, entry) => total + (entry.sets + (entry.warmupSets?.length ?? 0)) * (SET_SECONDS + (entry.restSeconds ?? 90)),
    0
  );
  return Math.max(5, Math.ceil(seconds / 300) * 5);
};

export function templateCover(template) {
  const days = trainingDays(template);
  const exerciseId = mainExercise(days);
  const focus = focusOf(days);
  const minutes = days.map(dayMinutes);
  const goal = template.goals?.[0] ?? null;
  return {
    templateId: template.id,
    exerciseId,
    marking: exerciseMarking(exerciseById(exerciseId)),
    scope: focus.scope,
    focusRegions: focus.regions,
    view: viewOf(focus.regions),
    minutes: { min: Math.min(...minutes), max: Math.max(...minutes) },
    daysPerWeek: template.weeklyTrainingDays ?? days.length,
    level: template.level,
    levelKey: `planEditor.start.level.${template.level}`,
    place: template.setting,
    placeKey: `planCover.place.${template.setting}`,
    goal,
    goals: template.goals ?? [],
    goalKey: goal ? `planCover.goal.${goal}` : null,
  };
}

export const templateCovers = (templates = PLAN_TEMPLATES) => templates.map(templateCover);
