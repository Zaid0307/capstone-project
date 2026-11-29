import { useLocalStorage } from 'usehooks-ts';

export const DISPLAY_NAME_KEY = 'displayName';
export const MAX_DISPLAY_NAME = 80;

// A name is kept trimmed and at most 80 characters (as in profiles.display_name).
export const cleanDisplayName = value =>
  typeof value === 'string' && value.trim() ? value.trim().slice(0, MAX_DISPLAY_NAME) : null;

// The name shown in the profile (e.g. "Alex"), remembered on this device and,
// with an account, in profiles.display_name (ProfileSync).
export default function useDisplayName() {
  const [name, setName] = useLocalStorage(DISPLAY_NAME_KEY, null);
  return [cleanDisplayName(name), setName];
}
