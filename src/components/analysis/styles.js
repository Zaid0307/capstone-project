import styled from 'styled-components';
import {
  glassSurface,
  panelSurface,
  pressable,
  primaryGlassSurface,
  sheen,
} from '../ui/glass';
import {
  colors,
  fonts,
  fontSizes,
  fontWeights,
  radii,
  sizes,
  space,
} from '../../styles/tokens';

// Shared building blocks of the calendar and analysis pages, in the look of the
// V10 "Kinetik-Glas": content sits on calm dark panels, everything tappable is glass.

export const Card = styled.section`
  display: flex;
  flex-direction: column;
  gap: ${space.md};
  min-width: 0;
  padding: ${space.lg};
  border-radius: ${radii.large};
  ${panelSurface}
`;

export const CardTitle = styled.h2`
  font-size: ${fontSizes.lead};
  font-weight: ${fontWeights.bold};
`;

export const SubTitle = styled.h3`
  font-size: ${fontSizes.lead};
`;

export const Muted = styled.p`
  color: ${colors.textMuted};
  font-size: ${fontSizes.caption};
`;

export const Row = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${space.sm};
  min-width: 0;
`;

// One row of chips that scrolls sideways on phones; the padding keeps focus rings visible.
export const ChipRow = styled.div`
  display: flex;
  gap: ${space.sm};
  margin: calc(-1 * ${space.sm});
  padding: ${space.sm};
  overflow-x: auto;
  & > * {
    flex-shrink: 0;
  }
`;

export const Chip = styled.button.attrs({ type: 'button' })`
  min-height: ${sizes.touchTarget};
  padding: 0 ${space.md};
  border-radius: ${radii.pill};
  color: ${colors.text};
  ${glassSurface}
  ${sheen()}
  ${pressable}
  &[aria-pressed='true'] {
    ${primaryGlassSurface}
    font-weight: ${fontWeights.medium};
  }
`;

// Tables scroll sideways inside their box, never the page.
export const TableBox = styled.div`
  max-width: 100%;
  overflow-x: auto;
`;

export const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: ${fontSizes.caption};
  font-variant-numeric: tabular-nums;
  caption {
    padding-bottom: ${space.xs};
    color: ${colors.textMuted};
    text-align: left;
  }
  th,
  td {
    padding: ${space.xs} ${space.sm};
    border-bottom: 1px solid ${colors.surfaceMuted};
    text-align: left;
    vertical-align: top;
  }
  thead th {
    color: ${colors.textMuted};
    font-weight: ${fontWeights.medium};
  }
`;

export const Stats = styled.dl`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: ${space.sm};
  @media (min-width: 600px) {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
  & > div {
    display: flex;
    flex-direction: column;
    gap: ${space.xs};
    min-width: 0;
    padding: ${space.sm};
    border-radius: ${radii.small};
    background-color: ${colors.surfaceMuted};
  }
  dt {
    color: ${colors.textMuted};
    font-size: ${fontSizes.caption};
  }
  dd {
    font-family: ${fonts.heading};
    font-size: 1.5rem;
    font-weight: ${fontWeights.display};
    font-variant-numeric: tabular-nums;
    overflow-wrap: anywhere;
  }
  dd + dd {
    color: ${colors.textMuted};
    font-size: ${fontSizes.caption};
    font-weight: ${fontWeights.regular};
  }
`;

export const PlainList = styled.ul`
  display: grid;
  gap: ${space.sm};
  list-style: none;
  min-width: 0;
`;

// Glass segmented control (periods, metrics): one pill with a volt glass thumb on the chosen button.
export const Segmented = styled.div`
  display: flex;
  max-width: 100%;
  padding: 3px;
  border-radius: ${radii.pill};
  overflow-x: auto;
  scrollbar-width: none;
  ${glassSurface}
  button {
    flex: 1 1 auto;
    min-width: ${sizes.touchTarget};
    min-height: 40px;
    padding: 0 ${space.md};
    border: 0;
    border-radius: ${radii.pill};
    background: transparent;
    color: ${colors.text};
    font-family: ${fonts.heading};
    font-size: ${fontSizes.lead};
    font-weight: ${fontWeights.bold};
    letter-spacing: 0.02em;
    white-space: nowrap;
    ${pressable}
  }
  button[aria-pressed='true'] {
    ${primaryGlassSurface}
  }
`;

export const Head = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${space.sm};
  min-width: 0;
  & > :first-child {
    min-width: 0;
  }
`;

export const Tools = styled.div`
  display: flex;
  gap: ${space.sm};
  flex-shrink: 0;
`;

// Opened explanation of an info button.
export const InfoPanel = styled.div`
  display: grid;
  gap: ${space.sm};
  padding: ${space.md} ${space.lg};
  border-radius: ${radii.small};
  background-color: ${colors.surfaceMuted};
  color: ${colors.textMuted};
  font-size: ${fontSizes.caption};
`;
