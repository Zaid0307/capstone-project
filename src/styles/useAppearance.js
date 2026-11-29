import { useLayoutEffect } from 'react';
import { useLocalStorage } from 'usehooks-ts';
import { DEFAULT_ACCENT, DEFAULT_THEME, THEMES, isValidAccent } from './themes';
import { applyAppearance } from './tokens';

export const THEME_KEY = 'theme';
export const ACCENT_KEY = 'accent';

const validTheme = value => (THEMES.includes(value) ? value : DEFAULT_THEME);
const validAccent = value => (isValidAccent(value) ? value : DEFAULT_ACCENT);

// Theme (dark, light, white) and accent (preset name or "#RRGGBB"), remembered
// on this device. With an account they are also kept in the profile (ProfileSync).
export default function useAppearance() {
  const [theme, setTheme] = useLocalStorage(THEME_KEY, DEFAULT_THEME);
  const [accent, setAccent] = useLocalStorage(ACCENT_KEY, DEFAULT_ACCENT);
  return { theme: validTheme(theme), accent: validAccent(accent), setTheme, setAccent };
}

// Reads the stored choice before React starts, so the first paint has the right colors.
export function readStoredAppearance(storage = window.localStorage) {
  const read = key => {
    try {
      return JSON.parse(storage.getItem(key));
    } catch {
      return null;
    }
  };
  return { theme: validTheme(read(THEME_KEY)), accent: validAccent(read(ACCENT_KEY)) };
}

// Applies the current choice to the whole page; renders nothing.
export function AppearanceApplier() {
  const { theme, accent } = useAppearance();
  useLayoutEffect(() => {
    applyAppearance(theme, accent);
  }, [theme, accent]);
  return null;
}
