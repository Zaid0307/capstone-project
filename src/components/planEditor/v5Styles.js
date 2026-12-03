import styled, { css } from 'styled-components';
import { colors, fontWeights, radii, sizes, space } from '../../styles/tokens';
import { glassSurface as tappableGlass, pressable, primaryGlassSurface, sheen } from '../ui/glass';

// Look of the Figma page "V7 · Studio & Glass" (design-handoff/figma-heute/v7)
// for the plan pages, analysis and exercises: white glass cards (72 % white,
// white edge 90 %, radius 24, no shadow), flat chips, a full-width main button
// and the second action as a list row. All values come from the theme tokens,
// so the dark variant follows. Cards, rows, metrics and media panels come from
// the platform's components in ui/ (GlassCard, ListRow, Metric, MediaPanel);
// this file keeps the remaining plan-page styles.

// Card and floating layers: the platform's V7 glass blocks (ui/glass.js).
export { glassCard as glassSurface, floatingGlass as floatingSurface } from '../ui/glass';

// Dark media panel (exercise picture, muscle figure): token colors.media, radius 27.
// MEDIA_SURFACE is the same color as a plain value for SVG attributes (no CSS variables there).
export const MEDIA_SURFACE = '#142238';
export const mediaSurface = css`
  border-radius: 27px;
  background-color: ${colors.media};
  color: ${colors.onMedia};
`;

// A row or block inside a card.
export const insetSurface = css`
  border: 1px solid ${colors.line};
  background-color: ${colors.surfaceMuted};
`;

// Selected chips and segments: soft accent area with link-colored text.
export const selectedChip = css`
  border-color: ${colors.link};
  background-color: ${colors.highlight};
  color: ${colors.link};
  font-weight: ${fontWeights.bold};
`;

// Glass pill chip, volt glass when pressed (filters, weekdays, day tabs). Use with aria-pressed.
export const chip = css`
  display: inline-flex;
  justify-content: center;
  align-items: center;
  gap: ${space.xs};
  min-height: ${sizes.touchTarget};
  padding: 0 ${space.md};
  border-radius: ${radii.pill};
  color: ${colors.text};
  font-weight: ${fontWeights.medium};
  ${tappableGlass}
  ${sheen()}
  ${pressable}
  &[aria-pressed='true'] {
    ${primaryGlassSurface}
    font-weight: ${fontWeights.bold};
  }
`;

// Card titles: 16 px bold as in Figma.
export const cardHeading = css`
  font-size: 1rem;
  font-weight: ${fontWeights.bold};
  letter-spacing: 0;
`;

// The two full-width buttons at the bottom of a screen (filled, then outlined).
export const BottomActions = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: ${space.md};
  & > * {
    width: 100%;
  }
`;
