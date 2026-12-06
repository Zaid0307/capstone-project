import styled from 'styled-components';
import { colors, radii } from '../../styles/tokens';
import { staggerChildren, staggerPop, useCountUp } from '../../styles/motion';
import { glassCard } from './glass';

// A key number on a glass card (V7 "Metric", 164 x 112): value 28 bold, unit 12.
// `value` and `unit` are read together, e.g. "2 / 3 Trainings diese Woche".
// A number counts up to its value; screen readers get the final value at once.
export default function Metric({ value, unit, className }) {
  const shown = useCountUp(value);
  return (
    <Box className={className}>
      <Value aria-label={typeof value === 'number' ? String(value) : undefined}>{shown}</Value>
      <Unit>{unit}</Unit>
    </Box>
  );
}

// Two metrics side by side, as on "Heute" and "Auswertung".
export const MetricGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(9rem, 100%), 1fr));
  gap: 14px;
  ${staggerChildren('> *', staggerPop)}
`;

const Box = styled.p`
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-height: 112px;
  padding: 17px 18px;
  border-radius: ${radii.large};
  ${glassCard}
`;

const Value = styled.span`
  color: ${colors.text};
  font-size: 1.75rem;
  font-weight: 700;
  line-height: 1.35;
  font-variant-numeric: tabular-nums;
`;

const Unit = styled.span`
  color: ${colors.textMuted};
  font-size: 0.75rem;
`;
