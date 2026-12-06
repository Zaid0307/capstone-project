import styled from 'styled-components';
import { drawCheck, duration, easing } from '../../styles/motion';

// A check mark that draws itself (stroke-dashoffset) when it appears.
export default function AnimatedCheck(props) {
  return (
    <Svg viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true" focusable="false" {...props}>
      <path d="M5 12.5l4.5 4.5L19 7.5" pathLength="1" />
    </Svg>
  );
}

const Svg = styled.svg`
  fill: none;
  stroke: currentColor;
  stroke-width: 2.6;
  stroke-linecap: round;
  stroke-linejoin: round;
  path {
    stroke-dasharray: 1;
    stroke-dashoffset: 0;
    animation: ${drawCheck} ${duration.slow} ${easing.smooth} 80ms backwards;
  }
`;
