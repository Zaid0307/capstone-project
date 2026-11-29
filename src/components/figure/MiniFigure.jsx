import styled from 'styled-components';
import { PLACEHOLDER_SHAPES, SILHOUETTE, regionById } from './muscleRegions';
import { MAP_COLORS } from './MuscleMap';
import { exerciseMarking } from './exerciseMarking';

// Small schematic figure (E151): the placeholder body of the muscle map with
// regions colored by role, for group cards and exercise thumbnails. The graphics
// team's renders replace it later (cards and thumbnails take an `image` prop).
// `levelOf(regionId)` gives 'primary', 'secondary', 'stretched' or null.
const STRENGTH = ['primary', 'stretched', 'secondary'];
const LEVEL_COLORS = {
  primary: MAP_COLORS.role.primary,
  secondary: MAP_COLORS.role.secondary,
  stretched: MAP_COLORS.load[3],
};

// Visible area of the 100 x 200 figure per crop.
export const CROPS = {
  full: '17 0 66 200',
  torso: '20 22 60 76',
  arms: '14 28 72 82',
  legs: '26 86 48 112',
};

export default function MiniFigure({ view = 'front', crop = 'full', levelOf = () => null, className }) {
  const viewBox = CROPS[crop] ?? CROPS.full;
  return (
    <Svg viewBox={viewBox} aria-hidden="true" focusable="false" className={className} data-testid="mini-figure">
      {[false, true].map(mirrored => (
        <g key={String(mirrored)} transform={mirrored ? 'translate(100,0) scale(-1,1)' : undefined}>
          <path d={SILHOUETTE} fill={MAP_COLORS.body} />
          {PLACEHOLDER_SHAPES[view].map(shape => {
            const levels = shape.regions.map(levelOf).filter(Boolean);
            const level = STRENGTH.find(item => levels.includes(item));
            return (
              <path
                key={shape.regions.join('-')}
                d={shape.d}
                fill={level ? LEVEL_COLORS[level] : MAP_COLORS.neutral}
                stroke={MAP_COLORS.gap}
                strokeWidth="0.7"
                strokeLinejoin="round"
              />
            );
          })}
        </g>
      ))}
    </Svg>
  );
}

const Svg = styled.svg`
  display: block;
  width: 100%;
  height: 100%;
`;

// Props of the figure for one exercise: the view (front or back, whichever shows
// more of the marked regions) and the marking from exerciseMarking.js.
export function exerciseFigureProps(exercise) {
  const marking = exerciseMarking(exercise);
  const levels = new Map();
  const mark = (ids, level) => ids.forEach(id => levels.has(id) || levels.set(id, level));
  mark(marking.primary, 'primary');
  mark(marking.stretched, 'stretched');
  mark(marking.secondary, 'secondary');
  const count = view => [...levels.keys()].filter(id => regionById(id)?.views.includes(view)).length;
  return { view: count('back') > count('front') ? 'back' : 'front', levelOf: id => levels.get(id) ?? null };
}
