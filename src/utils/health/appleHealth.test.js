// @vitest-environment node
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { activityWorkout, healthTime, importPreview, parseHealthXml, readHealthFile } from './appleHealth';

const SAMPLE = readFileSync(fileURLToPath(new URL('./testdata/export-sample.xml', import.meta.url)), 'utf8');

// Splits text into small chunks, so tags are cut in the middle like in a real stream.
async function* chunksOf(text, size = 37) {
  for (let index = 0; index < text.length; index += size) yield text.slice(index, index + size);
}

// A minimal ZIP with one file, stored (method 0) or deflated (method 8).
async function zipOf(name, text, deflate) {
  const raw = new TextEncoder().encode(text);
  const data = deflate
    ? new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer())
    : raw;
  const nameBytes = new TextEncoder().encode(name);
  const local = new DataView(new ArrayBuffer(30));
  local.setUint32(0, 0x04034b50, true);
  local.setUint16(8, deflate ? 8 : 0, true);
  local.setUint32(18, data.length, true);
  local.setUint32(22, raw.length, true);
  local.setUint16(26, nameBytes.length, true);
  const central = new DataView(new ArrayBuffer(46));
  central.setUint32(0, 0x02014b50, true);
  central.setUint16(10, deflate ? 8 : 0, true);
  central.setUint32(20, data.length, true);
  central.setUint32(24, raw.length, true);
  central.setUint16(28, nameBytes.length, true);
  central.setUint32(42, 0, true);
  const centralOffset = 30 + nameBytes.length + data.length;
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, 1, true);
  end.setUint16(10, 1, true);
  end.setUint32(12, 46 + nameBytes.length, true);
  end.setUint32(16, centralOffset, true);
  const blob = new Blob([local, nameBytes, data, central, nameBytes, end]);
  return Object.assign(blob, { name: 'export.zip' });
}

describe('Apple Health import (E138)', () => {
  it('reads dates with their time zone', () => {
    expect(healthTime('2026-11-21 18:05:00 +0100')).toEqual({ date: '2026-11-21', iso: '2026-11-21T18:05:00+01:00' });
    expect(healthTime('nonsense')).toBeNull();
  });

  it('takes body weight, waist and workouts from a stream cut into pieces', async () => {
    const parsed = await parseHealthXml(chunksOf(SAMPLE));
    expect(parsed.bodyEntries).toEqual([
      { id: 'body-2026-11-20', date: '2026-11-20', values: { weight: 83.1 }, source: 'appleHealth' }, // last value of the day
      { id: 'body-2026-11-22', date: '2026-11-22', values: { weight: 82.1, waist: 86 }, source: 'appleHealth' }, // 181 lb
    ]); // 2 kg on 23.11. is no sensible weight and is left out
    expect(parsed.workouts).toHaveLength(2);
    expect(parsed.workouts[0]).toMatchObject({ type: 'running', date: '2026-11-21', minutes: 32, sourceName: 'Apple Watch' });
    expect(parsed.workouts[1]).toMatchObject({ type: 'traditionalStrengthTraining', minutes: 50 });
  });

  it('gives the same ids again, so a second import adds nothing', async () => {
    const first = await parseHealthXml(chunksOf(SAMPLE, 50));
    const again = await parseHealthXml(chunksOf(SAMPLE, 11));
    expect(again.workouts.map(item => item.id)).toEqual(first.workouts.map(item => item.id));
    const stored = { workouts: first.workouts.map(item => activityWorkout(item)), bodyEntries: first.bodyEntries };
    expect(importPreview(again, stored)).toEqual({ workouts: [], bodyEntries: [] });
    expect(importPreview(again, {}, { from: '2026-11-22' })).toMatchObject({ workouts: [{ type: 'traditionalStrengthTraining' }], bodyEntries: [{ date: '2026-11-22' }] });
  });

  it('makes a diary entry of kind activity from a workout', async () => {
    const [run] = (await parseHealthXml(chunksOf(SAMPLE))).workouts;
    expect(activityWorkout(run, '2026-11-28T20:00:00.000Z')).toMatchObject({
      kind: 'activity',
      status: 'done',
      date: '2026-11-21',
      exercises: [],
      activity: { type: 'running', minutes: 32, source: 'appleHealth' },
      startedAt: '2026-11-21T18:05:00+01:00',
    });
  });

  it.each([[false], [true]])('reads export.xml out of the ZIP (deflated: %s) and reports progress', async deflate => {
    const zip = await zipOf('apple_health_export/export.xml', SAMPLE, deflate);
    const progress = [];
    const parsed = await readHealthFile(zip, value => progress.push(value));
    expect(parsed.workouts).toHaveLength(2);
    expect(progress.at(-1)).toBe(1);
  });

  it('says when the ZIP has no export.xml or is no ZIP', async () => {
    await expect(readHealthFile(await zipOf('other.txt', 'x', false))).rejects.toThrow('noExport');
    await expect(readHealthFile(Object.assign(new Blob(['not a zip']), { name: 'x.zip' }))).rejects.toThrow('notZip');
  });
});
