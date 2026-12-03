import styled from 'styled-components';
import { colors, sizes } from '../../styles/tokens';
import { glassSurface, pressable, primaryGlassSurface, sheen } from './glass';

// Round icon button of the V10 look: a glass disc with an inner ring like a
// weight plate. `$size="lg"` is 72px, `$variant="volt"` is the primary action.
// The aria-label is required: the button has no visible text.
export default function PlateButton({ 'aria-label': ariaLabel, children, type = 'button', ...rest }) {
  if (!ariaLabel && import.meta.env?.MODE !== 'production') {
    throw new Error('PlateButton needs an aria-label');
  }
  return (
    <Plate type={type} aria-label={ariaLabel} data-plate="" {...rest}>
      {children}
    </Plate>
  );
}

const Plate = styled.button`
  display: inline-grid;
  place-items: center;
  flex-shrink: 0;
  width: ${props => (props.$size === 'lg' ? '72px' : '52px')};
  height: ${props => (props.$size === 'lg' ? '72px' : '52px')};
  min-width: ${sizes.touchTarget};
  min-height: ${sizes.touchTarget};
  padding: 0;
  border-radius: 50%;
  color: ${props => (props.$variant === 'volt' ? colors.onPrimary : colors.text)};
  font-size: ${props => (props.$size === 'lg' ? '1.75rem' : '1.375rem')};
  ${props => (props.$variant === 'volt' ? primaryGlassSurface : glassSurface)}
  ${props => sheen(props.$variant === 'volt')}
  ${pressable}
  /* Inner ring (the weight plate). */
  &::before {
    content: '';
    position: absolute;
    inset: ${props => (props.$size === 'lg' ? '9px' : '7px')};
    border-radius: 50%;
    border: 1.5px solid ${props => (props.$variant === 'volt' ? 'rgba(0, 0, 0, 0.16)' : colors.plateRing)};
    pointer-events: none;
  }
  & > svg {
    position: relative;
    z-index: 1;
  }
  &:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }
`;
