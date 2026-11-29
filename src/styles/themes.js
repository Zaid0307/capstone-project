// Themes (surfaces) and accent colors. Every theme only redefines the values of
// the existing color tokens (see tokens.js), so all pages follow the choice.
// The accent can be one of the presets or any color; from it the colors that
// carry text (buttons, links) are derived so they keep WCAG contrast (AA).

export const THEMES = ['dark', 'light', 'white'];
export const DEFAULT_THEME = 'light';
export const ACCENTS = { blue: '#2458DD', pink: '#E83E8C', green: '#19B98A' };
export const DEFAULT_ACCENT = 'blue';

// ---- color math ---------------------------------------------------------

const clamp = value => Math.min(255, Math.max(0, Math.round(value)));

export function parseColor(value) {
  const hex = /^#?([0-9a-f]{6})$/i.exec(String(value).trim());
  if (!hex) return null;
  const number = parseInt(hex[1], 16);
  return { r: number >> 16, g: (number >> 8) & 255, b: number & 255 };
}

export const toHex = ({ r, g, b }) =>
  `#${[r, g, b].map(part => clamp(part).toString(16).padStart(2, '0')).join('')}`.toUpperCase();

export const mix = (from, to, amount) => {
  const a = parseColor(from);
  const b = parseColor(to);
  return toHex({ r: a.r + (b.r - a.r) * amount, g: a.g + (b.g - a.g) * amount, b: a.b + (b.b - a.b) * amount });
};

export function luminance(value) {
  const { r, g, b } = parseColor(value);
  const channel = part => {
    const c = part / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

export function contrast(a, b) {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (high + 0.05) / (low + 0.05);
}

// Moves a color towards white or black until it reaches the contrast against
// all given backgrounds.
function reachContrast(color, backgrounds, target, towards) {
  for (let step = 0; step <= 40; step += 1) {
    const candidate = mix(color, towards, step / 40);
    if (backgrounds.every(background => contrast(candidate, background) >= target)) return candidate;
  }
  return towards;
}

// Lightens a fill with white text until it also stands out 3:1 against the
// given surfaces, as long as white text on it keeps 4.5:1.
function uiContrastFill(fill, surfaces) {
  for (let step = 0; step <= 40; step += 1) {
    const candidate = mix(fill, '#FFFFFF', step / 40);
    if (contrast('#FFFFFF', candidate) < 4.5) break;
    if (surfaces.every(surface => contrast(candidate, surface) >= 3)) return candidate;
  }
  return fill;
}

export function isValidAccent(value) {
  return Object.hasOwn(ACCENTS, value) || Boolean(parseColor(value));
}

export const accentColor = accent => toHex(parseColor(ACCENTS[accent] ?? accent) ?? parseColor(ACCENTS[DEFAULT_ACCENT]));

// ---- surfaces -----------------------------------------------------------

// Values that are the same in every theme today but belong to the theme (E143),
// so a new design (e.g. V9) only swaps tokens: the dark media panel, the chart
// columns, the floating shadow and the fonts.
const SHARED = {
  media: '#142238',
  onMedia: '#FFFFFF',
  onMediaMuted: 'rgb(255 255 255 / 45%)',
  mediaEdge: 'rgb(255 255 255 / 90%)',
  mediaShade: 'rgb(20 34 56 / 85%)',
  overlay: 'rgba(0, 0, 0, 0.6)',
  chartCurrent: '#2458DD',
  chartPast: '#A7BCE8',
  shadowFloating: '0 12px 30px rgb(31 56 102 / 12%)',
  // Fonts: a theme may set its own heading font; the body font stays.
  fonts: {},
};

const SURFACES = {
  // Dark theme: navy variant (Figma page 1 of the test draft); flat cards.
  dark: {
    isDark: true,
    text: '#F3F6FF',
    textMuted: '#AABBD4',
    background: '#0B1220',
    backgroundRaised: '#0B1220',
    surface: '#151F35',
    surfaceMuted: '#18253B',
    border: '#7889A6',
    line: '#2B3C57',
    // Edge of small controls such as the settings button (Figma #304361).
    edge: '#304361',
    dark: '#233D69',
    hoverText: '#FFFFFF',
    error: '#FF8A98',
    errorSurface: '#3A1422',
    focus: '#9CC3FF',
    disabledText: '#8A97AE',
    disabledSurface: '#1C2A42',
    muscleOutline: '#AABBD4',
    success: '#7FE0B0',
    onSuccess: '#04261B',
    // V7 glass in dark: translucent navy, a fine light edge (audit 26.11.).
    glass: 'rgb(21 31 53 / 78%)',
    glassStrong: 'rgb(24 37 59 / 86%)',
    glassBorder: 'rgb(255 255 255 / 12%)',
    glassHighlight: 'rgb(255 255 255 / 6%)',
    shadowCard: 'none',
    shadowNavigation: '0 12px 32px rgb(0 0 0 / 40%)',
    glassSolid: '#131C31',
    ...SHARED,
  },
  // Light theme = Figma "V7 · Studio & Glass" (user choice 26.11): pale blue
  // background with a soft blue light, white glass cards, Manrope, blue #2458DD.
  light: {
    isDark: false,
    text: '#14243C',
    textMuted: '#53647C',
    background: '#EAF1FA',
    backgroundRaised: '#CFDDFB',
    surface: '#FFFFFF',
    surfaceMuted: '#F2F6FC',
    border: '#6E7F99',
    line: 'rgb(203 216 236 / 80%)',
    edge: 'rgb(203 216 236 / 90%)',
    dark: '#142238',
    hoverText: '#FFFFFF',
    error: '#B3263A',
    errorSurface: '#FFEEF0',
    focus: '#1F4FD1',
    disabledText: '#5A6880',
    disabledSurface: '#DCE5F2',
    muscleOutline: '#142238',
    success: '#0E7F5E',
    onSuccess: '#FFFFFF',
    glass: 'rgb(255 255 255 / 72%)',
    glassStrong: 'rgb(255 255 255 / 82%)',
    glassBorder: 'rgb(255 255 255 / 90%)',
    glassHighlight: 'rgb(255 255 255 / 28%)',
    shadowCard: 'none',
    shadowNavigation: '0 12px 30px rgb(31 56 102 / 12%)',
    glassSolid: '#F6F9FD',
    ...SHARED,
  },
  white: {
    isDark: false,
    text: '#111522',
    textMuted: '#4D5466',
    background: '#FFFFFF',
    backgroundRaised: '#FFFFFF',
    surface: '#F6F7FA',
    surfaceMuted: '#ECEEF3',
    border: '#6E7587',
    line: 'rgb(17 21 34 / 10%)',
    edge: 'rgb(17 21 34 / 16%)',
    dark: '#1C2030',
    hoverText: '#FFFFFF',
    error: '#B3263A',
    errorSurface: '#FFF0F2',
    focus: '#1F4FD1',
    disabledText: '#5C6377',
    disabledSurface: '#E6E8EE',
    muscleOutline: '#172B36',
    success: '#0E7F5E',
    onSuccess: '#FFFFFF',
    glass: 'rgb(246 247 250 / 72%)',
    glassStrong: 'rgb(255 255 255 / 86%)',
    glassBorder: 'rgb(17 21 34 / 10%)',
    glassHighlight: 'rgb(255 255 255 / 60%)',
    shadowCard: '0 6px 20px rgb(17 21 34 / 8%)',
    shadowNavigation: '0 8px 24px rgb(17 21 34 / 14%)',
    glassSolid: '#F8F9FB',
    ...SHARED,
  },
};

// All color token values for a theme and accent. Keys are the token names of
// tokens.color (existing names stay, new ones are added).
export function themeColors(theme = DEFAULT_THEME, accent = DEFAULT_ACCENT) {
  const surface = SURFACES[theme] ?? SURFACES[DEFAULT_THEME];
  const base = accentColor(accent);
  // A soft accent area that still carries normal text (e.g. a selected item).
  const highlight = mix(surface.surface, base, surface.isDark ? 0.28 : 0.14);
  const textBackgrounds = [surface.background, surface.surface, surface.surfaceMuted, surface.glassSolid, highlight];
  const towards = surface.isDark ? '#FFFFFF' : '#000000';
  // Filled buttons carry white text (Figma: #2357DB with white), so the fill is
  // darkened until white reaches AA. Text and links use `link`, lightened
  // against the surfaces where needed.
  const filled = reachContrast(base, ['#FFFFFF'], 4.5, '#000000');
  // As a border or marker of the selected state, the fill also needs 3:1
  // against the surfaces (WCAG 1.4.11). On dark surfaces it is lightened a
  // little where white text still keeps 4.5:1 (audit 26.11.).
  const primary = uiContrastFill(filled, [surface.surface, surface.background]);
  const onPrimary = '#FFFFFF';
  const link = reachContrast(base, textBackgrounds, 4.5, towards);
  const primaryHover = mix(primary, '#000000', 0.12);
  const primaryActive = mix(primary, '#000000', 0.22);
  const { isDark, glassSolid, shadowCard, shadowNavigation, shadowFloating, fonts, ...colors } = surface;
  return {
    ...colors,
    primary,
    link,
    primaryHover,
    primaryActive,
    onPrimary,
    secondary: surface.surfaceMuted,
    highlight,
    white: '#FFFFFF',
    muscleHighlight: '#F5A623',
    accent: base,
    accentSoft: `${base}38`,
    accentLine: `${link}99`,
    accentGlow: `${base}73`,
  };
}

export function themeShadows(theme = DEFAULT_THEME) {
  const surface = SURFACES[theme] ?? SURFACES[DEFAULT_THEME];
  return { card: surface.shadowCard, navigation: surface.shadowNavigation, floating: surface.shadowFloating };
}

// Fonts a theme sets differently from the defaults in tokens.js, e.g. { heading: "'Inter', sans-serif" }.
export function themeFonts(theme = DEFAULT_THEME) {
  return (SURFACES[theme] ?? SURFACES[DEFAULT_THEME]).fonts ?? {};
}

export const isDarkTheme = theme => (SURFACES[theme] ?? SURFACES[DEFAULT_THEME]).isDark;

// The solid color behind text on glass, for contrast checks.
export const glassBackdrop = theme => (SURFACES[theme] ?? SURFACES[DEFAULT_THEME]).glassSolid;
