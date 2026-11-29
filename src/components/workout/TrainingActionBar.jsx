import { useRef } from 'react';
import styled from 'styled-components';
import { useTranslation } from '../../i18n/LanguageContext';
import { colors, space } from '../../styles/tokens';
import PrimaryAction from '../ui/PrimaryAction';
import ScreenReaderOnly from '../ui/ScreenReaderOnly';

// Taps on "Confirm set" closer together than this count as one (a double tap
// would otherwise confirm the next set too when no rest follows).
const DOUBLE_TAP_MS = 800;

// Main action of a running training (Figma V7 18-44): "Confirm set" for the next
// open set, full width. It stays at the bottom of the screen while scrolling,
// as the training shows every exercise one below the other.
// confirm: { setLabel, onConfirm } or null when every set is done.
export default function TrainingActionBar({ confirm, now = () => Date.now() }) {
  const { t } = useTranslation();
  const lastTap = useRef(0);
  if (!confirm) return null;

  function handleClick() {
    const time = now();
    if (time - lastTap.current < DOUBLE_TAP_MS) return;
    lastTap.current = time;
    confirm.onConfirm();
  }

  return (
    <Bar>
      <PrimaryAction type="button" onClick={handleClick}>
        {t('workout.confirmSetButton')}
        <ScreenReaderOnly>{` (${confirm.setLabel})`}</ScreenReaderOnly>
      </PrimaryAction>
    </Bar>
  );
}

const Bar = styled.div`
  position: sticky;
  bottom: ${space.lg};
  z-index: 4;
  display: grid;
  border-radius: 20px;
  background-color: ${colors.background};
  box-shadow: 0 12px 30px rgb(31 56 102 / 12%);
`;
