import { WORKOUT_SCHEMA_VERSION } from '../workoutLog';
import { bodyEntryId, cleanValue } from '../bodyMetrics';
import { ZipError, zipEntries, zipEntryStream } from './zipEntry';

// Import from the Apple Health export (E138). The export is a ZIP with
// apple_health_export/export.xml, often hundreds of MB. It is read in the
// browser as a stream (nothing is uploaded): only the start tags of <Record> and
// <Workout> are looked at, so memory stays small however big the file is.
//
// Taken over:
//   body weight (HKQuantityTypeIdentifierBodyMass, kg or lb) and waist
//   (HKQuantityTypeIdentifierWaistCircumference, cm or in): the last value per day
//   workouts (<Workout>): type, date, start, end, duration in minutes, source app
// Imported entries get ids derived from their content ('health-…' for workouts,
// 'body-<date>' for body data), so importing the same export again adds nothing.

const TAG = /<(Record|Workout)\s([^>]*)>/g;
const ATTRIBUTE = /([\w:]+)="([^"]*)"/g;
const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
const decode = text => text.replace(/&(amp|lt|gt|quot|apos);/g, (_, name) => ENTITIES[name]);

const LB = 0.45359237;
const INCH = 2.54;
const BODY_TYPES = {
  HKQuantityTypeIdentifierBodyMass: { metric: 'weight', units: { kg: 1, lb: LB, g: 0.001 } },
  HKQuantityTypeIdentifierWaistCircumference: { metric: 'waist', units: { cm: 1, in: INCH, m: 100 } },
};
const MINUTES = { min: 1, s: 1 / 60, sec: 1 / 60, hr: 60, h: 60 };

function attributesOf(text) {
  const attributes = {};
  for (const [, name, value] of text.matchAll(ATTRIBUTE)) attributes[name] = decode(value);
  return attributes;
}

// "2024-03-02 07:15:00 +0100" → ISO "2024-03-02T07:15:00+01:00"; the date part is
// the local day of the recording.
export function healthTime(value) {
  const match = /^(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2}:\d{2}) ([+-])(\d{2})(\d{2})$/.exec(value ?? '');
  return match ? { date: match[1], iso: `${match[1]}T${match[2]}${match[3]}${match[4]}:${match[5]}` } : null;
}

// 'HKWorkoutActivityTypeTraditionalStrengthTraining' → 'traditionalStrengthTraining'.
export function activityTypeOf(value) {
  const name = (value ?? '').replace(/^HKWorkoutActivityType/, '') || 'other';
  return name.charAt(0).toLowerCase() + name.slice(1);
}

// Short stable hash (FNV-1a, 32 bit) for import ids.
function hash(text) {
  let value = 0x811c9dc5;
  for (let index = 0; index < text.length; index += 1) {
    value ^= text.charCodeAt(index);
    value = Math.imul(value, 0x01000193) >>> 0;
  }
  return value.toString(36);
}

// Parses text chunks (any async iterable of strings) of an export.xml.
// Returns { bodyEntries: [{ id, date, values, source }], workouts: [{ id, date, … }] }.
export async function parseHealthXml(chunks) {
  const body = new Map(); // date → { values, times }
  const workouts = new Map();
  let buffer = '';
  const handle = (tag, attributeText) => {
    const attributes = attributesOf(attributeText);
    if (tag === 'Record') {
      const spec = BODY_TYPES[attributes.type];
      const time = healthTime(attributes.startDate);
      const factor = spec?.units[attributes.unit];
      if (!spec || !time || !factor) return;
      const value = cleanValue(spec.metric, Number.parseFloat(attributes.value) * factor);
      if (value === null) return;
      const day = body.get(time.date) ?? { values: {}, times: {} };
      if (!day.times[spec.metric] || time.iso >= day.times[spec.metric]) {
        day.values[spec.metric] = value;
        day.times[spec.metric] = time.iso;
      }
      body.set(time.date, day);
      return;
    }
    const start = healthTime(attributes.startDate);
    const end = healthTime(attributes.endDate);
    if (!start) return;
    const type = activityTypeOf(attributes.workoutActivityType);
    const duration = Number.parseFloat(attributes.duration);
    const minutes = Number.isFinite(duration) && MINUTES[attributes.durationUnit ?? 'min']
      ? Math.round(duration * MINUTES[attributes.durationUnit ?? 'min'])
      : null;
    const id = `health-${hash(`${type}|${attributes.startDate}`)}`;
    workouts.set(id, { id, type, date: start.date, startedAt: start.iso, finishedAt: end?.iso ?? null, minutes, sourceName: attributes.sourceName ?? null });
  };

  for await (const chunk of chunks) {
    buffer += chunk;
    let consumed = 0;
    TAG.lastIndex = 0;
    for (let match = TAG.exec(buffer); match; match = TAG.exec(buffer)) {
      handle(match[1], match[2]);
      consumed = TAG.lastIndex;
    }
    // Keep only an unfinished tag at the end for the next chunk.
    const open = buffer.lastIndexOf('<');
    buffer = open >= consumed && buffer.indexOf('>', open) === -1 ? buffer.slice(open) : '';
  }

  const bodyEntries = [...body]
    .map(([date, { values }]) => ({ id: bodyEntryId(date), date, values, source: 'appleHealth' }))
    .sort((a, b) => a.date.localeCompare(b.date));
  return { bodyEntries, workouts: [...workouts.values()].sort((a, b) => a.startedAt.localeCompare(b.startedAt)) };
}

// Text chunks of a byte stream (works where ReadableStream is not async iterable).
export async function* textChunks(stream) {
  const reader = stream.pipeThrough(new TextDecoderStream()).getReader();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return;
    yield value;
  }
}

// Opens the file the user chose: the ZIP of the export or the export.xml itself.
// onProgress(0–1) follows the bytes read. Errors: ZipError 'notZip' | 'noExport' | 'unsupported'.
export async function readHealthFile(file, onProgress = () => {}) {
  const isXml = /\.xml$/i.test(file.name ?? '') || file.type === 'text/xml' || file.type === 'application/xml';
  if (isXml && (typeof file.stream !== 'function' || typeof TextDecoderStream === 'undefined')) {
    // Without streams (older browsers): the whole text at once.
    const text = await file.text();
    onProgress(1);
    return parseHealthXml([text]);
  }
  if (isXml) {
    let read = 0;
    const counted = file.stream().pipeThrough(
      new TransformStream({
        transform(chunk, controller) {
          read += chunk.byteLength;
          onProgress(file.size ? read / file.size : 0);
          controller.enqueue(chunk);
        },
      })
    );
    return parseHealthXml(textChunks(counted));
  }
  const entry = (await zipEntries(file)).find(item => /(^|\/)export\.xml$/.test(item.name));
  if (!entry) throw new ZipError('noExport');
  const stream = await zipEntryStream(file, entry, read => onProgress(entry.compressedSize ? read / entry.compressedSize : 0));
  return parseHealthXml(textChunks(stream));
}

// A diary entry for a Health workout: an "other training" (kind 'activity')
// without sets. It counts for the weekly goal and the streak (E139).
export function activityWorkout(item, now = new Date().toISOString()) {
  return {
    id: item.id,
    schemaVersion: WORKOUT_SCHEMA_VERSION,
    kind: 'activity',
    date: item.date,
    status: 'done',
    plan: null,
    note: '',
    exercises: [],
    activity: { type: item.type, minutes: item.minutes, source: 'appleHealth', sourceName: item.sourceName },
    startedAt: item.startedAt,
    finishedAt: item.finishedAt,
    createdAt: now,
    updatedAt: now,
  };
}

// What an import would add: only new workouts (by id) and body values that differ
// from what is stored. from: only entries on or after this date (null = all).
export function importPreview(parsed, { workouts = [], bodyEntries = [] } = {}, { from = null } = {}) {
  const known = new Set(workouts.map(workout => workout.id));
  const stored = new Map(bodyEntries.map(entry => [entry.date, entry.values ?? {}]));
  const inRange = item => !from || item.date >= from;
  const newWorkouts = parsed.workouts.filter(item => inRange(item) && !known.has(item.id));
  const newBody = parsed.bodyEntries.filter(
    entry => inRange(entry) && Object.entries(entry.values).some(([metric, value]) => stored.get(entry.date)?.[metric] !== value)
  );
  return { workouts: newWorkouts, bodyEntries: newBody };
}
