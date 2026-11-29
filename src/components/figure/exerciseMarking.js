import { MUSCLES } from '../../data/muscles';
import { exerciseRegions } from './muscleRegions';

// What a figure (thumbnail, detail page, muscle group card) marks for one
// exercise (E131), as data without looks:
//   kind 'trains'  – primary regions (strong) and secondary regions (light)
//        'deep'    – the prime movers lie deep (e.g. subscapularis, iliopsoas) and
//                    have no drawn region: the UI shows the note "deep muscle"
//                    with the names in `deepMuscles`, plus the secondary regions
//        'stretch' – a stretch or foam rolling: `stretched` regions, no load
//        'whole'   – a drill without one prime mover (footwork, walking,
//                    shadow boxing): only secondary regions, light
//        'none'    – nothing to mark
//   noteKey: text key for the note under the figure, or null.
export function exerciseMarking(exercise) {
  const muscles = exercise?.muscles ?? {};
  const { primary, secondary } = exerciseRegions(exercise);
  const empty = { primary: [], secondary: [], stretched: [], deepMuscles: [], noteKey: null };

  if (primary.length > 0) return { ...empty, kind: 'trains', primary, secondary };

  const deepMuscles = (muscles.primary ?? []).filter(id => MUSCLES[id]?.view === 'deep');
  if (deepMuscles.length > 0) {
    return { ...empty, kind: 'deep', secondary, deepMuscles, noteKey: 'figure.marking.deep' };
  }

  const stretched = exerciseRegions({ muscles: { primary: muscles.stretched ?? [] } }).primary;
  if (stretched.length > 0) return { ...empty, kind: 'stretch', stretched, noteKey: 'figure.marking.stretch' };

  if (secondary.length > 0) return { ...empty, kind: 'whole', secondary, noteKey: 'figure.marking.whole' };

  return { ...empty, kind: 'none' };
}

// Names of the deep muscles for the note, in the app language.
export function deepMuscleNames(marking, language = 'en') {
  return marking.deepMuscles.map(id => MUSCLES[id]?.[language] ?? MUSCLES[id]?.en ?? id);
}
