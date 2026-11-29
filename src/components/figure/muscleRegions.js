import { MUSCLES, resolveMuscleId } from '../../data/muscles';

// Muscle regions of the muscle map (E122, user decision D78). The graphics team
// draws the map as a 2D SVG per figure (male, female) and view (front, back);
// every region is one or more <path data-region="<id>"> with an id from this
// list. Names follow the Terminologia Anatomica (la); each region lists the app
// muscle ids it shows (an id also covers its heads and parts) and the views it
// is drawn on. Deep muscles (e.g. rhomboids under the trapezius) are not drawn.
//
// The ids are stable: the app colors each region by load, role or group, and
// the analysis stores nothing per region, so new regions can be added but
// existing ids must not change.

const region = (id, views, muscles, de, en, la) => ({
  id,
  views,
  muscles,
  group: MUSCLES[muscles[0]]?.group ?? 'other',
  de,
  en,
  la,
});
const FRONT = ['front'];
const BACK = ['back'];
const BOTH = ['front', 'back'];

export const MUSCLE_REGIONS = [
  // Neck and shoulder girdle
  region('sternocleidomastoid', FRONT, ['sternocleidomastoid'], 'Kopfwender', 'Sternocleidomastoid', 'Musculus sternocleidomastoideus'),
  region('trapezius_descending', BOTH, ['trapezius_descending'], 'Trapezmuskel, absteigender Teil', 'Upper trapezius', 'Pars descendens musculi trapezii'),
  region('splenius', BACK, ['splenius_capitis', 'splenius_cervicis'], 'Riemenmuskeln', 'Splenius', 'Musculi splenius capitis et splenius cervicis'),
  region('trapezius_transverse', BACK, ['trapezius_transverse'], 'Trapezmuskel, querverlaufender Teil', 'Middle trapezius', 'Pars transversa musculi trapezii'),
  region('trapezius_ascending', BACK, ['trapezius_ascending'], 'Trapezmuskel, aufsteigender Teil', 'Lower trapezius', 'Pars ascendens musculi trapezii'),
  // Shoulder
  region('deltoid_anterior', FRONT, ['deltoid_anterior'], 'Vorderer Deltamuskel', 'Front deltoid', 'Pars clavicularis musculi deltoidei'),
  region('deltoid_lateral', BOTH, ['deltoid_lateral'], 'Seitlicher Deltamuskel', 'Side deltoid', 'Pars acromialis musculi deltoidei'),
  region('deltoid_posterior', BACK, ['deltoid_posterior'], 'Hinterer Deltamuskel', 'Rear deltoid', 'Pars spinalis musculi deltoidei'),
  region('infraspinatus', BACK, ['infraspinatus', 'teres_minor'], 'Untergrätenmuskel mit kleinem Rundmuskel', 'Infraspinatus and teres minor', 'Musculus infraspinatus et musculus teres minor'),
  region('teres_major', BACK, ['teres_major'], 'Großer Rundmuskel', 'Teres major', 'Musculus teres major'),
  // Chest
  region('pectoralis_major_clavicular', FRONT, ['pectoralis_major_clavicular'], 'Großer Brustmuskel, Schlüsselbeinteil', 'Upper chest', 'Pars clavicularis musculi pectoralis majoris'),
  region('pectoralis_major_sternocostal', FRONT, ['pectoralis_major_sternocostal', 'pectoralis_major_abdominal'], 'Großer Brustmuskel, Brustbein-Rippen- und Bauchteil', 'Middle and lower chest', 'Partes sternocostalis et abdominalis musculi pectoralis majoris'),
  region('serratus_anterior', FRONT, ['serratus_anterior'], 'Vorderer Sägemuskel', 'Serratus anterior', 'Musculus serratus anterior'),
  // Back
  region('latissimus_dorsi', BOTH, ['latissimus_dorsi'], 'Breiter Rückenmuskel', 'Latissimus', 'Musculus latissimus dorsi'),
  region('erector_spinae', BACK, ['erector_spinae', 'multifidus', 'quadratus_lumborum'], 'Rückenstrecker', 'Spinal erectors', 'Musculus erector spinae'),
  // Arms
  region('biceps_brachii', FRONT, ['biceps_brachii'], 'Zweiköpfiger Oberarmmuskel', 'Biceps', 'Musculus biceps brachii'),
  region('brachialis', FRONT, ['brachialis'], 'Oberarmmuskel', 'Brachialis', 'Musculus brachialis'),
  region('triceps_brachii', BACK, ['triceps_brachii', 'anconeus'], 'Dreiköpfiger Oberarmmuskel', 'Triceps', 'Musculus triceps brachii'),
  region('brachioradialis', BOTH, ['brachioradialis'], 'Oberarmspeichenmuskel', 'Brachioradialis', 'Musculus brachioradialis'),
  region(
    'forearm_flexors',
    FRONT,
    ['flexor_carpi_radialis', 'palmaris_longus', 'flexor_carpi_ulnaris', 'flexor_digitorum_superficialis', 'flexor_digitorum_profundus', 'pronator_teres'],
    'Unterarmbeuger',
    'Forearm flexors',
    'Musculi flexores antebrachii'
  ),
  region(
    'forearm_extensors',
    BACK,
    ['extensor_carpi_radialis_longus', 'extensor_carpi_radialis_brevis', 'extensor_digitorum', 'extensor_carpi_ulnaris'],
    'Unterarmstrecker',
    'Forearm extensors',
    'Musculi extensores antebrachii'
  ),
  // Abdomen
  region('rectus_abdominis', FRONT, ['rectus_abdominis'], 'Gerader Bauchmuskel', 'Rectus abdominis', 'Musculus rectus abdominis'),
  region('obliques', FRONT, ['external_oblique', 'internal_oblique'], 'Schräge Bauchmuskeln', 'Obliques', 'Musculi obliqui externus et internus abdominis'),
  // Hip and thigh
  region('gluteus_maximus', BACK, ['gluteus_maximus'], 'Großer Gesäßmuskel', 'Gluteus maximus', 'Musculus gluteus maximus'),
  region('gluteus_medius', BOTH, ['gluteus_medius', 'gluteus_minimus'], 'Mittlerer Gesäßmuskel', 'Gluteus medius', 'Musculus gluteus medius'),
  region('tensor_fasciae_latae', FRONT, ['tensor_fasciae_latae'], 'Schenkelbindenspanner', 'Tensor fasciae latae', 'Musculus tensor fasciae latae'),
  region('sartorius', FRONT, ['sartorius'], 'Schneidermuskel', 'Sartorius', 'Musculus sartorius'),
  region('rectus_femoris', FRONT, ['rectus_femoris'], 'Gerader Oberschenkelmuskel', 'Rectus femoris', 'Musculus rectus femoris'),
  region('vastus_lateralis', BOTH, ['vastus_lateralis'], 'Äußerer Oberschenkelmuskel', 'Vastus lateralis', 'Musculus vastus lateralis'),
  region('vastus_medialis', FRONT, ['vastus_medialis', 'vastus_intermedius'], 'Innerer Oberschenkelmuskel', 'Vastus medialis', 'Musculus vastus medialis'),
  region(
    'adductors',
    BOTH,
    ['adductor_longus', 'adductor_magnus', 'adductor_brevis', 'gracilis', 'pectineus'],
    'Schenkelanzieher',
    'Adductors',
    'Musculi adductores (adductor longus, brevis, magnus, gracilis, pectineus)'
  ),
  region('biceps_femoris', BACK, ['biceps_femoris'], 'Zweiköpfiger Oberschenkelmuskel', 'Biceps femoris', 'Musculus biceps femoris'),
  region('semitendinosus_semimembranosus', BACK, ['semitendinosus', 'semimembranosus'], 'Halbsehnen- und Plattsehnenmuskel', 'Inner hamstrings', 'Musculi semitendinosus et semimembranosus'),
  // Lower leg
  region('tibialis_anterior', FRONT, ['tibialis_anterior', 'extensor_digitorum_longus'], 'Vorderer Schienbeinmuskel', 'Tibialis anterior', 'Musculus tibialis anterior'),
  region('fibularis', BOTH, ['fibularis_longus', 'fibularis_brevis'], 'Wadenbeinmuskeln', 'Fibularis muscles', 'Musculi fibulares longus et brevis'),
  region('gastrocnemius', BOTH, ['gastrocnemius'], 'Zwillingswadenmuskel', 'Gastrocnemius', 'Musculus gastrocnemius'),
  region('soleus', BOTH, ['soleus'], 'Schollenmuskel', 'Soleus', 'Musculus soleus'),
];

export const FIGURE_SIDES = ['front', 'back'];
export const regionById = id => MUSCLE_REGIONS.find(item => item.id === id) ?? null;
export const regionsOn = view => MUSCLE_REGIONS.filter(item => item.views.includes(view));
export const regionName = (item, language) => item[language] ?? item.en;

// ---- Placeholder figure (until the drawn map arrives) ------------------------
// Schematic shapes (mockup V5): the left half of a body in a 100 × 200 box,
// mirrored for the right half. Each shape stands for one or more regions above.

const ARM_UPPER = 'M27.5,55 C25.5,60 24.5,66 24.5,72 L30.5,73 C31.5,67 32.5,61 33.5,52 C31,50 29,51.5 27.5,55 Z';
const FOREARM = 'M24.2,76 C22.5,84 21.2,94 20.8,103 L25.6,103.5 C27,95 29,86 30.3,77 Z';
const DELT = 'M35,33.5 C29,33 25.5,37 25,44 C25,48 26,51 27.5,53 C29,48 31.5,43 34.5,40 C35.5,37.5 35.5,35.5 35,33.5 Z';

export const SILHOUETTE =
  'M50,3 C44,3 41,8 41,14 C41,20 44,25 46,26 L46,29 C42,31 36,31 31,33 C26,35 24,40 24,46 C23,56 22,66 22,74 C20,84 19,94 19,104 C18,108 19,113 21,115 C23,117 26,116 26,113 L27,104 C28,95 30,85 31,77 C32,70 33,62 34,56 C35,64 35,74 37,84 C35,92 33,104 33,118 C33,130 34,140 35,148 C34,160 34,174 35,186 C34,190 33,194 35,196 L44,196 C45,192 44,188 43,184 C44,172 45,160 45,150 C46,140 47,128 48,116 L50,104 Z';


export const PLACEHOLDER_SHAPES = {
  front: [
    { regions: ['trapezius_descending', 'sternocleidomastoid'], d: 'M46,29.5 C43,31 39,31.5 35.5,32.6 L46,33.6 Z' },
    { regions: ['deltoid_anterior', 'deltoid_lateral'], d: DELT },
    { regions: ['pectoralis_major_clavicular', 'pectoralis_major_sternocostal'], d: 'M49.2,35 L37,34.5 C35,37.5 34,42 34.5,47 C36,51 41,53 46,52.5 C47.8,52 49.2,51 49.2,50 Z' },
    { regions: ['serratus_anterior'], d: 'M34.8,49.5 C34.4,52 34.6,54.5 35.2,57 L37.2,55.8 C36.8,53.8 36.4,51.8 36.2,50.2 Z' },
    { regions: ['biceps_brachii', 'brachialis'], d: ARM_UPPER },
    { regions: ['forearm_flexors', 'brachioradialis'], d: FOREARM },
    { regions: ['rectus_abdominis'], d: 'M49.2,54.5 L42,54.5 C41,64 41,76 42.5,88 C45,90.5 47.5,92 49.2,92.5 Z' },
    { regions: ['obliques'], d: 'M40.8,55 L37.8,56.2 C35.6,62 35.6,72 37.6,83 L41.6,87 C40.2,76 40,65 40.8,55 Z' },
    { regions: ['vastus_lateralis', 'vastus_medialis'], d: 'M37.5,91 C34.6,100 33.8,114 34.3,126 C34.8,134 36,139 37.5,142 L43.6,142 C44.2,130 44.4,116 44.2,100 C42,96 40,93 37.5,91 Z' },
    { regions: ['rectus_femoris', 'sartorius', 'tensor_fasciae_latae'], d: 'M39,97 C38.2,107 38.2,121 39.2,135 L41.8,135 C42.6,121 42.6,107 41.6,97.5 Z' },
    { regions: ['adductors'], d: 'M45,101 C45.1,114 44.9,128 44.4,141 L46.4,140 C48,129 49.3,116 49.3,104 C48,102.6 46.6,101.6 45,101 Z' },
    { regions: ['tibialis_anterior', 'fibularis'], d: 'M36,150 C35,160 35.2,172 36.6,184 L42,184 C43.2,172 44,160 44,150 Z' },
  ],
  back: [
    { regions: ['trapezius_descending', 'trapezius_transverse', 'trapezius_ascending', 'splenius'], d: 'M50,24 L46,27 C42,30 38,31.5 35.5,33 C40.5,38 45,47 50,60 Z' },
    { regions: ['deltoid_posterior', 'deltoid_lateral', 'infraspinatus'], d: DELT },
    { regions: ['latissimus_dorsi', 'teres_major'], d: 'M36,40 C35,48 35.5,58 38,68 C40.5,71 43.5,73 46,74 L46,62 C43,54 39.5,46 36,40 Z' },
    { regions: ['erector_spinae'], d: 'M49.3,61 L47.2,63 L47,88 L49.3,90 Z' },
    { regions: ['triceps_brachii'], d: ARM_UPPER },
    { regions: ['forearm_extensors', 'brachioradialis'], d: FOREARM },
    { regions: ['gluteus_maximus', 'gluteus_medius'], d: 'M49.3,92 L38,91 C35.2,97 35,104 37,110 C40,114.5 45,115.5 49.3,114 Z' },
    { regions: ['biceps_femoris', 'semitendinosus_semimembranosus'], d: 'M37.4,115 C35,122 34.6,132 35.6,141 L44.2,141.5 C45,133 45.4,124 45.3,117.6 C42.5,117.8 40,117 37.4,115 Z' },
    { regions: ['adductors'], d: 'M46.2,117.4 C46.4,124 46,132 45.2,140 L47.2,138.5 C48.6,131 49.3,124 49.3,116.5 C48.3,117 47.3,117.3 46.2,117.4 Z' },
    { regions: ['gastrocnemius', 'soleus'], d: 'M35.6,149 C33.6,157 34,168 36.8,178 L42.6,178 C44.4,168 44.6,157 43.6,149 Z' },
  ],
};

const ancestorsOf = id => {
  const ids = [];
  for (let parent = MUSCLES[id]?.parent; parent; parent = MUSCLES[parent]?.parent) ids.push(parent);
  return ids;
};

// Whether a muscle id of the catalog (any level, also old ids) is shown by a region:
// the same muscle, one of its parts or the muscle it is a part of.
function regionShows(region, muscleId) {
  return resolveMuscleId(muscleId).some(id => {
    const family = [id, ...ancestorsOf(id)];
    return region.muscles.some(shown => family.includes(shown) || ancestorsOf(shown).includes(id));
  });
}

export const ROLES = ['primary', 'secondary', 'stabilizer', 'inactive'];

// Role of a region in an exercise: the strongest role of a muscle it shows.
export function regionRole(region, exercise) {
  const lists = { primary: exercise?.muscles?.primary, secondary: exercise?.muscles?.secondary, stabilizer: exercise?.muscles?.stabilizers };
  for (const role of ['primary', 'secondary', 'stabilizer']) {
    if ((lists[role] ?? []).some(id => regionShows(region, id))) return role;
  }
  return 'inactive';
}

// Regions an exercise works (E125): `primary` regions show a primary muscle,
// `secondary` regions only secondary ones. Stabilizers are left out: thumbnails
// and muscle group cards mark what the exercise trains, not what holds still.
export function exerciseRegions(exercise) {
  const primary = [];
  const secondary = [];
  for (const item of MUSCLE_REGIONS) {
    const role = regionRole(item, { muscles: { primary: exercise?.muscles?.primary, secondary: exercise?.muscles?.secondary } });
    if (role === 'primary') primary.push(item.id);
    else if (role === 'secondary') secondary.push(item.id);
  }
  return { primary, secondary };
}
