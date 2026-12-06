import { overlayBackdrop, overlayPanel } from '../../styles/motion';
import { useEffect, useRef } from 'react';
import styled from 'styled-components';
import { MdPlayArrow } from 'react-icons/md';
import { STEP_SECONDS } from '../../hooks/useRestTimer';
import { colors, fonts, fontWeights, radii, space } from '../../styles/tokens';
import { useTranslation } from '../../i18n/LanguageContext';
import Button from '../ui/Button';
import PlateButton from '../ui/PlateButton';

const clock = seconds => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

// Rest between sets (V10): an overlay with blur over the training, the time left
// in huge type, a horizontal bar that drains, −15 / +15 plates and the volt
// button "Continue". The time is read out only at the start and at the
// end, not every second.
// next: text of the next set, or null when every set is done.
export default function RestPause({ timer, next, onContinue, onFinish }) {
  const { t } = useTranslation();
  const left = timer.duration > 0 ? timer.remaining / timer.duration : 0;
  const continueButton = useRef(null);
  useEffect(() => {
    continueButton.current?.focus();
  }, []);

  return (
    <Overlay>
      <Region role="region" aria-label={t('restTimer.label')}>
        {next && (
          <Upcoming>
            <span className="eyebrow">{t('workout.pause.next')}</span>
            <span>{next}</span>
          </Upcoming>
        )}
        <Time aria-hidden="true">{timer.isDone ? t('restTimer.done') : clock(timer.remaining)}</Time>
        <Live aria-live="polite">
          {timer.isDone ? t('restTimer.doneAnnouncement') : t('restTimer.started', { time: clock(timer.duration) })}
        </Live>
        <Drain aria-hidden="true">
          <i style={{ transform: `scaleX(${Math.min(1, Math.max(0, left))})` }} />
        </Drain>
        <Controls>
          <PlateButton
            $size="lg"
            aria-label={t('restTimer.less', { seconds: STEP_SECONDS })}
            disabled={timer.isDone}
            onClick={() => timer.adjust(-1)}
          >
            <b>−{STEP_SECONDS}</b>
          </PlateButton>
          <Continue ref={continueButton} type="button" onClick={onContinue}>
            <MdPlayArrow aria-hidden="true" />
            {t('workout.pause.continue')}
          </Continue>
          <PlateButton $size="lg" aria-label={t('restTimer.more', { seconds: STEP_SECONDS })} onClick={() => timer.adjust(1)}>
            <b>+{STEP_SECONDS}</b>
          </PlateButton>
        </Controls>
        <FinishLink type="button" onClick={onFinish}>
          {t('workout.pause.finish')}
        </FinishLink>
      </Region>
    </Overlay>
  );
}

const Overlay = styled.div`
  position: fixed;
  inset: 0;
  z-index: 50;
  display: grid;
  place-items: center;
  padding: ${space.xl} 24px;
  background-color: color-mix(in srgb, ${colors.background} 78%, transparent);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  ${overlayBackdrop}
`;

const Region = styled.section`
  ${overlayPanel}
  display: grid;
  justify-items: center;
  gap: 20px;
  width: min(100%, 420px);
`;

const Upcoming = styled.p`
  display: grid;
  justify-items: center;
  gap: 2px;
  color: ${colors.textMuted};
  text-align: center;
  .eyebrow {
    font-size: 0.75rem;
    font-weight: ${fontWeights.display};
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }
`;

const Time = styled.div`
  font-family: ${fonts.heading};
  font-size: clamp(5.5rem, 32vw, 7.5rem);
  font-weight: ${fontWeights.display};
  font-variant-numeric: tabular-nums;
  line-height: 0.9;
`;

const Live = styled.span`
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
`;

// The draining bar: it shrinks from the right.
const Drain = styled.div`
  width: 100%;
  height: 18px;
  overflow: hidden;
  border-radius: 9px;
  background-color: ${colors.line};
  i {
    display: block;
    height: 100%;
    border-radius: 9px;
    background: linear-gradient(90deg, ${colors.accentLine}, ${colors.accent});
    transform-origin: left;
    transition: transform 1s linear;
  }
  @media (prefers-reduced-motion: reduce) {
    i {
      transition: none;
    }
  }
`;

const Controls = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  b {
    font-family: ${fonts.heading};
    font-size: 1.375rem;
    font-weight: ${fontWeights.display};
  }
`;

const Continue = styled(Button)`
  min-height: 56px;
  padding: 0 ${space.xl};
`;

// Plain muted text link: no box, but a real button with a visible focus ring.
const FinishLink = styled.button`
  border: 0;
  border-radius: ${radii.small};
  background: none;
  min-height: 44px;
  padding: 0 ${space.md};
  color: ${colors.textMuted};
  font-weight: ${fontWeights.medium};
  text-decoration: underline;
  &:hover {
    color: ${colors.text};
  }
  &:focus-visible {
    outline: 3px solid ${colors.focus};
    outline-offset: 3px;
  }
`;
