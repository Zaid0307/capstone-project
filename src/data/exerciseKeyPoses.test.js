import poses from './exerciseKeyPoses.json';
import { exerciseThumbnail, loadExerciseKeyPoses } from './exerciseKeyPoses';
import { EXERCISES } from './exerciseLibrary';
import { MUSCLE_REGIONS } from '../components/figure/muscleRegions';

// The 20 exercises used most in the app's templates (D78), with the regions the
// thumbnails must mark. Checked against the catalog's muscle roles and the
// Terminologia Anatomica (27.11.2026): primary = prime movers, secondary =
// synergists; stabilizers and deep muscles (e.g. iliopsoas, subscapularis) are
// not marked.
const TOP_20 = {
  glute_bridge: [['gluteus_maximus'], ['biceps_femoris', 'semitendinosus_semimembranosus']],
  calf_raise: [['gastrocnemius', 'soleus'], ['fibularis']],
  dumbbell_shoulder_press: [
    ['deltoid_anterior', 'deltoid_lateral'],
    ['trapezius_descending', 'trapezius_ascending', 'pectoralis_major_clavicular', 'serratus_anterior', 'triceps_brachii'],
  ],
  plank: [['rectus_abdominis'], ['obliques']],
  dumbbell_bench_press: [['pectoralis_major_sternocostal'], ['deltoid_anterior', 'pectoralis_major_clavicular', 'triceps_brachii']],
  reverse_lunge: [['gluteus_maximus', 'vastus_lateralis', 'vastus_medialis'], ['rectus_femoris', 'adductors']],
  dumbbell_lateral_raise: [['deltoid_lateral'], ['trapezius_descending', 'deltoid_anterior', 'serratus_anterior']],
  cable_lat_pulldown: [['latissimus_dorsi'], ['trapezius_ascending', 'teres_major', 'biceps_brachii', 'brachialis', 'brachioradialis']],
  barbell_bench_press: [['pectoralis_major_sternocostal'], ['deltoid_anterior', 'pectoralis_major_clavicular', 'triceps_brachii']],
  triceps_pushdown: [['triceps_brachii'], []],
  barbell_curl: [['biceps_brachii', 'brachialis'], ['brachioradialis']],
  dead_bug: [['rectus_abdominis'], ['obliques']],
  dumbbell_rdl: [['gluteus_maximus', 'biceps_femoris', 'semitendinosus_semimembranosus'], ['erector_spinae', 'adductors']],
  incline_dumbbell_press: [['pectoralis_major_clavicular'], ['deltoid_anterior', 'pectoralis_major_sternocostal', 'triceps_brachii']],
  lying_leg_curl: [['biceps_femoris', 'semitendinosus_semimembranosus'], ['sartorius', 'adductors', 'gastrocnemius']],
  barbell_squat: [['gluteus_maximus', 'vastus_lateralis', 'vastus_medialis'], ['rectus_femoris', 'adductors']],
  cat_cow: [['erector_spinae'], ['rectus_abdominis', 'obliques']],
  barbell_row: [
    ['trapezius_transverse', 'latissimus_dorsi'],
    ['trapezius_ascending', 'deltoid_posterior', 'infraspinatus', 'teres_major', 'biceps_brachii', 'brachialis', 'brachioradialis'],
  ],
  bulgarian_split_squat: [['gluteus_maximus', 'vastus_lateralis', 'vastus_medialis'], ['rectus_femoris', 'adductors']],
  leg_press: [['gluteus_maximus', 'vastus_lateralis', 'vastus_medialis'], ['rectus_femoris', 'adductors']],
};

const sorted = list => [...list].sort();

describe('exercise thumbnails (E125)', () => {
  it.each(Object.entries(TOP_20))('%s marks the right regions', (id, [primary, secondary]) => {
    const { regions } = exerciseThumbnail(id, poses);
    expect(sorted(regions.primary)).toEqual(sorted(primary));
    expect(sorted(regions.secondary)).toEqual(sorted(secondary));
  });

  it('gives every exercise a key pose and only known regions', () => {
    const known = new Set(MUSCLE_REGIONS.map(region => region.id));
    for (const exercise of EXERCISES) {
      const thumbnail = exerciseThumbnail(exercise.id, poses);
      expect(thumbnail.pose, exercise.id).not.toBeNull();
      expect([1, 2, 3]).toContain(thumbnail.priority);
      for (const id of [...thumbnail.regions.primary, ...thumbnail.regions.secondary]) expect(known.has(id), id).toBe(true);
      // A region is primary or secondary, never both.
      expect(thumbnail.regions.primary.filter(id => thumbnail.regions.secondary.includes(id))).toEqual([]);
    }
  });

  it('takes the pose that differs most from the start', () => {
    expect(exerciseThumbnail('barbell_squat', poses).pose).toMatchObject({ phase: 'lowering', camera: 'side' });
    expect(exerciseThumbnail('glute_bridge', poses).pose.joints).toEqual({ hip_flexion: 0, knee_flexion: 90 });
    expect(exerciseThumbnail('calf_raise', poses).pose.phase).toBe('rising');
    expect(exerciseThumbnail('nope', poses)).toBeNull();
  });

  it('loads the poses on demand', async () => {
    expect((await loadExerciseKeyPoses()).glute_bridge.priority).toBe(1);
  });
});
