import { useEffect, useRef } from 'react';
import { useAuth } from './AuthContext';
import { loadProfileSettings, saveProfileSettings } from './profileSettings';
import { useTranslation } from '../i18n/LanguageContext';
import useFigure from '../hooks/useFigure';
import useAppearance, { markAppearanceMigrated, migrateOldAppearance } from '../styles/useAppearance';
import useDisplayName from '../storage/useDisplayName';

const NAMES = ['language', 'figure', 'theme', 'accent', 'displayName'];
const sameSettings = (a, b) => NAMES.every(name => a[name] === b[name]);

// Keeps language, figure, theme, accent and the display name in the account while someone is
// signed in. On sign-in, the settings from the account are taken over; an
// account that never stored settings gets the ones from this device. Later
// changes are saved to the account. Without an account, the settings stay on
// this device only. Renders nothing; failures are only logged.
export default function ProfileSync() {
  const { client, user } = useAuth();
  const { language, setLanguage } = useTranslation();
  const [figure, setFigure] = useFigure();
  const { theme, accent, setStoredTheme: setTheme, setStoredAccent: setAccent } = useAppearance();
  const [displayName, setDisplayName] = useDisplayName();
  const userId = user?.id ?? null;
  // The settings as last known in the account, per user.
  const synced = useRef(null);
  // The current device settings, for the sign-in step that runs asynchronously.
  const local = useRef({ language, figure, theme, accent, displayName });
  useEffect(() => {
    local.current = { language, figure, theme, accent, displayName };
  }, [language, figure, theme, accent, displayName]);

  useEffect(() => {
    synced.current = null;
    if (!client || !userId) return undefined;
    let isCurrent = true;
    const setters = { language: setLanguage, figure: setFigure, theme: setTheme, accent: setAccent, displayName: setDisplayName };
    loadProfileSettings(client, userId)
      .then(async remote => {
        if (!isCurrent) return;
        const { supportsAppearance } = remote;
        if (remote.isUntouched) {
          const settings = local.current;
          await saveProfileSettings(client, userId, settings, { supportsAppearance });
          if (isCurrent) synced.current = { userId, supportsAppearance, ...settings };
          return;
        }
        const settings = Object.fromEntries(NAMES.map(name => [name, remote[name] ?? local.current[name]]));
        // The old default look (light + blue) in the account is replaced once and written back.
        const { theme: nextTheme, accent: nextAccent, migrated } = migrateOldAppearance(settings, window.localStorage, { mark: false });
        if (migrated) {
          settings.theme = nextTheme;
          settings.accent = nextAccent;
          // The flag is only set once the account holds the new look; otherwise it is retried next time.
          try {
            await saveProfileSettings(client, userId, settings, { supportsAppearance });
            markAppearanceMigrated();
          } catch (error) {
            console.warn('GetFit!: the new look could not be saved in the account yet.', error);
          }
          if (!isCurrent) return;
        }
        synced.current = { userId, supportsAppearance, ...settings };
        NAMES.forEach(name => {
          if (settings[name] !== local.current[name]) setters[name](settings[name]);
        });
      })
      .catch(error => console.warn('GetFit!: settings could not be synced with the account.', error));
    return () => {
      isCurrent = false;
    };
  }, [client, userId, setLanguage, setFigure, setTheme, setAccent, setDisplayName]);

  useEffect(() => {
    const last = synced.current;
    if (!client || !last || last.userId !== userId) return;
    const settings = { language, figure, theme, accent, displayName };
    if (sameSettings(last, settings)) return;
    synced.current = { ...last, ...settings };
    saveProfileSettings(client, userId, settings, { supportsAppearance: last.supportsAppearance }).catch(error =>
      console.warn('GetFit!: settings could not be saved in the account.', error)
    );
  }, [client, userId, language, figure, theme, accent, displayName]);

  return null;
}
