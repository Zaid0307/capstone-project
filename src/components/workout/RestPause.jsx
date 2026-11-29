import styled from 'styled-components';
import { STEP_SECONDS } from '../../hooks/useRestTimer';
import { colors, fontWeights, radii, sizes, space } from '../../styles/tokens';
import { useTranslation } from '../../i18n/LanguageContext';
import ListRow from '../ui/ListRow';
import PrimaryAction from '../ui/PrimaryAction';

const clock = seconds => `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
const SIZE = 236;
const STROKE = 10;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

// Rest between sets (Figma V7 18-66): a large ring on a glass disc with the time
// left and "of 2 minutes", ±15 s, what comes next, "Keep training" (ends the
// rest) and the row "Finish training". The time is read out only at the start
// and at the end, not every second.
// next: text of the next set, or null when every set is done.
export default function RestPause({ timer, next, onContinue, onFinish }) {
  const { t } = useTranslation();
  const left = timer.duration > 0 ? timer.remaining / timer.duration : 0;
  const total =
    timer.duration < 60
      ? t('workout.pause.ofSeconds', { count: timer.duration })
      : timer.duration === 60
        ? t('workout.pause.ofMinute')
        : timer.duration % 60 === 0
          ? t('workout.pause.ofMinutes', { count: timer.duration / 60 })
          : t('workout.pause.ofSeconds', { count: timer.duration });

  return (
    <Wrapper>
      <Region role="region" aria-label={t('restTimer.label')}>
        <Disc>
          <svg viewBox={`0 0 ${SIZE} ${SIZE}`} aria-hidden="true">
            <circle className="track" cx={SIZE / 2} cy={SIZE / 2} r={RADIUS} />
            <circle
              className="bar"
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={RADIUS}
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={CIRCUMFERENCE * (1 - Math.min(1, Math.max(0, left)))}
            />
          </svg>
          <div aria-hidden="true">
            <b>{timer.isDone ? t('restTimer.done') : clock(timer.remaining)}</b>
            <span>{timer.isDone ? t('workout.pause.over') : total}</span>
          </div>
        </Disc>
        <Live aria-live="polite">
          {timer.isDone ? t('restTimer.doneAnnouncement') : t('restTimer.started', { time: clock(timer.duration) })}
        </Live>
        <Steps>
          <Step
            type="button"
            aria-label={t('restTimer.less', { seconds: STEP_SECONDS })}
            disabled={timer.isDone}
            onClick={() => timer.adjust(-1)}
          >
            −{STEP_SECONDS} s
          </Step>
          <Step type="button" aria-label={t('restTimer.more', { seconds: STEP_SECONDS })} onClick={() => timer.adjust(1)}>
            +{STEP_SECONDS} s
          </Step>
        </Steps>
      </Region>

      {next && <ListRow title={t('workout.pause.next')} description={next} />}

      <Actions>
        <PrimaryAction type="button" onClick={onContinue}>
          {t('workout.pause.continue')}
        </PrimaryAction>
        <ListRow
          title={t('workout.pause.finish')}
          description={t('workout.pause.finishText')}
          onClick={onFinish}
        />
      </Actions>
    </Wrapper>
  );
}

const Wrapper = styled.div`
  display: grid;
  gap: ${space.xl};
`;

const Region = styled.section`
  display: grid;
  justify-items: center;
  gap: ${space.lg};
`;

// Glass disc with the ring: blue arc on a light track.
const Disc = styled.div`
  position: relative;
  display: grid;
  place-items: center;
  width: 275px;
  max-width: 100%;
  aspect-ratio: 1;
  border: 1px solid ${colors.glassBorder};
  border-radius: 50%;
  background-color: ${colors.glass};
  box-shadow: 0 12px 30px rgb(31 56 102 / 12%);
  svg {
    width: ${SIZE}px;
    max-width: 86%;
    height: auto;
    transform: rotate(-90deg);
  }
  circle {
    fill: none;
    stroke-width: ${STROKE};
  }
  .track {
    stroke: ${colors.line};
  }
  .bar {
    stroke: ${colors.primary};
    stroke-linecap: round;
    transition: stroke-dashoffset 0.9s linear;
  }
  div {
    position: absolute;
    display: grid;
    justify-items: center;
    gap: ${space.xs};
  }
  b {
    font-size: 3.25rem;
    font-weight: ${fontWeights.bold};
    font-variant-numeric: tabular-nums;
    line-height: 1;
  }
  span {
    color: ${colors.textMuted};
    font-size: 0.8125rem;
  }
  @media (prefers-reduced-motion: reduce) {
    .bar {
      transition: none;
    }
  }
`;

const Live = styled.span`
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
`;

const Steps = styled.div`
  display: flex;
  gap: ${space.sm};
`;

const Step = styled.button`
  min-width: 64px;
  min-height: ${sizes.touchTarget};
  padding: 0 ${space.md};
  border: 1px solid ${colors.line};
  border-radius: ${radii.small};
  background-color: ${colors.glass};
  color: ${colors.text};
  font-weight: ${fontWeights.bold};
  font-variant-numeric: tabular-nums;
  &:disabled {
    opacity: 0.4;
  }
`;

const Actions = styled.div`
  display: grid;
  gap: ${space.md};
`;
