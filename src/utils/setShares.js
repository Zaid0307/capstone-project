import { MUSCLES, resolveMuscleId } from '../data/muscles';

// The one counting rule for effective sets (E135), used by the plan editor, the
// plan model, the analysis and the muscle map:
//   - one set gives each trained muscle 1 if it is a primary muscle and ½ if it
//     is a secondary one; listed in both, it counts 1;
//   - a whole muscle or a muscle group takes the HIGHEST share per set, never the
//     sum: one bench press set is 1 set for the pectoralis major (not 2, for its
//     two parts) and ½ for the triceps (not 1½, for its three heads);
//   - the guideline for growth is 10–20 effective sets per muscle group and week.
// The info text for the app is the key EFFECTIVE_SETS_INFO_KEY with
// { min, max } from EFFECTIVE_SETS_TARGET.

export const PRIMARY_SHARE = 1;
export const SECONDARY_SHARE = 0.5;
export const EFFECTIVE_SETS_TARGET = Object.freeze({ min: 10, max: 20 });
export const EFFECTIVE_SETS_INFO_KEY = 'effectiveSets.info';

const raise = (target, key, value) => {
  if ((target[key] ?? 0) < value) target[key] = value;
};

const ancestorsOf = id => {
  const ancestors = [];
  for (let parent = MUSCLES[id]?.parent; parent; parent = MUSCLES[parent]?.parent) ancestors.push(parent);
  return ancestors;
};

const cache = new WeakMap();

// What one set of a library exercise gives: { leaves, muscles, groups }, each
// { id: share }. `leaves` are the muscle ids as listed (heads and parts),
// `muscles` adds every whole and intermediate muscle, `groups` the app groups.
// Computed once per exercise object.
export function exerciseShares(exercise) {
  if (!exercise?.muscles) return { leaves: {}, muscles: {}, groups: {} };
  const cached = cache.get(exercise);
  if (cached) return cached;
  const leaves = {};
  // Secondary first, so a muscle in both lists ends at 1.
  for (const id of (exercise.muscles.secondary ?? []).flatMap(resolveMuscleId)) raise(leaves, id, SECONDARY_SHARE);
  for (const id of (exercise.muscles.primary ?? []).flatMap(resolveMuscleId)) raise(leaves, id, PRIMARY_SHARE);
  const muscles = {};
  const groups = {};
  for (const [id, share] of Object.entries(leaves)) {
    for (const muscle of [id, ...ancestorsOf(id)]) raise(muscles, muscle, share);
    if (MUSCLES[id]) raise(groups, MUSCLES[id].group, share);
  }
  const result = { leaves, muscles, groups };
  cache.set(exercise, result);
  return result;
}

// Share of one set for several muscles taken together (e.g. one side of a
// balance pair): the highest share among them, never the sum.
export function shareFor(exercise, ids) {
  const { muscles } = exerciseShares(exercise);
  return Math.max(0, ...ids.map(id => muscles[id] ?? 0));
}
