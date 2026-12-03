import styled, { css } from 'styled-components';
import { colors, fontWeights, radii, sizes, space } from '../../styles/tokens';
import { glassSurface, pressable, primaryGlassSurface, sheen } from './glass';

// V10: primary = translucent volt glass with a stronger reflection, secondary = glass.
const variants = {
  primary: css`
    ${primaryGlassSurface}
    ${sheen(true)}
    &:hover:not(:disabled) {
      filter: brightness(1.06);
    }
  `,
  secondary: css`
    ${glassSurface}
    ${sheen()}
    color: ${colors.text};
    &:hover:not(:disabled) {
      border-color: ${colors.glassRim};
    }
  `,
};

const Button = styled.button.attrs(props => ({
  type: props.type ?? 'button',
}))`
  display: inline-flex;
  justify-content: center;
  align-items: center;
  gap: ${space.sm};
  min-height: ${sizes.inputHeight};
  max-width: 100%;
  padding: ${space.sm} ${space.lg};
  border-radius: ${radii.small};
  font-weight: ${fontWeights.bold};
  text-align: center;
  ${pressable}
  ${props => variants[props.$variant ?? 'primary']}
  &:disabled {
    border: 1px solid ${colors.disabledSurface};
    background: ${colors.disabledSurface};
    box-shadow: none;
    backdrop-filter: none;
    -webkit-backdrop-filter: none;
    color: ${colors.disabledText};
    &::after {
      display: none;
    }
  }
`;

export default Button;
