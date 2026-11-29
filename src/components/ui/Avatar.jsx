import styled from 'styled-components';
import { BiUser } from 'react-icons/bi';
import { colors, fontWeights } from '../../styles/tokens';

// Round profile picture; without a picture the initial of the display name or
// the e-mail address
// in blue (V7), without an account a person icon. Decorative: the button or
// text around it carries the name.
// variant "soft": light blue circle (profile menu, settings); "plain": no own
// background (inside the round glass profile button).
export default function Avatar({ src, name, email, size = '40px', variant = 'soft' }) {
  const initial = (name || email)?.trim()?.[0]?.toUpperCase();
  return (
    <Circle aria-hidden="true" $size={size} $variant={variant}>
      {src ? <img src={src} alt="" /> : initial ? <span>{initial}</span> : <BiUser />}
    </Circle>
  );
}

const Circle = styled.span`
  display: inline-flex;
  flex-shrink: 0;
  justify-content: center;
  align-items: center;
  width: ${props => props.$size};
  height: ${props => props.$size};
  overflow: hidden;
  border: ${props => (props.$variant === 'plain' ? 'none' : `1px solid ${colors.glassBorder}`)};
  border-radius: 50%;
  background-color: ${props => (props.$variant === 'plain' ? 'transparent' : colors.highlight)};
  color: ${colors.link};
  /* The initial grows with the circle: 15 px in the 44 px button, 24 px at 60 px. */
  font-size: calc(${props => props.$size} * 0.38);
  font-weight: ${fontWeights.bold};
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  svg {
    font-size: calc(${props => props.$size} * 0.5);
  }
`;
