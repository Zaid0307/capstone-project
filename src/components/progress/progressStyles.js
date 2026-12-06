import styled from 'styled-components';
import { glassSurface, panelSurface } from '../ui/glass';
import {
  colors,
  fonts,
  fontSizes,
  fontWeights,
  radii,
  space,
} from '../../styles/tokens';

// Building blocks of the progress page (V10): calm panels for content, glass for
// everything tappable, big numbers in the heading font.

export const Section = styled.section`
  display: grid;
  gap: ${space.md};
  min-width: 0;
`;

export const SectionTitle = styled.h2`
  font-size: ${fontSizes.section};
  font-weight: ${fontWeights.bold};
`;

export const Panel = styled.div`
  display: grid;
  gap: ${space.md};
  min-width: 0;
  padding: ${space.lg};
  border-radius: ${radii.large};
  ${panelSurface}
`;

export const Big = styled.span`
  font-family: ${fonts.heading};
  font-size: 3.5rem;
  font-weight: ${fontWeights.display};
  font-variant-numeric: tabular-nums;
  line-height: 0.95;
  small {
    margin-left: 2px;
    color: ${colors.textMuted};
    font-size: 1.5rem;
  }
`;

export const Chips = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${space.sm};
`;

// Small glass chip with an icon and one short value (not tappable).
export const Chip = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 34px;
  max-width: 100%;
  padding: 0 ${space.md};
  border-radius: ${radii.pill};
  color: ${props => props.$color ?? colors.text};
  font-size: ${fontSizes.caption};
  font-weight: ${fontWeights.bold};
  ${glassSurface}
  svg {
    flex-shrink: 0;
    color: ${props => props.$color ?? colors.accent};
    font-size: 1.1rem;
  }
`;

export const Muted = styled.p`
  color: ${colors.textMuted};
  font-size: ${fontSizes.caption};
`;

// A form that opens below its glass row.
export const FormPanel = styled.form`
  display: grid;
  gap: ${space.sm};
  padding: ${space.lg};
  border-radius: ${radii.large};
  ${panelSurface}
`;

export const Row = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${space.sm};
  min-width: 0;
`;
