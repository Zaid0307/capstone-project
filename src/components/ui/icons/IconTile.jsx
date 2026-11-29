import styled from 'styled-components';
import { radii } from '../../../styles/tokens';
import Icon from './Icon';

// Soft-3D tile of mockup V5 for key figures: a small glossy square with a
// duotone icon. The four tones are illustration colors of the icon set, the
// same in every theme, so they live here and not in the theme tokens.
const TONES = {
  blue: { background: 'linear-gradient(145deg, #6f9bff, #2f50ff)', color: '#ffffff' },
  orange: { background: 'linear-gradient(145deg, #ffc36b, #ff7a2f)', color: '#2a0f00' },
  gold: { background: 'linear-gradient(145deg, #ffe58a, #f5a70b)', color: '#2a1a00' },
  cyan: { background: 'linear-gradient(145deg, #a2f4ff, #18b4e0)', color: '#04202a' },
};

export default function IconTile({ name, tone = 'blue', large = false }) {
  return (
    <Tile $tone={TONES[tone] ?? TONES.blue} $large={large}>
      <Icon name={name} size={large ? 32 : 22} />
    </Tile>
  );
}

const Tile = styled.span`
  position: relative;
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: ${props => (props.$large ? '56px' : '40px')};
  height: ${props => (props.$large ? '56px' : '40px')};
  border-radius: ${props => (props.$large ? radii.large : radii.small)};
  background: ${props => props.$tone.background};
  color: ${props => props.$tone.color};
  box-shadow:
    inset 0 1px 0 rgb(255 255 255 / 50%),
    inset 0 -3px 6px rgb(0 0 0 / 25%),
    0 6px 14px rgb(0 0 0 / 25%);
  /* Gloss on the upper half. */
  &::before {
    content: '';
    position: absolute;
    inset: 2px 2px auto;
    height: 46%;
    border-radius: 10px 10px 16px 16px;
    background: linear-gradient(180deg, rgb(255 255 255 / 38%), transparent);
  }
  svg {
    position: relative;
    filter: drop-shadow(0 1px 0 rgb(255 255 255 / 25%));
  }
`;
