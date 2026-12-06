import { useEffect, useState } from 'react';
import styled, { keyframes } from 'styled-components';
import { duration, easing, prefersReducedMotion } from '../../styles/motion';
import { space } from '../../styles/tokens';

// Smooth expand / collapse (E160): the height grows through grid-template-rows
// 0fr -> 1fr plus a fade. The content is only in the DOM while it is open (and
// for the short exit animation); state and aria-expanded of the trigger are
// the caller's and change at once. Without animation (reduced motion, tests)
// the content disappears immediately.
const EXIT_MS = 200;

export default function Collapse({ open, children, ...rest }) {
  const [previous, setPrevious] = useState(open);
  const [leaving, setLeaving] = useState(false);
  if (open !== previous) {
    setPrevious(open);
    setLeaving(!open && !prefersReducedMotion());
  }
  useEffect(() => {
    if (!leaving) return undefined;
    const timer = setTimeout(() => setLeaving(false), EXIT_MS);
    return () => clearTimeout(timer);
  }, [leaving]);
  if (!open && !leaving) return null;
  return (
    <Wrap data-state={open ? 'open' : 'closing'} inert={open ? undefined : true} {...rest}>
      <Inner>{children}</Inner>
    </Wrap>
  );
}

const expand = keyframes`
  from { grid-template-rows: 0fr; opacity: 0; }
  to { grid-template-rows: 1fr; opacity: 1; }
`;
const collapse = keyframes`
  from { grid-template-rows: 1fr; opacity: 1; }
  to { grid-template-rows: 0fr; opacity: 0; }
`;
// Clip only while the height moves, so focus rings are not cut off afterwards.
const clip = keyframes`
  from, to { overflow: hidden; }
`;

const Wrap = styled.div`
  display: grid;
  grid-template-rows: 1fr;
  animation: ${expand} ${duration.base} ${easing.smooth} backwards;
  &[data-state='closing'] {
    animation: ${collapse} ${EXIT_MS}ms ${easing.exit} forwards;
  }
`;

const Inner = styled.div`
  display: grid;
  gap: ${space.md};
  min-height: 0;
  animation: ${clip} ${duration.base} linear;
  [data-state='closing'] > & {
    overflow: hidden;
    animation: none;
  }
`;
