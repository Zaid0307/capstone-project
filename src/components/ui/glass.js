import { css } from 'styled-components';
import { colors, effects, shadows } from '../../styles/tokens';

// Surfaces of the Figma page "V7 · Studio & Glass" as shared style blocks.

// Cards: white glass (72 %), white edge (90 %), no shadow.
export const glassCard = css`
  border: 1px solid ${colors.glassBorder};
  background-color: ${colors.glass};
`;

// Floating layers (navigation, profile button, profile menu): stronger glass
// with background blur and a soft shadow.
export const floatingGlass = css`
  border: 1px solid ${colors.glassBorder};
  background-color: ${colors.glassStrong};
  box-shadow: ${shadows.navigation};
  backdrop-filter: blur(${effects.glassBlur});
  -webkit-backdrop-filter: blur(${effects.glassBlur});
  /* Less transparency wanted: a solid surface, which is also cheaper to draw. */
  @media (prefers-reduced-transparency: reduce) {
    background-color: ${colors.surface};
    backdrop-filter: none;
    -webkit-backdrop-filter: none;
  }
`;
