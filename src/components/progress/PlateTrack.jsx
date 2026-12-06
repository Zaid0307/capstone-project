import styled from 'styled-components';
import { colors, radii } from '../../styles/tokens';

const PLATES = 10;

// Progress as a loaded barbell: ten plates in a row, each filling by its tenth.
// The bar tip at the end is the goal. Exposed as a progressbar with its value.
export default function PlateTrack({ percent, label }) {
  const value = Math.max(0, Math.min(100, Math.round(percent)));
  return (
    <Track
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      aria-valuetext={`${value} %`}
    >
      {Array.from({ length: PLATES }, (_, index) => {
        const fill = Math.max(0, Math.min(1, value / (100 / PLATES) - index));
        return (
          <Plate key={index} aria-hidden="true">
            <Fill style={{ height: `${fill * 100}%` }} $full={fill === 1} />
          </Plate>
        );
      })}
      <Tip aria-hidden="true" $reached={value >= 100} />
    </Track>
  );
}

const Track = styled.div`
  display: flex;
  align-items: center;
  gap: 3px;
  height: 36px;
  min-width: 0;
`;

// A plate: a tall rounded block that fills from the bottom.
const Plate = styled.span`
  position: relative;
  display: flex;
  flex: 1 1 0;
  flex-direction: column;
  justify-content: flex-end;
  height: 100%;
  min-width: 0;
  border-radius: 6px;
  overflow: hidden;
  background-color: ${colors.surfaceStrong};
`;

const Fill = styled.span`
  display: block;
  background: linear-gradient(180deg, ${colors.accent}, ${colors.accentLine});
  box-shadow: ${props => (props.$full ? `0 0 14px ${colors.accentGlow}` : 'none')};
  @media (prefers-reduced-motion: no-preference) {
    transition: height 400ms ease-out;
  }
`;

// The end of the bar.
const Tip = styled.span`
  flex: 0 0 10px;
  height: 10px;
  margin-left: 1px;
  border-radius: ${radii.pill};
  background-color: ${props => (props.$reached ? colors.accent : colors.surfaceStrong)};
`;
