import { useEffect, useRef, useState } from 'react';
import styled, { css, keyframes } from 'styled-components';
import AppIcon from './AppIcon';
import { useTestAssets } from '../../assets/testAssets';
import { duration, easing, prefersReducedMotion } from '../../styles/motion';

// A detail illustration (G20) with motion (E176):
//  - glides in when mounted (rise, staggered by the parent's --i),
//  - reacts to press / keyboard activation of the card or tile it sits in,
//  - `targetId`: optional extra image (only the red muscle region) laid exactly over
//    the main one; it pulses while `pulse` is true,
//  - `loopId`: optional video/animated WebP, played muted and looped only while
//    visible and without reduced motion; otherwise the still is shown.
// Without the extra files nothing changes. All motion is transform/opacity/filter.
export default function IllustrationMedia({ id, size, targetId = null, pulse = true, loopId = null, fallback = null, className }) {
  const { icons } = useTestAssets();
  const wrapRef = useRef(null);
  const [visible, setVisible] = useState(false);
  const url = icons?.[id];
  const targetUrl = targetId ? icons?.[targetId] : null;
  const loopUrl = loopId ? icons?.[loopId] : null;
  const isVideo = Boolean(loopUrl) && /\.(webm|mp4)(\?|#|$)/i.test(loopUrl);
  const playLoop = Boolean(loopUrl) && !prefersReducedMotion();

  // Press reaction on the surrounding link/button (pointer and keyboard).
  useEffect(() => {
    const wrap = wrapRef.current;
    const host = wrap?.closest('a, button');
    if (!host) return undefined;
    let timer = 0;
    const on = () => wrap.setAttribute('data-pressed', 'true');
    const off = () => wrap.removeAttribute('data-pressed');
    const key = event => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      on();
      clearTimeout(timer);
      timer = setTimeout(off, 220);
    };
    host.addEventListener('pointerdown', on);
    host.addEventListener('pointerup', off);
    host.addEventListener('pointercancel', off);
    host.addEventListener('pointerleave', off);
    host.addEventListener('keydown', key);
    return () => {
      clearTimeout(timer);
      host.removeEventListener('pointerdown', on);
      host.removeEventListener('pointerup', off);
      host.removeEventListener('pointercancel', off);
      host.removeEventListener('pointerleave', off);
      host.removeEventListener('keydown', key);
    };
  }, []);

  // Loops play only while on screen.
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!playLoop || !wrap || typeof IntersectionObserver !== 'function') return undefined;
    const observer = new IntersectionObserver(entries => setVisible(entries.some(entry => entry.isIntersecting)));
    observer.observe(wrap);
    return () => observer.disconnect();
  }, [playLoop, url]);

  if (!url) return fallback;

  const showVideo = playLoop && isVideo && visible;
  return (
    <Wrap ref={wrapRef} className={className} $size={size} data-illustration>
      <AppIcon id={id} size={size} fallback={fallback} />
      {playLoop && !isVideo && visible && <Layer src={loopUrl} alt="" aria-hidden="true" data-testid="illustration-loop" />}
      {showVideo && (
        <LoopVideo src={loopUrl} poster={url} muted loop autoPlay playsInline aria-hidden="true" tabIndex={-1} data-testid="illustration-loop" />
      )}
      {targetUrl && pulse && <Target src={targetUrl} alt="" aria-hidden="true" data-testid="target-pulse" />}
    </Wrap>
  );
}

const targetPulse = keyframes`
  0%, 100% { opacity: 0.55; filter: drop-shadow(0 0 2px rgba(255, 40, 40, 0.3)); }
  50% { opacity: 1; filter: drop-shadow(0 0 8px rgba(255, 40, 40, 0.75)); }
`;

const glideIn = keyframes`
  from { opacity: 0; transform: translateY(12px) scale(0.96); }
  to { opacity: 1; transform: none; }
`;

const Wrap = styled.span`
  position: relative;
  display: inline-block;
  flex-shrink: 0;
  width: ${props => props.$size};
  height: ${props => props.$size};
  animation: ${glideIn} ${duration.slow} ${easing.smooth} backwards;
  animation-delay: calc(var(--i, 0) * 35ms);
  transition: transform ${duration.base} ${easing.spring};
  &[data-pressed] {
    transform: translateY(-2px) scale(1.04) rotate(-1.5deg);
  }
  & > img:first-child {
    position: static;
    width: 100%;
    height: 100%;
  }
  @media (prefers-reduced-motion: reduce) {
    animation: none;
    transition: none;
    &[data-pressed] {
      transform: none;
    }
  }
`;

const overlay = css`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
  pointer-events: none;
`;

const Layer = styled.img`
  && {
    ${overlay}
  }
`;

const LoopVideo = styled.video`
  ${overlay}
`;

const Target = styled.img`
  && {
    ${overlay}
    animation: ${targetPulse} 2.4s ease-in-out infinite;
    @media (prefers-reduced-motion: reduce) {
      animation: none;
    }
  }
`;
