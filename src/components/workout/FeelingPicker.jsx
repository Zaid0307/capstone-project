import { chipMotion, duration, easing, selectBounce } from '../../styles/motion';
import { useId, useRef } from 'react';
import styled from 'styled-components';
import { colors, fontSizes, fontWeights, sizes, space } from '../../styles/tokens';
import { glassSurface, primaryGlassSurface } from '../ui/glass';
import { useTranslation } from '../../i18n/LanguageContext';
import { FEELINGS } from '../../utils/workoutLog';

// "How was it?" 1–5 as a radio group: number with a word below, arrow keys move
// like native radio buttons. Choosing the selected value again clears it.
export default function FeelingPicker({ value, onChange }) {
  const { t } = useTranslation();
  const titleId = useId();
  const refs = useRef({});
  const focusable = value ?? FEELINGS[0];

  function handleKeyDown(event) {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const index = FEELINGS.indexOf(value ?? FEELINGS[0]);
    const next = FEELINGS[(index + step + FEELINGS.length) % FEELINGS.length];
    onChange(next);
    refs.current[next]?.focus();
  }

  return (
    <div>
      <Title id={titleId}>{t('workout.feeling.title')}</Title>
      <Group role="radiogroup" aria-labelledby={titleId} onKeyDown={handleKeyDown}>
        {FEELINGS.map(feeling => (
          <Choice
            key={feeling}
            ref={element => {
              refs.current[feeling] = element;
            }}
            type="button"
            role="radio"
            aria-checked={value === feeling}
            tabIndex={feeling === focusable ? 0 : -1}
            onClick={() => onChange(value === feeling ? null : feeling)}
          >
            <Disc>
              <b>{feeling}</b>
            </Disc>{' '}
            <small>{t(`workout.feeling.${feeling}`)}</small>
          </Choice>
        ))}
      </Group>
    </div>
  );
}

const Title = styled.h2`
  margin-bottom: ${space.sm};
  font-size: ${fontSizes.section};
`;

const Group = styled.div`
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: ${space.xs};
`;

// A round plate per value (V10): the number inside, the word below.
const Choice = styled.button`
  display: grid;
  justify-items: center;
  align-content: start;
  gap: ${space.xs};
  min-width: 0;
  min-height: ${sizes.touchTarget};
  padding: 0;
  border: 0;
  background: none;
  color: ${colors.text};
  line-height: 1.2;
  -webkit-tap-highlight-color: transparent;
  small {
    max-width: 100%;
    color: ${colors.textMuted};
    font-size: 0.75rem;
    overflow-wrap: anywhere;
  }
  &:focus-visible {
    outline: 3px solid ${colors.focus};
    outline-offset: 3px;
    border-radius: 16px;
  }
  &[aria-checked='true'] small {
    color: ${colors.text};
    font-weight: ${fontWeights.bold};
  }
`;

const Disc = styled.span`
  ${chipMotion}
  display: grid;
  place-items: center;
  width: 52px;
  height: 52px;
  border-radius: 50%;
  ${glassSurface}
  transition: transform 240ms ${easing.spring};
  b {
    font-size: ${fontSizes.lead};
    font-variant-numeric: tabular-nums;
  }
  button:active:not(:disabled) > & {
    transform: scale(0.94);
  }
  button[aria-checked='true'] > & {
    ${primaryGlassSurface}
    animation: ${selectBounce} ${duration.base} ${easing.spring};
  }
  @media (prefers-reduced-motion: reduce) {
    transition: none;
    animation: none !important;
  }
`;
