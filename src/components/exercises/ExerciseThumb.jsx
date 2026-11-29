import styled from 'styled-components';
import MiniFigure, { exerciseFigureProps } from '../figure/MiniFigure';
import { colors } from '../../styles/tokens';

// Thumbnail slot of an exercise row (V9: 84 x 104). Placeholder: small muscle
// figure with the exercise's marking; `image` (a render URL) replaces it later.
export default function ExerciseThumb({ exercise, image }) {
  return (
    <Slot>
      {image ? <img src={image} alt="" loading="lazy" /> : <MiniFigure crop="full" {...exerciseFigureProps(exercise)} />}
    </Slot>
  );
}

const Slot = styled.span`
  display: block;
  width: 84px;
  height: 104px;
  padding: 6px 0;
  overflow: hidden;
  border-radius: 16px;
  background-color: ${colors.surfaceMuted};
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;
