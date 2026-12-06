import { act, renderHook } from '@testing-library/react';
import useAppearance, { APPEARANCE_FLAG_KEY, migrateOldAppearance, readStoredAppearance } from './useAppearance';

const store = (theme, accent) => {
  window.localStorage.setItem('theme', JSON.stringify(theme));
  window.localStorage.setItem('accent', JSON.stringify(accent));
};
const flag = () => JSON.parse(window.localStorage.getItem(APPEARANCE_FLAG_KEY));

describe('appearance migration', () => {
  beforeEach(() => window.localStorage.clear());

  it('replaces the old light + blue defaults on the device before the first paint', () => {
    store('light', 'blue');
    expect(readStoredAppearance()).toEqual({ theme: 'dark', accent: 'volt' });
    expect(JSON.parse(window.localStorage.getItem('theme'))).toBe('dark');
    expect(JSON.parse(window.localStorage.getItem('accent'))).toBe('volt');
  });

  it('migrates values from the account once and sets the flag', () => {
    expect(migrateOldAppearance({ theme: 'light', accent: 'blue' })).toEqual({ theme: 'dark', accent: 'volt', migrated: true });
    expect(flag()).toBe(true);
    expect(migrateOldAppearance({ theme: 'light', accent: 'blue' }).migrated).toBe(false);
  });

  it('leaves other combinations untouched', () => {
    store('light', 'volt');
    expect(readStoredAppearance()).toEqual({ theme: 'light', accent: 'volt' });
    expect(migrateOldAppearance({ theme: 'dark', accent: 'blue' }).migrated).toBe(false);
    expect(migrateOldAppearance({ theme: 'white', accent: '#FF00AA' }).migrated).toBe(false);
  });

  it('keeps a deliberate light + blue choice made afterwards', () => {
    const { result } = renderHook(() => useAppearance());
    act(() => result.current.setTheme('light'));
    act(() => result.current.setAccent('blue'));
    expect(flag()).toBe(true);
    expect(readStoredAppearance()).toEqual({ theme: 'light', accent: 'blue' });
  });
});
