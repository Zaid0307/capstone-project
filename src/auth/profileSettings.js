import { LANGUAGES } from '../i18n/translations';
import { FIGURES } from '../hooks/useFigure';
import { THEMES, isValidAccent } from '../styles/themes';
import { cleanDisplayName } from '../storage/useDisplayName';

// Reading and writing the settings kept in the account (table `profiles`).
// The row is created by the backend at sign-up; the access rules only allow
// reading and updating one's own row. Theme and accent live in columns added
// by migration 0004; while it is not applied, they are simply left out.

const valid = {
  language: value => LANGUAGES.includes(value),
  figure: value => FIGURES.includes(value),
  theme: value => THEMES.includes(value),
  accent: value => isValidAccent(value),
  displayName: value => cleanDisplayName(value) !== null,
};

// Column names in the table where they differ from the setting names.
const COLUMNS = { displayName: 'display_name' };
const column = name => COLUMNS[name] ?? name;

const pick = (data, names) =>
  Object.fromEntries(names.map(name => [name, valid[name](data?.[column(name)]) ? data[column(name)] : null]));

export async function loadProfileSettings(client, userId) {
  const { data, error } = await client
    .from('profiles')
    .select('language, figure, display_name, created_at, updated_at')
    .eq('id', userId)
    .single();
  if (error) throw error;
  const appearance = await client.from('profiles').select('theme, accent').eq('id', userId).single();
  return {
    ...pick(data, ['language', 'figure', 'displayName']),
    ...(appearance.error ? {} : pick(appearance.data, ['theme', 'accent'])),
    supportsAppearance: !appearance.error,
    // A row that was never updated still holds the backend defaults, not a choice.
    isUntouched: data.updated_at === data.created_at,
  };
}

async function update(client, userId, settings, names) {
  const changes = Object.fromEntries(
    names
      // A removed name is cleared in the account too.
      .filter(name => valid[name](settings[name]) || (name === 'displayName' && settings[name] === null))
      .map(name => [column(name), settings[name]])
  );
  if (Object.keys(changes).length === 0) return;
  const { error } = await client.from('profiles').update(changes).eq('id', userId);
  if (error) throw error;
}

export async function saveProfileSettings(client, userId, settings, { supportsAppearance = false } = {}) {
  await update(client, userId, settings, ['language', 'figure', 'displayName']);
  if (supportsAppearance) await update(client, userId, settings, ['theme', 'accent']);
}
