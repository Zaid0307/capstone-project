import { createGlobalStyle } from 'styled-components';
import {
  colors,
  cssVariableDeclarations,
  desktopQuery,
  navigationOffsetMobile,
  fonts,
  fontSizes,
  fontWeights,
  lineHeights,
} from './tokens';

export default createGlobalStyle`
  :root {
    ${cssVariableDeclarations()}
    --navigation-offset: ${navigationOffsetMobile};
  }
  @media ${desktopQuery} {
    :root {
      --navigation-offset: 0px;
    }
  }

  * {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }
  html {
    background-color: ${colors.background};
  }
  body {
    min-height: 100vh;
    background-color: ${colors.background};
    /* The dark theme (V10) has two very soft ambient glows (volt top left, cyan bottom right) so glass reads; light themes keep a soft light at the top right
       (backgroundRaised equals background in dark, so the gradient is invisible there). */
    background-image: ${colors.ambient};
    background-attachment: fixed;
    color: ${colors.text};
    font-family: ${fonts.body};
    font-size: ${fontSizes.body};
    line-height: ${lineHeights.body};
  }
  input, label, button, textarea, select {
    font: inherit;
    color: inherit;
  }
  h1, h2, h3, h4, h5 {
    font-family: ${fonts.heading};
    font-weight: ${fontWeights.display};
    line-height: ${lineHeights.heading};
    overflow-wrap: anywhere;
  }
  /* V9: display titles are uppercase with slight tracking. */
  h1, h2 {
    text-transform: uppercase;
    letter-spacing: 0.005em;
  }
  p, dd, dt, li {
    overflow-wrap: anywhere;
  }
  button:not(:disabled), select:not(:disabled), a {
    cursor: pointer;
  }

  /* Focus ring: 3px, 3px away from the element. The white ring fills the gap,
     so the focus stays visible on dark surfaces too. */
  :focus-visible {
    outline: 3px solid ${colors.focus};
    outline-offset: 3px;
    box-shadow: 0 0 0 3px ${colors.white};
  }

  /* Page change (View Transitions API): a short crossfade; back runs the other way. */
  ::view-transition-old(root),
  ::view-transition-new(root) {
    animation-duration: 200ms;
    animation-timing-function: cubic-bezier(0.2, 0.9, 0.2, 1);
  }
  ::view-transition-old(root) {
    animation-name: vt-out;
  }
  ::view-transition-new(root) {
    animation-name: vt-in;
  }
  html[data-nav='back']::view-transition-new(root) {
    animation-name: vt-in-back;
  }
  @keyframes vt-out { to { opacity: 0; } }
  @keyframes vt-in { from { opacity: 0; transform: translateY(12px); } }
  @keyframes vt-in-back { from { opacity: 0; transform: translateX(-16px); } }
  /* The active navigation pill keeps its own name, so it slides between items. */
  ::view-transition-group(nav-pill) {
    animation-duration: 260ms;
    animation-timing-function: cubic-bezier(0.34, 1.2, 0.64, 1);
  }

  @media (prefers-reduced-motion: reduce) {
    ::view-transition-group(*), ::view-transition-old(*), ::view-transition-new(*) {
      animation: none !important;
    }
    *, *::before, *::after {
      transition: none !important;
      animation: none !important;
      scroll-behavior: auto !important;
    }
  }
`;
