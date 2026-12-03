import { ACCENTS, DEFAULT_ACCENT, DEFAULT_THEME, THEMES, contrast, glassBackdrop, isValidAccent, mix, parseColor, themeColors, toHex, themeFonts, themeShadows } from './themes';
import { appearanceVariables } from './tokens';

// WCAG 2.2: 4.5:1 for text, 3:1 for borders of controls, focus rings and large text.
const TEXT = 4.5;
const UI = 3;

const ACCENT_SAMPLES = [...Object.keys(ACCENTS), '#FFFF00', '#00FFFF', '#7F7F7F', '#000000', '#FFFFFF', '#FF0000'];

function failures(theme, accent) {
  const c = themeColors(theme, accent);
  const glass = glassBackdrop(theme);
  const pairs = [
    ['text/background', c.text, c.background, TEXT],
    ['text/surface', c.text, c.surface, TEXT],
    ['text/surfaceMuted', c.text, c.surfaceMuted, TEXT],
    ['text/highlight', c.text, c.highlight, TEXT],
    ['text/glass', c.text, glass, TEXT],
    ['textMuted/background', c.textMuted, c.background, TEXT],
    ['textMuted/surface', c.textMuted, c.surface, TEXT],
    ['textMuted/glass', c.textMuted, glass, TEXT],
    ['link/background', c.link, c.background, TEXT],
    ['link/surface', c.link, c.surface, TEXT],
    ['link/highlight', c.link, c.highlight, TEXT],
    ['link/glass', c.link, glass, TEXT],
    ['onPrimary/primary', c.onPrimary, c.primary, TEXT],
    ['primary/surface (marker)', c.primary, c.surface, UI],
    ['primary/background (marker)', c.primary, c.background, UI],
    ['onPrimary/primaryHover', c.onPrimary, c.primaryHover, TEXT],
    ['onPrimary/primaryActive', c.onPrimary, c.primaryActive, TEXT],
    ['textMuted/surfaceMuted', c.textMuted, c.surfaceMuted, TEXT],
    ['border/surfaceMuted', c.border, c.surfaceMuted, UI],
    ['error/background', c.error, c.background, TEXT],
    ['error/surface', c.error, c.surface, TEXT],
    ['error/errorSurface', c.error, c.errorSurface, TEXT],
    ['hoverText/dark', c.hoverText, c.dark, TEXT],
    ['onSuccess/success', c.onSuccess, c.success, TEXT],
    ['border/surface', c.border, c.surface, UI],
    ['border/background', c.border, c.background, UI],
    ['focus/background', c.focus, c.background, UI],
    ['focus/surface', c.focus, c.surface, UI],
  ];
  return pairs
    .map(([name, a, b, need]) => [name, contrast(a, b), need])
    .filter(([, ratio, need]) => ratio < need)
    .map(([name, ratio]) => `${theme}/${accent} ${name} ${ratio.toFixed(2)}`);
}

describe('themes', () => {
  it.each(THEMES)('keeps WCAG contrast in the %s theme with every accent', theme => {
    expect(ACCENT_SAMPLES.flatMap(accent => failures(theme, accent))).toEqual([]);
  });

  it('accepts the presets and any hex color as accent', () => {
    expect(isValidAccent('pink')).toBe(true);
    expect(isValidAccent('#12ab34')).toBe(true);
    expect(isValidAccent('crimson')).toBe(false);
    expect(isValidAccent('#12ab3')).toBe(false);
  });

  it('uses V9 dark with the volt accent by default and keeps volt unchanged under dark text', () => {
    expect(DEFAULT_THEME).toBe('dark');
    expect(DEFAULT_ACCENT).toBe('volt');
    const c = themeColors();
    expect(c.background).toBe('#07080A');
    expect(c.primary).toBe('#D4FF3A');
    expect(c.onPrimary).toBe('#0A0A0B');
    expect(c.link).toBe('#D4FF3A');
    expect(contrast(c.onPrimary, c.primaryHover)).toBeGreaterThanOrEqual(TEXT);
    expect(contrast(c.onPrimary, c.primaryActive)).toBeGreaterThanOrEqual(TEXT);
    expect(themeColors('dark', 'blue').onPrimary).toBe('#FFFFFF');
  });

  it('mixes colors', () => {
    expect(mix('#000000', '#FFFFFF', 0.5)).toBe('#808080');
  });

  it('gives every theme the same tokens, so a new design only swaps values (E143)', () => {
    const keys = THEMES.map(theme => Object.keys(themeColors(theme)).sort());
    keys.forEach(list => expect(list).toEqual(keys[0]));
    THEMES.forEach(theme => expect(Object.keys(themeShadows(theme)).sort()).toEqual(['card', 'floating', 'navigation']));
    THEMES.forEach(theme => expect(typeof themeFonts(theme)).toBe('object'));
    expect(appearanceVariables('dark', 'blue')).toMatchObject({
      '--color-media': '#000000',
      '--shadow-floating': expect.any(String),
      '--font-heading': expect.stringContaining('Barlow Condensed'),
    });
  });

  it('keeps dark text on the translucent volt glass at 4.5:1 over the dark background', () => {
    const c = themeColors('dark', 'volt');
    const bg = parseColor(c.background);
    // Every stop of the gradient (rgba) blended over the background.
    const stops = [...c.primaryGlass.matchAll(/rgba\((\d+), (\d+), (\d+), ([\d.]+)\)/g)];
    expect(stops).toHaveLength(3);
    stops.forEach(([, r, g, b, a]) => {
      const blend = toHex({ r: r * a + bg.r * (1 - a), g: g * a + bg.g * (1 - a), b: b * a + bg.b * (1 - a) });
      expect(contrast(c.onPrimary, blend)).toBeGreaterThanOrEqual(4.5);
    });
  });
});
