import { useEffect, useRef, useState } from 'react';
import { css, keyframes } from 'styled-components';

// Motion system (E160). Every kind of action has its own, short animation:
//   page change   -> rise (fade + 12px) / slide back          (pageEnter, pageEnterBack)
//   lists, grids  -> staggered rise, 35 ms apart, max 10      (staggerIn + staggerStyle)
//   press         -> spring: squash, then overshoot back      (in glass.js `pressable`)
//   numbers       -> count-up (useCountUp) / digit roll       (Roll in components/ui/Roll.jsx)
//   progress      -> steps rise, tiles pop, plate stamp, check draws itself
//   expand        -> height 0fr -> 1fr + chevron turn         (components/ui/Collapse.jsx)
//   chips/toggles -> color crossfade + tiny bounce            (selectBounce)
//   overlays      -> backdrop blur + panel scale, exit faster (overlayBackdrop, overlayPanel)
// Only transform, opacity and stroke-dashoffset move (compositor-friendly).
// With prefers-reduced-motion: reduce, GlobalStyles switches all animations off, so
// elements are shown in their final state at once.

export const duration = { fast: '160ms', base: '240ms', slow: '420ms' };
export const easing = {
  smooth: 'cubic-bezier(0.2, 0.9, 0.2, 1)',
  spring: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
  exit: 'cubic-bezier(0.4, 0, 1, 1)',
};
export const STAGGER_MS = 35;
export const STAGGER_CAP = 10;

// ---- keyframes ----------------------------------------------------------

export const fadeIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

export const rise = keyframes`
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: none; }
`;

export const pageRise = keyframes`
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: none; }
`;

export const pageSlideBack = keyframes`
  from { opacity: 0; transform: translateX(-16px); }
  to { opacity: 1; transform: none; }
`;

export const pop = keyframes`
  0% { opacity: 0; transform: scale(0.6); }
  70% { opacity: 1; transform: scale(1.08); }
  100% { opacity: 1; transform: none; }
`;

// A step of the week stairs grows from its bottom edge.
export const growUp = keyframes`
  from { opacity: 0; transform: scaleY(0.2); }
  to { opacity: 1; transform: none; }
`;

// Set confirmed: the plate is stamped on (1.25 -> 1) with a short accent glow.
export const stamp = keyframes`
  0% { transform: scale(1.25); box-shadow: 0 0 0 0 var(--color-accent); }
  60% { box-shadow: 0 0 0 7px transparent; }
  100% { transform: none; box-shadow: 0 0 0 0 transparent; }
`;

// The check draws itself: the path has pathLength="1".
export const drawCheck = keyframes`
  from { stroke-dashoffset: 1; }
  to { stroke-dashoffset: 0; }
`;

// Tiny bounce on select (chips, segmented controls).
export const selectBounce = keyframes`
  0% { transform: scale(1); }
  40% { transform: scale(1.07); }
  100% { transform: scale(1); }
`;

// Digit roll: the new number arrives from below (up) or above (down).
export const rollUp = keyframes`
  from { opacity: 0; transform: translateY(45%); }
  to { opacity: 1; transform: none; }
`;
export const rollDown = keyframes`
  from { opacity: 0; transform: translateY(-45%); }
  to { opacity: 1; transform: none; }
`;

export const backdropIn = keyframes`
  from { opacity: 0; backdrop-filter: blur(0); -webkit-backdrop-filter: blur(0); }
`;
export const backdropOut = keyframes`
  from { opacity: 1; }
  to { opacity: 0; }
`;
export const panelIn = keyframes`
  from { opacity: 0; transform: scale(0.96); }
`;
export const panelOut = keyframes`
  from { opacity: 1; transform: none; }
  to { opacity: 0; transform: scale(0.96); }
`;

// ---- css helpers --------------------------------------------------------

export const enterRise = css`
  animation: ${rise} ${duration.base} ${easing.smooth} both;
`;

// Page content when a page opens; the direction is set on <html data-nav="back">
// by PageTransitions.
export const pageEnter = css`
  animation: ${pageRise} ${duration.base} ${easing.smooth} backwards;
  html[data-nav='back'] & {
    animation-name: ${pageSlideBack};
  }
  html[data-vt] & {
    animation: none;
  }
`;

// Staggered entrance of list items: rise, 35 ms per item (index in --i, cap 10).
// Only runs when the element is mounted, never on a re-render.
export const staggerIn = css`
  animation: ${rise} ${duration.base} ${easing.smooth} backwards;
  animation-delay: calc(var(--i, 0) * ${STAGGER_MS}ms);
`;
export const staggerPop = css`
  animation: ${pop} ${duration.slow} ${easing.spring} backwards;
  animation-delay: calc(var(--i, 0) * ${STAGGER_MS}ms);
`;
// Same stagger for the direct children of a list without touching the markup:
// `${staggerChildren()}` in the list's styles (cap 10, then all share the last delay).
export const staggerChildren = (child = '> li', animation = staggerIn) => css`
  & ${child} {
    ${animation}
  }
  ${Array.from({ length: STAGGER_CAP }, (_, index) => `& ${child}:nth-child(${index + 1}) { --i: ${index}; }`).join(' ')}
  & ${child}:nth-child(n + ${STAGGER_CAP + 1}) { --i: ${STAGGER_CAP - 1}; }
`;
export const staggerStyle = index => ({ '--i': Math.min(Math.max(index, 0), STAGGER_CAP - 1) });

// Overlays: blurred backdrop and a panel that scales in; leaving is faster.
// Components with a data-closing attribute play the exit before they unmount.
export const overlayBackdrop = css`
  animation: ${backdropIn} ${duration.base} ${easing.smooth} backwards;
  &[data-closing] {
    animation: ${backdropOut} ${duration.fast} ${easing.exit} both;
  }
`;
export const overlayPanel = css`
  animation: ${panelIn} ${duration.base} ${easing.smooth} backwards;
  &[data-closing] {
    animation: ${panelOut} 120ms ${easing.exit} both;
  }
`;

// Color crossfade for chips and toggles; the bounce plays when one becomes selected.
export const chipMotion = css`
  transition: background-color ${duration.fast} ease, color ${duration.fast} ease, border-color ${duration.fast} ease;
  &[aria-pressed='true'],
  &[aria-selected='true'],
  &[aria-checked='true'],
  &[data-selected='true'] {
    animation: ${selectBounce} ${duration.base} ${easing.spring};
  }
`;

// ---- count-up -----------------------------------------------------------

function canAnimate() {
  if (typeof window === 'undefined') return false;
  if (typeof window.matchMedia !== 'function' || typeof window.requestAnimationFrame !== 'function') return false;
  return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function prefersReducedMotion() {
  return !canAnimate();
}

const decimalsOf = value => (String(value).split('.')[1] ?? '').length;

// Counts from the shown number to `value` in ~600 ms (ease-out). Without
// matchMedia / requestAnimationFrame (tests) or with reduced motion it returns
// `value` at once. Put the final value into an aria-label so screen readers
// never hear the intermediate numbers.
export function useCountUp(value, durationMs = 600) {
  const animate = canAnimate();
  const [shown, setShown] = useState(animate ? 0 : value);
  const lastShown = useRef(shown);
  useEffect(() => {
    if (!animate || typeof value !== 'number' || !Number.isFinite(value)) return undefined;
    const decimals = decimalsOf(value);
    const factor = 10 ** decimals;
    const from = lastShown.current;
    const start = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      const progress = Math.min(1, (now - start) / durationMs);
      const eased = 1 - (1 - progress) ** 3;
      const next = progress >= 1 ? value : Math.round((from + (value - from) * eased) * factor) / factor;
      lastShown.current = next;
      setShown(next);
      if (progress < 1) frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [value, animate, durationMs]);
  return animate && typeof value === 'number' ? shown : value;
}
