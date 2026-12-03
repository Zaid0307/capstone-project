import { css, keyframes } from 'styled-components';
import { colors, effects, motion, shadows } from '../../styles/tokens';

// Surfaces of the Figma page "V7 · Studio & Glass" as shared style blocks.

// Cards: white glass (72 %), white edge (90 %), no shadow.
export const glassCard = css`
  border: 1px solid ${colors.glassBorder};
  background-color: ${colors.glass};
`;

// Floating layers (navigation, profile button, profile menu): stronger glass
// with background blur and a soft shadow.
export const floatingGlass = css`
  border: 1px solid ${colors.glassBorder};
  background-color: ${colors.glassStrong};
  box-shadow: ${shadows.navigation};
  backdrop-filter: blur(${effects.glassBlur});
  -webkit-backdrop-filter: blur(${effects.glassBlur});
  /* Less transparency wanted: a solid surface, which is also cheaper to draw. */
  @media (prefers-reduced-transparency: reduce) {
    background-color: ${colors.surface};
    backdrop-filter: none;
    -webkit-backdrop-filter: none;
  }
`;

// ---- V10 "Kinetik-Glas" -------------------------------------------------
// Everything tappable is glass; content sits on calm panels.

// Content surface: a calm dark panel (no blur, no reflection).
export const panelSurface = css`
  border: 1px solid ${colors.line};
  background-color: ${colors.panel};
`;

// Tappable glass: translucent gradient, light top edge, blur.
export const glassSurface = css`
  border: 1px solid ${colors.glassEdge};
  background: ${colors.glassGradient};
  box-shadow: ${colors.shadowGlass};
  backdrop-filter: blur(22px) saturate(160%);
  -webkit-backdrop-filter: blur(22px) saturate(160%);
  @media (prefers-reduced-transparency: reduce) {
    background: ${colors.surfaceMuted};
    backdrop-filter: none;
    -webkit-backdrop-filter: none;
  }
`;

// Translucent volt glass for the primary action (text stays dark, see themes.test.js).
export const primaryGlassSurface = css`
  border: 0;
  background: ${colors.primaryGlass};
  box-shadow: ${colors.primaryGlassShadow};
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  color: ${colors.onPrimary};
`;

export const sheenKeyframes = keyframes`
  0%, 70% { left: -70%; }
  100% { left: 140%; }
`;

// Very slow, very faint light reflection that wanders over a tappable surface.
// Every element gets its own rhythm (9-14 s) without JavaScript: siblings are
// staggered by nth-child (negative delays, so they are mid-way from the start).
// `strong` is only for the primary button and the active navigation item.
// A component can override --sheen-t / --sheen-d.
export const sheen = (strong = false) => css`
  position: relative;
  overflow: hidden;
  isolation: isolate;
  &::after {
    content: '';
    position: absolute;
    top: -50%;
    bottom: -50%;
    left: -70%;
    width: 45%;
    z-index: 0;
    pointer-events: none;
    transform: skewX(-22deg);
    background: linear-gradient(90deg, transparent, ${strong ? colors.sheenStrong : colors.sheen}, transparent);
    animation: ${sheenKeyframes} var(--sheen-t, 11s) ease-in-out var(--sheen-d, 0s) infinite;
  }
  &:nth-child(5n + 1) { --sheen-t: 11s; --sheen-d: 0s; }
  &:nth-child(5n + 2) { --sheen-t: 13s; --sheen-d: -4s; }
  &:nth-child(5n + 3) { --sheen-t: 9s; --sheen-d: -7s; }
  &:nth-child(5n + 4) { --sheen-t: 14s; --sheen-d: -2s; }
  &:nth-child(5n) { --sheen-t: 12s; --sheen-d: -9s; }
  @media (prefers-reduced-motion: reduce) {
    &::after {
      animation: none;
      display: none;
    }
  }
`;

// Press feedback and visible focus shared by all glass controls.
export const pressable = css`
  transition: transform ${motion.normal} cubic-bezier(0.2, 0.9, 0.2, 1), filter ${motion.normal}, box-shadow ${motion.normal},
    background-color ${motion.fast};
  -webkit-tap-highlight-color: transparent;
  &:active:not(:disabled) {
    transform: scale(0.95);
    filter: brightness(1.15);
  }
  &:focus-visible {
    outline: 3px solid ${colors.focus};
    outline-offset: 3px;
  }
  @media (prefers-reduced-motion: reduce) {
    transition: none;
    &:active:not(:disabled) {
      transform: none;
    }
  }
`;
