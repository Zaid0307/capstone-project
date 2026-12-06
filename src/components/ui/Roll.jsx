import { useState } from 'react';
import styled, { css } from 'styled-components';
import { duration, easing, rollDown, rollUp } from '../../styles/motion';

// A number that "rolls" when it changes (set weight / reps with + / -): the new
// value arrives from below when it grows and from above when it shrinks. The
// first render does not animate. Pass a numeric `value` and the shown `children`.
export default function Roll({ value, children }) {
  const [previous, setPrevious] = useState(value);
  const [direction, setDirection] = useState(0);
  if (value !== previous) {
    setPrevious(value);
    setDirection(typeof value === 'number' && typeof previous === 'number' && value < previous ? -1 : 1);
  }
  return (
    <Digits key={String(value)} $direction={direction}>
      {children}
    </Digits>
  );
}

const Digits = styled.span`
  display: inline-block;
  ${props =>
    props.$direction !== 0 &&
    css`
      animation: ${props.$direction < 0 ? rollDown : rollUp} ${duration.fast} ${easing.smooth} both;
    `}
`;
