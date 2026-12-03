import { DEFAULT_ACCENT, DEFAULT_THEME, isDarkTheme, themeColors, themeFonts, themeShadows } from './themes';

// Design tokens: the one place for colors, fonts, sizes and spacing.
// Values from the design handoff (design-handoff/from-design/design-tokens-v1.json).
// GlobalStyles turns them into CSS variables, so a later theme (e.g. dark mode)
// only needs to redefine the variables.
// The color values depend on the chosen theme (dark, light, white) and accent;
// see themes.js. These are the defaults; applyAppearance() switches them.
const defaultColors = themeColors(DEFAULT_THEME, DEFAULT_ACCENT);
const defaultShadows = themeShadows(DEFAULT_THEME);

export const tokens = {
  // Existing names stay (all pages use them). New in E75: accent, accentSoft,
  // accentLine, accentGlow, backgroundRaised, line, success, onSuccess, glass,
  // glassStrong, glassBorder, glassHighlight.
  color: defaultColors,
  font: {
    // V9 (approved 29.11.): Inter for text, Barlow Condensed for display titles, in every theme.
    body: "'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    // Headings (h1–h5); a theme may set its own (E143).
    heading: "'Barlow Condensed', 'Arial Narrow', sans-serif",
    mono: 'ui-monospace, monospace',
  },
  fontSize: {
    caption: '0.875rem',
    body: '1rem',
    lead: '1.125rem',
    section: '1.25rem',
    title: '1.75rem',
    hero: '2.25rem',
  },
  lineHeight: {
    body: '1.5',
    heading: '1.2',
  },
  fontWeight: {
    regular: '400',
    medium: '600',
    bold: '700',
    // Display titles (V9): Barlow Condensed ExtraBold.
    display: '800',
  },
  space: {
    xs: '4px',
    sm: '8px',
    md: '12px',
    lg: '16px',
    xl: '24px',
    xxl: '32px',
    section: '48px',
  },
  radius: {
    small: '20px',
    large: '24px',
    xl: '32px',
    pill: '999px',
  },
  shadow: defaultShadows,
  // Glass surfaces: background blur behind cards and the floating navigation.
  effect: {
    glassBlur: '24px',
  },
  size: {
    touchTarget: '44px',
    inputHeight: '54px',
    navigationHeight: '70px',
    // The navigation floats: distance to the screen edges (sides, bottom).
    navigationInset: '14px',
    navigationGap: '24px',
    headerHeight: '56px',
    // Desktop (from 1024px): the navigation is a sidebar of this width.
    sidebarWidth: '217px',
    contentMax: '720px',
  },
  motion: {
    fast: '120ms',
    normal: '180ms',
  },
};

const kebab = name => name.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`);

// Maps a token group to CSS variable references, e.g. colors.text -> 'var(--color-text)'.
function cssVariables(group) {
  return Object.fromEntries(
    Object.keys(tokens[group]).map(name => [name, `var(--${group}-${kebab(name)})`])
  );
}

export const colors = cssVariables('color');
export const fonts = cssVariables('font');
export const fontSizes = cssVariables('fontSize');
export const lineHeights = cssVariables('lineHeight');
export const fontWeights = cssVariables('fontWeight');
export const space = cssVariables('space');
export const radii = cssVariables('radius');
export const shadows = cssVariables('shadow');
export const sizes = cssVariables('size');
export const motion = cssVariables('motion');
export const effects = cssVariables('effect');

// Room taken by the floating bottom navigation, including its gap to the
// screen edge and the safe area of phones with a home bar.
// On desktop the navigation is a sidebar, then the offset is 0 (see GlobalStyles).
export const navigationOffset = 'var(--navigation-offset)';
export const navigationOffsetMobile = `calc(${sizes.navigationHeight} + ${sizes.navigationGap} + env(safe-area-inset-bottom, 0px))`;

// From this width on, the app shows the sidebar instead of the bottom bar.
export const desktopQuery = '(min-width: 1024px)';

export function cssVariableDeclarations() {
  return Object.entries(tokens)
    .flatMap(([group, values]) =>
      Object.entries(values).map(([name, value]) => `--${group}-${kebab(name)}: ${value};`)
    )
    .join('\n');
}

// CSS variables of one theme and accent, e.g. { '--color-text': '#F2F5FF' }.
export function appearanceVariables(theme, accent) {
  const colorVariables = Object.entries(themeColors(theme, accent)).map(([name, value]) => [`--color-${kebab(name)}`, value]);
  const shadowVariables = Object.entries(themeShadows(theme)).map(([name, value]) => [`--shadow-${kebab(name)}`, value]);
  // Fonts: the theme's own, otherwise back to the defaults (switching themes resets them).
  const fontVariables = Object.entries({ ...tokens.font, ...themeFonts(theme) }).map(([name, value]) => [`--font-${kebab(name)}`, value]);
  return Object.fromEntries([...colorVariables, ...shadowVariables, ...fontVariables]);
}

// Switches the whole app to a theme and accent by redefining the variables.
export function applyAppearance(theme, accent, root = document.documentElement) {
  Object.entries(appearanceVariables(theme, accent)).forEach(([name, value]) => root.style.setProperty(name, value));
  root.dataset.theme = theme;
  root.style.colorScheme = isDarkTheme(theme) ? 'dark' : 'light';
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', themeColors(theme, accent).background);
}
