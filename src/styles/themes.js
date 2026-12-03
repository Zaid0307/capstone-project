// Themes (surfaces) and accent colors. Every theme only redefines the values of
// the existing color tokens (see tokens.js), so all pages follow the choice.
// The accent can be one of the presets or any color; from it the colors that
// carry text (buttons, links) are derived so they keep WCAG contrast (AA).

export const THEMES = ['dark', 'light', 'white'];
export const DEFAULT_THEME = 'dark';
// V9 (approved 29.11.): volt is the default; orange and red are the V9 variants B and C.
export const ACCENTS = { volt: '#D4FF3A', orange: '#FF6A1F', red: '#FF2D55', blue: '#2458DD', pink: '#E83E8C', green: '#19B98A' };
export const DEFAULT_ACCENT = 'volt';

// Dark text on bright accent fills (V9: black on volt).
const ON_BRIGHT = '#0A0A0B';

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
  // Fonts: a theme may set its own fonts (V9 fonts are the defaults in tokens.js).
  fonts: {},
};

const SURFACES = {
  // Dark theme = V9 variant A (approved 29.11.): flat black, Apple x Nike.
  dark: {
    isDark: true,
    text: '#F5F5F7',
    textMuted: '#A1A1A8',
    background: '#07080A',
    backgroundRaised: '#07080A',
    surface: '#141518',
    surfaceMuted: '#1C1D21',
    surfaceStrong: '#26272C',
    // Border of form controls: 3:1 against the surfaces (WCAG 1.4.11).
    border: '#80828B',
    line: 'rgba(255, 255, 255, 0.08)',
    // Edge of small controls such as the settings button (V9 --edge).
    edge: 'rgba(255, 255, 255, 0.34)',
    dark: '#26272C',
    hoverText: '#FFFFFF',
    error: '#FF6B7D',
    errorSurface: '#34111A',
    focus: '#D4FF3A',
    disabledText: '#8A8B93',
    disabledSurface: '#1C1D21',
    muscleOutline: '#A1A1A8',
    success: '#3CE36B',
    onSuccess: '#04210D',
    warn: '#FFB020',
    // V9: glass only for floating layers (navigation, sheets).
    glass: 'rgb(20 21 24 / 82%)',
    glassStrong: 'rgb(28 29 33 / 90%)',
    glassBorder: 'rgb(255 255 255 / 8%)',
    glassHighlight: 'rgb(255 255 255 / 4%)',
    shadowCard: 'none',
    shadowNavigation: '0 12px 32px rgb(0 0 0 / 60%)',
    glassSolid: '#141518',
    // V10 "Kinetik-Glas": everything tappable is glass, content sits on calm panels.
    glassGradient: 'linear-gradient(180deg, rgba(255,255,255,.065), rgba(255,255,255,.018))',
    glassEdge: 'rgba(255, 255, 255, 0.10)',
    glassRim: 'rgba(255, 255, 255, 0.18)',
    panel: 'rgba(18, 19, 23, 0.72)',
    plateRing: 'rgba(255, 255, 255, 0.14)',
    sheen: 'rgba(255, 255, 255, 0.07)',
    sheenStrong: 'rgba(255, 255, 255, 0.28)',
    shadowGlass: 'inset 0 1px 0 rgba(255,255,255,.18), 0 12px 32px rgba(0,0,0,.35)',
    ...SHARED,
    media: '#000000',
    mediaShade: 'rgb(10 10 11 / 85%)',
    chartPast: '#3A3B42',
    shadowFloating: '0 12px 32px rgb(0 0 0 / 60%)',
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
    surfaceStrong: '#E6EDF8',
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
    warn: '#B26A00',
    glass: 'rgb(255 255 255 / 72%)',
    glassStrong: 'rgb(255 255 255 / 82%)',
    glassBorder: 'rgb(255 255 255 / 90%)',
    glassHighlight: 'rgb(255 255 255 / 28%)',
    shadowCard: 'none',
    shadowNavigation: '0 12px 30px rgb(31 56 102 / 12%)',
    glassSolid: '#F6F9FD',
    glassGradient: 'linear-gradient(180deg, rgba(255,255,255,.82), rgba(255,255,255,.6))',
    glassEdge: 'rgb(203 216 236 / 90%)',
    glassRim: 'rgba(255, 255, 255, 0.9)',
    panel: 'rgb(255 255 255 / 72%)',
    plateRing: 'rgb(20 36 60 / 14%)',
    sheen: 'rgba(255, 255, 255, 0.5)',
    sheenStrong: 'rgba(255, 255, 255, 0.5)',
    shadowGlass: 'inset 0 1px 0 rgba(255,255,255,.9), 0 8px 24px rgba(31,56,102,.10)',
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
    surfaceStrong: '#E0E3EA',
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
    warn: '#B26A00',
    glass: 'rgb(246 247 250 / 72%)',
    glassStrong: 'rgb(255 255 255 / 86%)',
    glassBorder: 'rgb(17 21 34 / 10%)',
    glassHighlight: 'rgb(255 255 255 / 60%)',
    shadowCard: '0 6px 20px rgb(17 21 34 / 8%)',
    shadowNavigation: '0 8px 24px rgb(17 21 34 / 14%)',
    glassSolid: '#F8F9FB',
    glassGradient: 'linear-gradient(180deg, rgba(255,255,255,.95), rgba(246,247,250,.8))',
    glassEdge: 'rgb(17 21 34 / 12%)',
    glassRim: 'rgba(255, 255, 255, 1)',
    panel: 'rgb(246 247 250 / 80%)',
    plateRing: 'rgb(17 21 34 / 14%)',
    sheen: 'rgba(255, 255, 255, 0.6)',
    sheenStrong: 'rgba(255, 255, 255, 0.6)',
    shadowGlass: 'inset 0 1px 0 rgba(255,255,255,1), 0 6px 20px rgba(17,21,34,.08)',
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
  // Bright accents (volt, orange) carry near-black text and stay unchanged on
  // the fill (V9). Otherwise the fill carries white text (Figma: #2357DB), so
  // it is darkened until white reaches AA. Text and links use `link`,
  // lightened or darkened against the surfaces where needed.
  const brightFill =
    contrast(ON_BRIGHT, base) >= 4.5 && [surface.surface, surface.background].every(area => contrast(base, area) >= 3);
  let primary;
  if (brightFill) {
    primary = base;
  } else {
    const filled = reachContrast(base, ['#FFFFFF'], 4.5, '#000000');
    // As a border or marker of the selected state, the fill also needs 3:1
    // against the surfaces (WCAG 1.4.11); lightened where white text keeps 4.5:1.
    primary = uiContrastFill(filled, [surface.surface, surface.background]);
  }
  const onPrimary = brightFill ? ON_BRIGHT : '#FFFFFF';
  const link = reachContrast(base, textBackgrounds, 4.5, towards);
  // Hover/active keep the text contrast: bright fills get lighter on hover and
  // are darkened on press only as far as the dark text keeps 4.5:1; white-text
  // fills get darker.
  const primaryHover = brightFill ? mix(primary, '#FFFFFF', 0.1) : mix(primary, '#000000', 0.12);
  let primaryActive = mix(primary, '#000000', 0.22);
  if (brightFill) {
    primaryActive = primary;
    for (let step = 1; step <= 18; step += 1) {
      const candidate = mix(primary, '#000000', step / 100);
      if (contrast(ON_BRIGHT, candidate) < 4.5) break;
      primaryActive = candidate;
    }
  }
  // Primary action as translucent glass (V10). Bright accents on dark get the
  // glass look (alpha .74-.86 over the near-black background); other cases stay opaque.
  const glassy = brightFill && surface.isDark;
  const alpha = amount => (glassy ? amount : 1);
  const rgb = value => {
    const { r, g, b } = parseColor(value);
    return `${r}, ${g}, ${b}`;
  };
  const primaryGlass = `linear-gradient(180deg, rgba(${rgb(mix(primary, '#FFFFFF', 0.45))}, ${alpha(0.86)}), rgba(${rgb(mix(primary, '#FFFFFF', 0.1))}, ${alpha(0.74)}) 55%, rgba(${rgb(mix(primary, '#000000', 0.1))}, ${alpha(0.8)}))`;
  const primaryGlassShadow = glassy
    ? `inset 0 1px 0 rgba(255,255,255,.65), inset 0 -3px 8px rgba(60,80,0,.20), 0 10px 30px rgba(${rgb(primary)}, .22), 0 0 0 1px rgba(${rgb(primary)}, .45)`
    : 'inset 0 1px 0 rgba(255,255,255,.35), 0 6px 16px rgb(0 0 0 / 18%)';
  const { isDark, glassSolid, shadowCard, shadowNavigation, shadowFloating, fonts, ...colors } = surface;
  return {
    ...colors,
    primary,
    link,
    primaryHover,
    primaryActive,
    primaryGlass,
    primaryGlassShadow,
    ambient: surface.isDark
      ? `radial-gradient(120% 60% at 0% 0%, rgba(${rgb(base)}, .10), transparent 60%), radial-gradient(90% 50% at 100% 100%, rgba(52, 220, 255, .10), transparent 60%)`
      : `radial-gradient(70% 45% at 90% 0%, ${surface.backgroundRaised} 0%, ${surface.background} 75%)`,
    onPrimary,
    secondary: surface.surfaceMuted,
    highlight,
    white: '#FFFFFF',
    muscleHighlight: '#F5A623',
    accent: base,
    ...(surface.isDark ? { chartCurrent: base } : {}),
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
