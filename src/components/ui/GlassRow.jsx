import styled from 'styled-components';
import { colors, fontWeights, radii, sizes, space } from '../../styles/tokens';
import { glassSurface, pressable, sheen } from './glass';

// Full-width glass row with an icon and one short word (V10 lists of actions).
const GlassRow = styled.button.attrs(props => ({ type: props.type ?? 'button' }))`
  display: flex;
  align-items: center;
  gap: ${space.md};
  width: 100%;
  min-height: 56px;
  padding: 0 ${space.lg};
  border-radius: ${radii.small};
  color: ${colors.text};
  font: inherit;
  font-weight: ${fontWeights.bold};
  text-align: left;
  text-decoration: none;
  min-width: ${sizes.touchTarget};
  ${glassSurface}
  ${sheen()}
  ${pressable}
  svg {
    position: relative;
    z-index: 1;
    flex-shrink: 0;
    color: ${colors.accent};
    font-size: 1.5rem;
  }
`;

export default GlassRow;
