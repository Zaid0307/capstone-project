import styled from 'styled-components';
import { colors, fontSizes, fontWeights, space } from '../../styles/tokens';

// Columns over time, drawn with HTML from the data: one series, one color, the
// value as text above each column, an optional labelled reference line (goal,
// 80 %). As in the Figma analysis, the running week or month is the bright
// column (it also gets a text label on the axis), finished ones are dark blue. With many columns only some axis labels are shown; the table
// alternative of the card has every value.
//
// data: [{ key, label, value, valueLabel, inProgress }]
// axisFormat (optional): a light value axis with three ticks (0, half, top),
// labelled with axisFormat(value). It is decoration: the card's table has the values.
export default function ColumnChart({ data, max, reference, titleId, descriptionId, inProgressLabel, showValues = true, axisFormat }) {
  const top = Math.max(max ?? 0, reference?.value ?? 0, ...data.map(item => item.value ?? 0)) || 1;
  const labelEvery = Math.ceil(data.length / 7);
  const ratio = value => Math.max(0, Math.min(1, (value ?? 0) / top));

  return (
    <Figure role="img" aria-labelledby={titleId} aria-describedby={descriptionId}>
      <Plot $ticks={Boolean(axisFormat)}>
        {axisFormat &&
          [1, 0.5].map(part => (
            <Tick key={part} data-testid="axis-tick" style={{ bottom: `calc((100% - 1.5rem) * ${part})` }}>
              <span aria-hidden="true">{axisFormat(top * part)}</span>
            </Tick>
          ))}
        {reference && (
          <Reference style={{ bottom: `calc((100% - 1.5rem) * ${ratio(reference.value)})` }}>
            <span>{reference.label}</span>
          </Reference>
        )}
        {data.map(item => (
          <Column key={item.key}>
            {showValues && <Value>{item.value === null ? '' : item.valueLabel ?? item.value}</Value>}
            <Bar
              $inProgress={item.inProgress}
              style={{ height: `calc((100% - 1.5rem) * ${ratio(item.value)})` }}
            />
          </Column>
        ))}
      </Plot>
      <Axis>
        {data.map((item, index) => (
          <span
            key={item.key}
            style={
              item.inProgress
                ? { color: colors.text, fontWeight: fontWeights.bold }
                : undefined
            }
          >
            {item.inProgress
              ? inProgressLabel
              : (data.length - 1 - index) % labelEvery === 0
                ? item.label
                : ''}
          </span>
        ))}
      </Axis>
    </Figure>
  );
}

const Figure = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${space.xs};
  min-width: 0;
`;

const Plot = styled.div`
  position: relative;
  display: flex;
  align-items: flex-end;
  gap: 2px;
  height: 11rem;
  border-bottom: 1px solid ${colors.line};
  /* Faint guide lines at half and top (with a value axis the ticks draw them). */
  background: ${props =>
    props.$ticks
      ? 'none'
      : `linear-gradient(${colors.line}, ${colors.line}) top / 100% 1px no-repeat,
    linear-gradient(${colors.line}, ${colors.line}) 0 calc(50% - 0.75rem) / 100% 1px no-repeat`};
`;

// A tick of the value axis: a faint line with its value in light text above it.
const Tick = styled.div`
  position: absolute;
  left: 0;
  right: 0;
  border-top: 1px solid ${colors.line};
  pointer-events: none;
  span {
    position: absolute;
    left: 0;
    bottom: 1px;
    padding: 0 2px;
    border-radius: 3px;
    background-color: ${colors.background};
    color: ${colors.textMuted};
    font-size: ${fontSizes.caption};
    font-variant-numeric: tabular-nums;
    line-height: 1.1;
  }
`;

const Column = styled.div`
  display: flex;
  flex: 1 1 0;
  flex-direction: column;
  justify-content: flex-end;
  align-items: center;
  min-width: 0;
  height: 100%;
`;

// V10: finished columns in the soft accent line, the running period solid in the
// accent with a glow, both with a gradient that fades toward the axis.
const CURRENT_COLUMN = colors.chartCurrent;
const PAST_COLUMN = colors.accentLine;

const Value = styled.span`
  max-width: 100%;
  overflow: hidden;
  color: ${colors.text};
  font-size: ${fontSizes.caption};
  font-weight: ${fontWeights.bold};
  font-variant-numeric: tabular-nums;
  line-height: 1.5rem;
  white-space: nowrap;
`;

const Bar = styled.div`
  width: 100%;
  max-width: 2.5rem;
  min-height: 3px;
  border-radius: 10px 10px 3px 3px;
  background: linear-gradient(
    180deg,
    ${props => (props.$inProgress ? CURRENT_COLUMN : PAST_COLUMN)},
    ${colors.accentSoft}
  );
  box-shadow: ${props => (props.$inProgress ? `0 0 18px ${colors.accentGlow}` : 'none')};
`;

const Reference = styled.div`
  position: absolute;
  left: 0;
  right: 0;
  border-top: 2px dashed ${colors.textMuted};
  pointer-events: none;
  span {
    position: absolute;
    right: 0;
    bottom: 2px;
    padding: 0 ${space.xs};
    background-color: ${colors.background};
    color: ${colors.textMuted};
    font-size: ${fontSizes.caption};
  }
`;

const Axis = styled.div`
  display: flex;
  gap: 2px;
  span {
    flex: 1 1 0;
    min-width: 0;
    overflow: visible;
    color: ${colors.textMuted};
    font-size: ${fontSizes.caption};
    font-variant-numeric: tabular-nums;
    text-align: center;
    white-space: nowrap;
  }
  /* The running period ("jetzt") is the last column: end-aligned so the word is
     never cut at the right edge of the chart. */
  span:last-child {
    text-align: end;
  }
`;
