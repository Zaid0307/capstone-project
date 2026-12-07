import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { project, serialize } from '../../scripts/split_exercise_details.mjs';
import source from './exerciseDetails.json';
import de from './exerciseDetails.de.json';
import en from './exerciseDetails.en.json';
import { loadExerciseDetails } from './exerciseDetails';

const readFile = name => readFileSync(join(process.cwd(), 'src', 'data', name), 'utf8');

describe('exercise details per language', () => {
  it('the generated files are exactly the projection of exerciseDetails.json', () => {
    expect(readFile('exerciseDetails.de.json')).toBe(serialize(source, 'de'));
    expect(readFile('exerciseDetails.en.json')).toBe(serialize(source, 'en'));
  });

  it('keeps only the own language and falls back to the other one for a missing text', () => {
    expect(project({ de: 'a', en: 'b' }, 'de')).toEqual({ de: 'a' });
    expect(project({ en: 'b' }, 'de')).toEqual({ de: 'b' });
    expect(project({ tempo: '2-0-1-0', steps: [{ de: 'a', en: 'b' }] }, 'en')).toEqual({ tempo: '2-0-1-0', steps: [{ en: 'b' }] });
    const first = Object.keys(source)[0];
    expect(JSON.stringify(de[first])).not.toContain('"en"');
    expect(JSON.stringify(en[first])).not.toContain('"de"');
  });

  it('loads one language at a time, an unknown language falls back to English', async () => {
    expect(await loadExerciseDetails('de')).toBe(de);
    expect(await loadExerciseDetails('en')).toBe(en);
    expect(await loadExerciseDetails('fr')).toBe(en);
  });
});
