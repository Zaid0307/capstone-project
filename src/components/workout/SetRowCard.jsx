import styled from 'styled-components';
import AnimatedCheck from '../ui/AnimatedCheck';
import { duration, easing, stamp } from '../../styles/motion';
import { colors, fonts, fontWeights } from '../../styles/tokens';
import { glassSurface, pressable } from '../ui/glass';

// A set of the training below the big block (V10): one compact glass row
// "(1) 60 kg × 12 ✓". The state shows by shape, not by words:
// done = filled number plate with a check, suggested = dashed plate,
// active = outlined plate, open = plain plate.
// `label` is the full accessible name (set, amount and state in words).
function SetHead({ number, summary, state }) {
  return (
    <>
      <NumberPlate data-state={state} aria-hidden="true">
        {number}
      </NumberPlate>
      <Summary aria-hidden="true">{summary}</Summary>
      {state === 'done' && <AnimatedCheck className="check" />}
    </>
  );
}

// Collapsed set: tap opens its fields.
export function SetRowButton({ number, summary, state, label, onClick }) {
  return (
    <RowButton type="button" aria-expanded="false" aria-label={label} data-state={state} onClick={onClick}>
      <SetHead number={number} summary={summary} state={state} />
    </RowButton>
  );
}

// Open set: the same head with the fields (and the extra controls) below it.
export default function SetRowCard({ number, summary, state, label, children }) {
  return (
    <Card role="group" aria-label={label} data-state={state}>
      <Head>
        <SetHead number={number} summary={summary} state={state} />
      </Head>
      {children}
    </Card>
  );
}

const row = `
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  min-height: 56px;
  padding: 8px 16px 8px 10px;
  border-radius: 20px;
  color: ${colors.text};
  text-align: left;
  .check {
    margin-left: auto;
    color: ${colors.accent};
    font-size: 1.375rem;
  }
`;

const RowButton = styled.button`
  ${row}
  ${glassSurface}
  ${pressable}
  &[data-state='active'] {
    border-color: ${colors.accent};
  }
`;

const Card = styled.div`
  display: grid;
  gap: 6px;
  padding: 8px 16px 14px 10px;
  border: 1px solid ${colors.line};
  border-radius: 20px;
  background-color: ${colors.panel};
  color: ${colors.text};
  &[data-state='active'] {
    border-color: ${colors.accent};
  }
`;

const Head = styled.div`
  ${row}
  min-height: 44px;
  padding: 0;
`;

const NumberPlate = styled.i`
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 38px;
  height: 38px;
  border: 1.5px solid ${colors.line};
  border-radius: 50%;
  font-family: ${fonts.heading};
  font-size: 1.125rem;
  font-style: normal;
  font-weight: ${fontWeights.display};
  &[data-state='done'] {
    border-color: ${colors.accent};
    background-color: ${colors.accent};
    color: ${colors.onPrimary};
    animation: ${stamp} ${duration.slow} ${easing.spring};
  }
  &[data-state='suggested'] {
    border-style: dashed;
    border-color: ${colors.link};
    color: ${colors.link};
  }
  &[data-state='active'] {
    border: 2px solid ${colors.accent};
    color: ${colors.accent};
  }
`;

const Summary = styled.span`
  font-family: ${fonts.heading};
  font-size: 1.375rem;
  font-weight: ${fontWeights.display};
  font-variant-numeric: tabular-nums;
`;
