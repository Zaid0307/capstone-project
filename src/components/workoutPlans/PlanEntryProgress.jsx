import { useState } from 'react';
import styled, { css, keyframes } from 'styled-components';
import Collapse from '../ui/Collapse';
import ScreenReaderOnly from '../ui/ScreenReaderOnly';
import { colors, fontSizes, fontWeights, fonts, radii, sizes, space } from '../../styles/tokens';
import { useTranslation } from '../../i18n/LanguageContext';
import { entryName } from '../../utils/workoutPlan';
import { suggestProgression } from '../../utils/progression';
import { entryProgress, setProgresses } from '../../utils/planProgress';

// Progress of one plan exercise in the plan view (E175): the share of the planned
// goal reached in the last training, big on the right ("92 %", "neu" when never
// trained). The row is a button that opens the sets of the last time and the goal.
// Two displays of the same data (setting "Fortschritt pro Übung"):
//   fill – the row fills from the left up to the percentage (never behind the number)
//   bars – one thin bar per planned working set under the row
// At 100 % a chip says what to raise next time. Accessible name: "N Prozent vom Ziel
// erreicht"; the sets in the details carry their own percent for screen readers.

// Width reserved on the right for the number; the fill never reaches into it.
const NUMBER_WIDTH = '4.25rem';

function nextTimeText(entry, logged, t, format) {
  const next = suggestProgression({ entry, last: logged });
  if (next.action === 'addWeight') return t('planProgress.nextWeight', { step: format(next.step) });
  if (next.action === 'addTime') return t('planProgress.nextTime', { seconds: next.step });
  if (next.action === 'harder') return t(next.variantId ? 'planProgress.nextVariant' : 'planProgress.nextReps');
  return null;
}

export function AverageProgress({ percent, className }) {
  const { t } = useTranslation();
  if (percent === null) return null;
  return (
    <Average className={className} role="group" aria-label={t('planProgress.averageLabel', { percent })}>
      <b aria-hidden="true">{`${percent}\u00A0%`}</b>
      <small aria-hidden="true">{t('planProgress.average')}</small>
    </Average>
  );
}

export default function PlanEntryProgress({ entry, logged, display, className, children }) {
  const { t, language } = useTranslation();
  const [open, setOpen] = useState(false);
  const progress = entryProgress(entry, logged);
  const sets = setProgresses(entry, logged);
  const name = entryName(entry, language);
  const format = number => number.toLocaleString(language, { maximumFractionDigits: 1 });
  const isFull = Boolean(progress?.reachedTop);
  const next = isFull ? nextTimeText(entry, logged, t, format) : null;
  const first = sets[0];
  const targetText = first
    ? first.unit === 'seconds'
      ? t('planProgress.targetSeconds', {
          sets: sets.length,
          seconds: format(first.goal),
        })
      : t('planProgress.targetReps', {
          sets: sets.length,
          reps: format(first.goal),
        })
    : null;
  const label = progress
    ? t('planProgress.aria', { name, percent: progress.percent })
    : t('planProgress.ariaNew', { name });

  const setText = set => {
    if (set.amount === null) return '–';
    if (set.unit === 'seconds') return t('planProgress.seconds', { seconds: format(set.amount) });
    return set.weight
      ? t('planProgress.kgReps', {
          weight: format(set.weight),
          reps: format(set.amount),
        })
      : t('planProgress.reps', { reps: format(set.amount) });
  };

  return (
    <Wrap className={className}>
      {display === 'fill' && progress && (
        <Track $full={isFull} data-part="fill" aria-hidden="true">
          <Fill $percent={progress.percent} $full={isFull} />
        </Track>
      )}
      <Button type="button" aria-expanded={open} aria-label={label} onClick={() => setOpen(!open)}>
        <Text>{children}</Text>
        <Percent $full={isFull} $none={!progress}>
          {progress ? `${progress.percent}\u00A0%` : t('planProgress.new')}
        </Percent>
      </Button>
      {display === 'bars' && sets.length > 0 && (
        <Bars style={{ '--n': sets.length }} data-part="bars" aria-hidden="true">
          {sets.map((set, index) => (
            <Bar key={index} style={{ '--f': `${set.percent}%` }} />
          ))}
        </Bars>
      )}
      {next && <Next>{next}</Next>}
      <Collapse open={open}>
        <Detail>
          {sets.length === 0 ? (
            <p>{t('planProgress.notTrained')}</p>
          ) : (
            <>
              <p>
                {t('planProgress.lastTime')}:
                <SetList>
                  {sets.map((set, index) => (
                    <li key={index}>
                      {setText(set)}
                      <ScreenReaderOnly>{` (${t('planProgress.setPercent', { n: index + 1, percent: set.percent })})`}</ScreenReaderOnly>
                    </li>
                  ))}
                </SetList>
              </p>
              <p>{targetText}</p>
            </>
          )}
        </Detail>
      </Collapse>
    </Wrap>
  );
}

const fillIn = keyframes`
  from { transform: scaleX(0); }
  to { transform: none; }
`;

const Wrap = styled.div`
  position: relative;
  overflow: hidden;
  border-radius: inherit;
`;

// The area the fill may use: everything left of the number (all of it at 100 %).
const Track = styled.div`
  position: absolute;
  inset: 0 ${props => (props.$full ? '0' : `calc(${NUMBER_WIDTH} + ${space.md} + ${space.sm})`)} 0 0;
  pointer-events: none;
`;

const Fill = styled.div`
  width: ${props => props.$percent}%;
  height: 100%;
  background: linear-gradient(90deg, transparent, ${colors.accentSoft});
  border-right: ${props => (props.$full || props.$percent <= 0 ? '0' : `2px solid ${colors.accentLine}`)};
  transform-origin: left;
  animation: ${fillIn} 420ms cubic-bezier(0.2, 0.9, 0.2, 1) both;
`;

const Button = styled.button`
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: ${space.sm};
  width: 100%;
  min-height: ${sizes.touchTarget};
  padding: ${space.sm} ${space.md};
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
  &:focus-visible {
    outline: 3px solid ${colors.focus};
    outline-offset: -3px;
  }
`;

const Text = styled.span`
  display: block;
  min-width: 0;
`;

const Percent = styled.span`
  min-width: ${NUMBER_WIDTH};
  font-family: ${fonts.heading};
  font-size: 1.875rem;
  font-weight: ${fontWeights.display};
  font-variant-numeric: tabular-nums;
  line-height: 1;
  text-align: right;
  ${props =>
    props.$none &&
    css`
      color: ${colors.textMuted};
      font-family: ${fonts.body};
      font-size: ${fontSizes.body};
      font-weight: ${fontWeights.bold};
    `}
  ${props =>
    props.$full &&
    css`
      color: ${colors.link};
    `}
`;

const Bars = styled.div`
  position: relative;
  display: grid;
  grid-template-columns: repeat(var(--n), minmax(0, 1fr));
  gap: ${space.xs};
  padding: 0 ${space.md} ${space.sm};
`;

const Bar = styled.i`
  position: relative;
  height: 8px;
  border-radius: ${radii.pill};
  background-color: ${colors.line};
  overflow: hidden;
  &::after {
    content: '';
    position: absolute;
    inset: 0;
    width: var(--f);
    border-radius: ${radii.pill};
    background-color: ${colors.accent};
    transform-origin: left;
    animation: ${fillIn} 420ms cubic-bezier(0.2, 0.9, 0.2, 1) both;
  }
`;

const Next = styled.span`
  position: relative;
  display: inline-flex;
  align-items: center;
  min-height: 28px;
  margin: 0 ${space.md} ${space.sm};
  padding: 0 ${space.sm};
  border-radius: ${radii.small};
  background-color: ${colors.accentSoft};
  color: ${colors.text};
  font-size: ${fontSizes.caption};
  font-weight: ${fontWeights.bold};
`;

const Detail = styled.div`
  position: relative;
  display: grid;
  gap: ${space.xs};
  margin: 0 ${space.md} ${space.sm};
  padding-top: ${space.sm};
  border-top: 1px solid ${colors.line};
  color: ${colors.textMuted};
  font-size: ${fontSizes.caption};
  font-variant-numeric: tabular-nums;
`;

const SetList = styled.ul`
  display: inline;
  margin-left: ${space.xs};
  padding: 0;
  list-style: none;
  color: ${colors.text};
  font-weight: ${fontWeights.bold};
  li {
    display: inline;
  }
  li + li::before {
    content: ' · ';
    font-weight: ${fontWeights.regular};
  }
`;

const Average = styled.div`
  display: grid;
  justify-items: end;
  text-align: right;
  b {
    font-family: ${fonts.heading};
    font-size: 2.25rem;
    font-weight: ${fontWeights.display};
    font-variant-numeric: tabular-nums;
    line-height: 0.95;
  }
  small {
    color: ${colors.textMuted};
    font-size: 0.75rem;
    font-weight: ${fontWeights.bold};
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }
`;
