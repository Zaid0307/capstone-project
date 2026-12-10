import { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';
import IllustrationMedia from '../ui/IllustrationMedia';
import { colors, fontWeights, radii } from '../../styles/tokens';
import { prefersReducedMotion } from '../../styles/motion';
import { useTranslation } from '../../i18n/LanguageContext';

export const VIEW_HOLD_MS = 3500;

// Front and back view of a muscle group in one image slot (E177). Without reduced
// motion the views crossfade slowly (3.5 s each, 0.6 s fade) while the slot is on
// screen; a tap switches at once and stops the automatic switching for good.
// With reduced motion nothing switches by itself: the front stays and a small
// labelled button switches manually. Each view has its own target pulse.
export default function MuscleViewSwitcher({ name, size, frontId, backId, frontTargetId, backTargetId }) {
  const { t } = useTranslation();
  const ref = useRef(null);
  const reduced = prefersReducedMotion();
  const [view, setView] = useState('front');
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (reduced || !node || typeof IntersectionObserver !== 'function') return undefined;
    const observer = new IntersectionObserver(entries => setVisible(entries.some(entry => entry.isIntersecting)));
    observer.observe(node);
    return () => observer.disconnect();
  }, [reduced]);

  const auto = !reduced && visible && !paused;
  useEffect(() => {
    if (!auto) return undefined;
    const timer = setTimeout(() => setView(current => (current === 'front' ? 'back' : 'front')), VIEW_HOLD_MS);
    return () => clearTimeout(timer);
  }, [auto, view]);

  const toggle = event => {
    event.preventDefault();
    event.stopPropagation();
    setPaused(true);
    setView(current => (current === 'front' ? 'back' : 'front'));
  };

  const isBack = view === 'back';
  return (
    <Button
      ref={ref}
      type="button"
      $size={size}
      aria-pressed={isBack}
      aria-label={t(isBack ? 'muscleView.labelBack' : 'muscleView.labelFront', { name })}
      onClick={toggle}
    >
      <Layer $shown={!isBack} aria-hidden="true">
        <IllustrationMedia id={frontId} size={size} targetId={frontTargetId} pulse={!isBack} />
      </Layer>
      <Layer $shown={isBack} aria-hidden="true">
        <IllustrationMedia id={backId} size={size} targetId={backTargetId} pulse={isBack} />
      </Layer>
      <Dots aria-hidden="true">
        <Dot $on={!isBack} />
        <Dot $on={isBack} />
      </Dots>
      {reduced && <Pill aria-hidden="true">{t(isBack ? 'muscleView.back' : 'muscleView.front')}</Pill>}
    </Button>
  );
}

const Button = styled.button`
  position: relative;
  display: block;
  width: ${props => props.$size};
  height: ${props => props.$size};
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
`;

const Layer = styled.span`
  position: absolute;
  inset: 0;
  opacity: ${props => (props.$shown ? 1 : 0)};
  transition: opacity 0.6s ease;
  pointer-events: none;
  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

const Dots = styled.span`
  position: absolute;
  left: 50%;
  bottom: -2px;
  display: flex;
  gap: 4px;
  transform: translateX(-50%);
`;

const Dot = styled.span`
  width: 5px;
  height: 5px;
  border-radius: ${radii.pill};
  background: ${props => (props.$on ? colors.text : colors.line)};
  transition: background 0.3s ease;
`;

const Pill = styled.span`
  position: absolute;
  top: 0;
  right: 0;
  padding: 1px 6px;
  border-radius: ${radii.pill};
  background: ${colors.glass};
  color: ${colors.textMuted};
  font-size: 0.625rem;
  font-weight: ${fontWeights.bold};
`;
