import { useEffect, useState } from 'react';

// Setup and execution texts of the exercises, one file per language (generated from
// exerciseDetails.json by scripts/split_exercise_details.mjs). Only the file of the
// current language is loaded, on demand; the other one when the language changes.
const loaders = {
  de: () => import('./exerciseDetails.de.json'),
  en: () => import('./exerciseDetails.en.json'),
};
const loading = {};
const loaded = {};

export function loadExerciseDetails(language = 'en') {
  const code = loaders[language] ? language : 'en';
  loading[code] ??= loaders[code]().then(module => {
    loaded[code] = module.default;
    return loaded[code];
  });
  return loading[code];
}

// All details by exercise ID in the given language, or null while they are loading.
export function useExerciseDetails(language = 'en') {
  const code = loaders[language] ? language : 'en';
  const [, setReady] = useState(0);
  useEffect(() => {
    if (loaded[code]) return undefined;
    let active = true;
    loadExerciseDetails(code).then(() => {
      if (active) setReady(count => count + 1);
    });
    return () => {
      active = false;
    };
  }, [code]);
  return loaded[code] ?? null;
}

const textIn = (text, language) => text?.[language] ?? text?.en ?? '';

// A short description: the starting position and the first step.
export function describeExercise(detail, language) {
  if (!detail) return '';
  const { start, steps } = detail.execution;
  return [textIn(start, language), textIn(steps[0], language)].filter(Boolean).join(' ');
}
