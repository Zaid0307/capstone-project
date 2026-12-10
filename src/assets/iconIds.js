import { equipmentClasses } from '../utils/exerciseFilters';

// Ids of the graphics team's icon set (G20): one place that maps the app's
// catalog values to `group/name` ids of `useTestAssets().icons`.

// Exercise categories (and kind filters) -> type/*.
const TYPE_IDS = {
  strength: 'type/strength',
  yoga: 'type/yoga',
  pilates: 'type/pilates',
  mobility: 'type/mobility',
  stretch: 'type/stretch',
  cardio: 'type/cardio',
  plyometric: 'type/plyometrics',
  isometric: 'type/isometric',
  boxing: 'type/boxing',
};

// Muscle groups (the six of the app plus glutes) -> muscle/*.
const MUSCLE_IDS = ['chest', 'back', 'shoulders', 'arms', 'abs', 'legs', 'glutes'];

export const typeIconId = category => TYPE_IDS[category] ?? null;

export const muscleIconId = group => (MUSCLE_IDS.includes(group) ? `muscle/${group}` : null);

// Optional extras of the animated illustrations (E176): the red target region of a
// muscle illustration (same size, transparent elsewhere) and the motion loop of a
// training type (WebM with alpha / animated WebP; the still `type/<kind>` is the poster).
export const muscleTargetId = group => (muscleIconId(group) ? `muscle/${group}-target` : null);
// Back view (E177): `muscle/<group>-back` plus its own target layer. Optional like the rest.
export const muscleBackId = group => (muscleIconId(group) ? `muscle/${group}-back` : null);
export const muscleBackTargetId = group => (muscleIconId(group) ? `muscle/${group}-back-target` : null);
export const typeLoopId = category => (typeIconId(category) ? `${typeIconId(category)}-loop` : null);

// Equipment key of src/data/equipment.js (or a filter class such as 'bands').
export const equipmentIconId = key => `equipment/${equipmentClasses({ equipment: [key] })[0] ?? 'other'}`;

// Slot of ExerciseFilterBar: 'muscle' | 'equipment' | 'type'.
export function iconIdOf(slot, value) {
  if (slot === 'muscle') return muscleIconId(value);
  if (slot === 'equipment') return equipmentIconId(value);
  if (slot === 'type') return typeIconId(value);
  return null;
}

export const ACTION_ICON_IDS = ['start', 'check', 'timer', 'plus', 'minus', 'filter', 'info', 'history'].map(name => `action/${name}`);
