import styled from 'styled-components';
import { chipMotion } from '../../styles/motion';
import { colors, fontWeights, radii, sizes, space } from '../../styles/tokens';
import { glassSurface, primaryGlassSurface, pressable } from './glass';

// A choice of a few values as glass chips (V10). Native radio buttons stay in
// the DOM (keyboard, screen readers); the label is the chip.
export const ChipFieldset = styled.fieldset`
  display: flex;
  flex-wrap: wrap;
  gap: ${space.sm};
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;
`;

export const ChipChoice = styled.label`
  ${chipMotion}
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: ${space.sm};
  flex: 1 1 6rem;
  min-width: ${sizes.touchTarget};
  min-height: ${sizes.touchTarget};
  padding: 0 ${space.lg};
  border-radius: ${radii.pill};
  color: ${colors.text};
  font-weight: ${fontWeights.medium};
  text-align: center;
  cursor: pointer;
  ${glassSurface}
  ${pressable}
  input {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    margin: 0;
    opacity: 0;
    cursor: pointer;
  }
  &:has(input:checked) {
    ${primaryGlassSurface}
    font-weight: ${fontWeights.bold};
  }
  &:has(input:focus-visible) {
    outline: 3px solid ${colors.focus};
    outline-offset: 3px;
  }
`;
