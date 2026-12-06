import { useEffect, useState } from 'react';
import styled, { keyframes } from 'styled-components';
import { easing, prefersReducedMotion } from '../../styles/motion';

// Exit animation for overlays (E165). Wrap the conditionally shown overlay:
// <Presence show={open}><Dialog /></Presence>. State changes at once; only the
// picture stays ~140 ms longer (fade + scale .98, inert, no clicks). Under
// prefers-reduced-motion and in jsdom (no matchMedia) it unmounts immediately.
export const EXIT_MS = 140;

export default function Presence({ show, children }) {
  const [kept, setKept] = useState(children);
  const [leaving, setLeaving] = useState(false);
  const [previous, setPrevious] = useState(show);
  if (show && kept !== children) setKept(children);
  if (show !== previous) {
    setPrevious(show);
    setLeaving(!show && !prefersReducedMotion());
  }
  useEffect(() => {
    if (!leaving) return undefined;
    const timer = setTimeout(() => setLeaving(false), EXIT_MS);
    return () => clearTimeout(timer);
  }, [leaving]);
  if (show) return children;
  if (!leaving) return null;
  return (
    <Leaving data-closing="" inert>
      {kept}
    </Leaving>
  );
}

const out = keyframes`
  from { opacity: 1; transform: none; }
  to { opacity: 0; transform: scale(0.98); }
`;

const Leaving = styled.div`
  display: contents;
  pointer-events: none;
  > * {
    animation: ${out} ${EXIT_MS}ms ${easing.exit} both !important;
  }
`;
