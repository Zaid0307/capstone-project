import { useEffect, useId, useState } from 'react';
import styled from 'styled-components';
import { PLACEHOLDER_SHAPES, SILHOUETTE, regionById } from './muscleRegions';
import { loadMuscleSvg } from './drawnMuscleMap';
import { muscleMapOf, useTestAssets } from '../../assets/testAssets';
import { colors, fontSizes, fontWeights, space } from '../../styles/tokens';
import { MEDIA_SURFACE, mediaSurface } from '../planEditor/v5Styles';

// Colors of the muscle map. Load levels, muscle roles and muscle groups are
// fixed values in every theme (E75 keeps them out of the themes).
// Load levels: one scale from dark (nothing) to bright (much).
export const MAP_COLORS = {
  load: ['#2B3658', '#4466C4', '#6B9BFF', '#22D3EE', '#E6FBFF'],
  role: { primary: '#FF3B4F', secondary: '#FFB020', stabilizer: '#8A93A8', inactive: '#2B3658' },
  group: {
    chest: '#FF4D6D',
    back: '#FF8A3D',
    shoulders: '#B4F03A',
    arms: '#38BDF8',
    abs: '#FFD23F',
    legs: '#A78BFA',
  },
  // The figure stands in the dark media panel (Figma V7), in every theme.
  body: '#24344F',
  // Regions of the placeholder figure (D76): one calm tone, no data colors.
  neutral: '#3A4D6E',
  gap: MEDIA_SURFACE,
};

// One view of the muscle map (front or back) in the dark media panel.
// With the drawn map of the graphics team (D78, test assets) every region is
// colored by `fillOf(region)`, which gives { fill, title } for a region of
// muscleRegions.js ('secondary' and 'stabilizer' as fill mean the hatched role
// patterns). Without it a schematic placeholder figure without data colors is
// shown and says so. Props: fillOf, label (what the figure shows, for screen
// readers), view, figure ('male' | 'female'), viewName, placeholderText, testGraphicText.
export default function MuscleMap({ fillOf, label, view = 'front', figure = 'male', viewName, placeholderText, testGraphicText }) {
  const id = useId().replace(/:/g, '');
  const assets = useTestAssets();
  const url = muscleMapOf(assets, figure, view);
  const [drawn, setDrawn] = useState({ url: null, map: null });
  const pattern = name => `url(#${id}-${name})`;
  const resolve = fill => (fill === 'secondary' || fill === 'stabilizer' ? pattern(fill) : fill);

  useEffect(() => {
    if (!url) return undefined;
    let isCurrent = true;
    loadMuscleSvg(url).then(map => {
      if (isCurrent) setDrawn({ url, map });
    });
    return () => {
      isCurrent = false;
    };
  }, [url]);

  const map = url && drawn.url === url ? drawn.map : null;

  function renderNode(node, key) {
    const { region: regionId, ...raw } = node.attributes;
    // SVG attribute names as React expects them (stroke-width -> strokeWidth).
    const attributes = Object.fromEntries(
      Object.entries(raw).map(([name, value]) => [name.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase()), value])
    );
    if (node.type === 'g') {
      return (
        <g key={key} transform={attributes.transform}>
          {node.children.map((child, index) => renderNode(child, `${key}-${index}`))}
        </g>
      );
    }
    const region = regionId ? regionById(regionId) : null;
    const colored = region ? fillOf(region) : null;
    return (
      <path
        key={key}
        {...attributes}
        data-region={regionId}
        fill={colored ? resolve(colored.fill) : attributes.fill}
      >
        {colored && <title>{colored.title}</title>}
      </path>
    );
  }

  const defs = (
    <defs>
      <pattern id={`${id}-secondary`} width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width="3" height="3" fill={MAP_COLORS.role.secondary} />
        <rect width="1" height="3" fill="#000000" opacity="0.35" />
      </pattern>
      <pattern id={`${id}-stabilizer`} width="2.5" height="2.5" patternUnits="userSpaceOnUse">
        <rect width="2.5" height="2.5" fill={MAP_COLORS.role.inactive} />
        <circle cx="1.25" cy="1.25" r="0.75" fill={MAP_COLORS.role.stabilizer} />
      </pattern>
    </defs>
  );

  return (
    <Wrapper>
      <Panel role="img" aria-label={label}>
        {map ? (
          <svg viewBox={map.viewBox} aria-hidden="true" focusable="false" data-testid="drawn-muscle-map">
            {defs}
            {map.nodes.map((node, index) => renderNode(node, String(index)))}
          </svg>
        ) : (
          <svg viewBox="17 0 66 200" aria-hidden="true" focusable="false" data-testid="placeholder-muscle-map">
            {[false, true].map(mirrored => (
              <g key={String(mirrored)} transform={mirrored ? 'translate(100,0) scale(-1,1)' : undefined}>
                <path d={SILHOUETTE} fill={MAP_COLORS.body} />
                {PLACEHOLDER_SHAPES[view].map(shape => (
                  <path
                    key={shape.regions.join('-')}
                    d={shape.d}
                    fill={MAP_COLORS.neutral}
                    stroke={MAP_COLORS.gap}
                    strokeWidth="0.7"
                    strokeLinejoin="round"
                  >
                    <title>{shape.regions.map(regionId => fillOf(regionById(regionId)).title).join('\n')}</title>
                  </path>
                ))}
              </g>
            ))}
          </svg>
        )}
        <ViewName aria-hidden="true">{viewName}</ViewName>
      </Panel>
      <Note>{map ? testGraphicText : placeholderText}</Note>
    </Wrapper>
  );
}

const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${space.xs};
`;

const Panel = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: ${space.xs};
  padding: ${space.lg};
  ${mediaSurface}
  svg {
    width: 100%;
    max-width: 9.5rem;
    max-height: 28rem;
    height: auto;
  }
  svg[data-testid='drawn-muscle-map'] {
    max-width: 16rem;
  }
`;

const ViewName = styled.span`
  color: rgb(255 255 255 / 80%);
  font-size: ${fontSizes.caption};
  font-weight: ${fontWeights.medium};
`;

const Note = styled.p`
  color: ${colors.textMuted};
  font-size: ${fontSizes.caption};
  text-align: center;
`;
