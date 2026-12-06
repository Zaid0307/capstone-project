import { useRef } from 'react';
import styled from 'styled-components';
import { MdCheck } from 'react-icons/md';
import { useTranslation } from '../../i18n/LanguageContext';
import { space } from '../../styles/tokens';
import PrimaryAction from '../ui/PrimaryAction';
import ScreenReaderOnly from '../ui/ScreenReaderOnly';
import AppIcon from '../ui/AppIcon';

// Taps on "Confirm set" closer together than this count as one (a double tap
// would otherwise confirm the next set too when no rest follows).
const DOUBLE_TAP_MS = 800;

// Main action of a running training (Figma V7 18-44): "Confirm set" for the next
// open set, full width. It stays at the bottom of the screen while scrolling,
// as the training shows every exercise one below the other.
// confirm: { setLabel, onConfirm, missing?, missingText? } or null when every set is
// done. With a missing value the button shows what to enter (and still reacts).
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
      <Action type="button" onClick={confirm.missing ? confirm.onConfirm : handleClick} aria-disabled={confirm.missing ? 'true' : undefined} $missing={Boolean(confirm.missing)}>
        <AppIcon id="action/check" size="26px" fallback={<MdCheck aria-hidden="true" size={26} />} />
        {confirm.missing ? confirm.missingText : t('workout.confirmSetButton')}
        <ScreenReaderOnly>{` (${confirm.setLabel})`}</ScreenReaderOnly>
      </Action>
    </Bar>
  );
}

// V10: the volt glass button, 64 high and full width.
const Action = styled(PrimaryAction)`
  min-height: 64px;
  border-radius: 24px;
  font-size: 1.125rem;
  ${props => props.$missing && 'outline: 2px dashed currentColor; outline-offset: -7px;'}
`;

const Bar = styled.div`
  position: sticky;
  bottom: ${space.lg};
  z-index: 4;
  display: grid;
`;
