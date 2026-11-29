import { useEffect, useState } from 'react';

// Graphics of the graphics team that are released for internal testing only
// (icons, figure study, first exercise clips). They are copied by
// scripts/sync_test_assets.py into public/test-assets/ and deployed with the
// test app, but never committed. When they are missing (fresh checkout, tests),
// everything falls back to the existing placeholders.
const MANIFEST_URL = '/test-assets/manifest.json';
const EMPTY = { icons: {}, figures: {}, exercises: {}, muscleMaps: {} };

let cache = null;
let pending = null;

export function loadTestAssets(fetchImpl = globalThis.fetch) {
  if (cache) return Promise.resolve(cache);
  if (!pending) {
    pending = (fetchImpl ? fetchImpl(MANIFEST_URL) : Promise.reject(new Error('no fetch')))
      .then(response => (response.ok ? response.json() : EMPTY))
      .catch(() => EMPTY)
      .then(manifest => {
        cache = { ...EMPTY, ...manifest };
        return cache;
      });
  }
  return pending;
}

// For tests: forget what was loaded.
export function resetTestAssets(value = null) {
  cache = value;
  pending = null;
}

export function useTestAssets() {
  const [assets, setAssets] = useState(cache ?? EMPTY);
  useEffect(() => {
    if (cache) return undefined;
    let isCurrent = true;
    loadTestAssets().then(loaded => {
      if (isCurrent) setAssets(loaded);
    });
    return () => {
      isCurrent = false;
    };
  }, []);
  return assets;
}

// Clip and still of an exercise for a figure ('male' | 'female'), or null.
export function exerciseMediaOf(assets, exerciseId, figure = 'male') {
  const media = assets.exercises?.[exerciseId];
  if (!media) return null;
  return media[figure] ?? media.male ?? media.female ?? null;
}

// The drawn muscle map (D78) for a figure ('male' | 'female') and view
// ('front' | 'back'), or null. Falls back to the other figure's map.
export function muscleMapOf(assets, figure = 'male', view = 'front') {
  const maps = assets.muscleMaps ?? {};
  return maps[figure]?.[view] ?? maps.male?.[view] ?? maps.female?.[view] ?? null;
}
