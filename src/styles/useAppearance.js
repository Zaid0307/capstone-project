import { useCallback, useLayoutEffect } from 'react';
import { useLocalStorage } from 'usehooks-ts';
import { DEFAULT_ACCENT, DEFAULT_THEME, THEMES, isValidAccent } from './themes';
import { applyAppearance } from './tokens';

export const THEME_KEY = 'theme';
export const ACCENT_KEY = 'accent';

const validTheme = value => (THEMES.includes(value) ? value : DEFAULT_THEME);
const validAccent = value => (isValidAccent(value) ? value : DEFAULT_ACCENT);

// Set once the old defaults (light + blue) were replaced or the look was chosen on purpose.
export const APPEARANCE_FLAG_KEY = 'appearanceV10';

const readKey = (storage, key) => {
  try {
    return JSON.parse(storage.getItem(key));
  } catch {
    return null;
  }
};
const writeKey = (storage, key, value) => {
  try {
    storage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage not available: the migration then simply runs again next time.
  }
};

export const isAppearanceMigrated = (storage = window.localStorage) => readKey(storage, APPEARANCE_FLAG_KEY) === true;
export const markAppearanceMigrated = (storage = window.localStorage) => writeKey(storage, APPEARANCE_FLAG_KEY, true);

// Earlier versions stored their defaults (light + blue) in the device and the account.
// Once, that pair becomes the current default look; anything else is left alone.
// The flag is only set for values from the account: the device values are replaced
// without it, so the account's old pair is still migrated after signing in.
export function migrateOldAppearance({ theme, accent }, storage = window.localStorage, { mark = true } = {}) {
  if (isAppearanceMigrated(storage) || theme !== 'light' || accent !== 'blue') return { theme, accent, migrated: false };
  if (mark) markAppearanceMigrated(storage);
  return { theme: DEFAULT_THEME, accent: DEFAULT_ACCENT, migrated: true };
}

// Theme (dark, light, white) and accent (preset name or "#RRGGBB"), remembered
// on this device. With an account they are also kept in the profile (ProfileSync).
// setTheme/setAccent are deliberate choices (they settle the migration);
// setStoredTheme/setStoredAccent only take over values (ProfileSync).
export default function useAppearance() {
  const [theme, setStoredTheme] = useLocalStorage(THEME_KEY, DEFAULT_THEME);
  const [accent, setStoredAccent] = useLocalStorage(ACCENT_KEY, DEFAULT_ACCENT);
  const setTheme = useCallback(
    value => {
      markAppearanceMigrated();
      setStoredTheme(value);
    },
    [setStoredTheme]
  );
  const setAccent = useCallback(
    value => {
      markAppearanceMigrated();
      setStoredAccent(value);
    },
    [setStoredAccent]
  );
  return { theme: validTheme(theme), accent: validAccent(accent), setTheme, setAccent, setStoredTheme, setStoredAccent };
}

// Reads the stored choice before React starts, so the first paint has the right colors.
// The old default pair is migrated here (and written back) before anything is shown.
export function readStoredAppearance(storage = window.localStorage) {
  const stored = { theme: validTheme(readKey(storage, THEME_KEY)), accent: validAccent(readKey(storage, ACCENT_KEY)) };
  const { theme, accent, migrated } = migrateOldAppearance(stored, storage, { mark: false });
  if (migrated) {
    writeKey(storage, THEME_KEY, theme);
    writeKey(storage, ACCENT_KEY, accent);
  }
  return { theme, accent };
}

// Applies the current choice to the whole page; renders nothing.
export function AppearanceApplier() {
  const { theme, accent } = useAppearance();
  useLayoutEffect(() => {
    applyAppearance(theme, accent);
  }, [theme, accent]);
  return null;
}
