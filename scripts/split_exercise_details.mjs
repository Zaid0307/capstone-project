// Splits src/data/exerciseDetails.json (source of truth, both languages) into one
// file per language: exerciseDetails.de.json and exerciseDetails.en.json. Same
// structure, but every {de, en} text keeps only its own language (a missing text
// falls back to the other language, like the app did before). The app loads only
// the file of the current language. Usage: node scripts/split_exercise_details.mjs [--check]
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const LANGUAGES = ['de', 'en'];
const isText = value => value && typeof value === 'object' && !Array.isArray(value) && ('de' in value || 'en' in value);

export function project(value, language) {
  if (Array.isArray(value)) return value.map(item => project(item, language));
  if (isText(value)) return { [language]: value[language] || value[language === 'de' ? 'en' : 'de'] || '' };
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, project(item, language)]));
  }
  return value;
}

// One exercise per line, like the source file.
export function serialize(details, language) {
  const lines = Object.entries(details).map(([id, detail]) =>
    `${JSON.stringify(id)}:${JSON.stringify(project(detail, language))}`);
  return `{\n${lines.join(',\n')}\n}\n`;
}

const dataDir = resolve(import.meta.dirname, '..', 'src', 'data');

if (process.argv[1] && resolve(process.argv[1]) === resolve(import.meta.filename)) {
  const details = JSON.parse(readFileSync(join(dataDir, 'exerciseDetails.json'), 'utf8'));
  const check = process.argv.includes('--check');
  let stale = false;
  for (const language of LANGUAGES) {
    const file = join(dataDir, `exerciseDetails.${language}.json`);
    const wanted = serialize(details, language);
    if (check) {
      let current = '';
      try { current = readFileSync(file, 'utf8'); } catch { /* missing */ }
      if (current !== wanted) { console.error(`${file} is out of date; run: node scripts/split_exercise_details.mjs`); stale = true; }
    } else {
      writeFileSync(file, wanted, 'utf8');
      console.log(`Wrote ${file}`);
    }
  }
  process.exit(stale ? 1 : 0);
}
