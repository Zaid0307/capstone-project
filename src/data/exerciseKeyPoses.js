import { useEffect, useState } from 'react';
import { exerciseById } from './exerciseLibrary';
import { exerciseRegions } from '../components/figure/muscleRegions';

// Thumbnail data of the exercises (E125, picture language of V9): the key pose
// (exerciseKeyPoses.json, written by scripts/import_exercise_catalog.py from the
// movement phases of the catalog) and the regions of the muscle map the exercise
// works. Thumbnails and muscle group cards mark the primary regions (red) and the
// secondary ones without any manual list per exercise.
let loading = null;
let loaded = null;

export function loadExerciseKeyPoses() {
  loading ??= import('./exerciseKeyPoses.json').then(module => {
    loaded = module.default;
    return loaded;
  });
  return loading;
}

export function useExerciseKeyPoses() {
  const [poses, setPoses] = useState(loaded);
  useEffect(() => {
    if (poses) return undefined;
    let active = true;
    loadExerciseKeyPoses().then(result => {
      if (active) setPoses(result);
    });
    return () => {
      active = false;
    };
  }, [poses]);
  return poses;
}

// { id, priority, pose: { phase, joints, camera, bodyPosition } | null,
//   regions: { primary, secondary } } for an exercise, or null if unknown.
// `poses` comes from loadExerciseKeyPoses / useExerciseKeyPoses.
export function exerciseThumbnail(exerciseId, poses) {
  const exercise = exerciseById(exerciseId);
  if (!exercise) return null;
  const entry = poses?.[exercise.id] ?? null;
  return {
    id: exercise.id,
    priority: entry?.priority ?? exercise.mediaPriority ?? null,
    pose: entry ? { phase: entry.phase, joints: entry.joints, camera: entry.camera, bodyPosition: entry.bodyPosition } : null,
    regions: exerciseRegions(exercise),
  };
}
