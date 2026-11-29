import { useId, useMemo, useRef, useState } from 'react';
import styled from 'styled-components';
import GlassCard from '../ui/GlassCard';
import Button from '../ui/Button';
import { ErrorText, Field, Label, Select } from '../planEditor/formStyles';
import { activityWorkout, importPreview, readHealthFile } from '../../utils/health/appleHealth';
import { addDays } from '../../utils/analysis/dates';
import { colors, fontSizes, fontWeights, space } from '../../styles/tokens';
import { useTranslation } from '../../i18n/LanguageContext';

const RANGES = { all: null, year: 365, quarter: 91 };
const PREVIEW = 5;
const KNOWN_TYPES = [
  'running', 'walking', 'cycling', 'swimming', 'hiking', 'yoga', 'boxing',
  'traditionalStrengthTraining', 'functionalStrengthTraining', 'highIntensityIntervalTraining', 'other',
];

export function activityName(type, t) {
  if (KNOWN_TYPES.includes(type)) return t(`activity.type.${type}`);
  // Unknown Health types: 'mixedCardio' → 'Mixed cardio'.
  const words = type.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

// Import from the Apple Health export (E138): choose the file, it is read on this
// device as a stream, then a preview with choice (what and since when), then
// take over. Workouts become "other training" in the diary, body values join the
// body data. Importing the same export again adds nothing.
export default function HealthImportCard({ workouts, bodyEntries, onAddWorkout, onSaveBody, today }) {
  const { t, language } = useTranslation();
  const id = useId();
  const input = useRef(null);
  const [parsed, setParsed] = useState(null);
  const [progress, setProgress] = useState(null);
  const [error, setError] = useState('');
  const [done, setDone] = useState('');
  const [range, setRange] = useState('all');
  const [take, setTake] = useState({ workouts: true, body: true });

  const from = RANGES[range] ? addDays(today, -RANGES[range]) : null;
  const preview = useMemo(
    () => (parsed ? importPreview(parsed, { workouts, bodyEntries }, { from }) : null),
    [parsed, workouts, bodyEntries, from]
  );
  const dateText = value => new Date(`${value}T12:00:00`).toLocaleDateString(language, { day: 'numeric', month: 'short', year: 'numeric' });

  async function handleFile(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setParsed(null);
    setError('');
    setDone('');
    setProgress(0);
    try {
      setParsed(await readHealthFile(file, value => setProgress(Math.min(1, value))));
    } catch (readError) {
      const key = ['notZip', 'noExport', 'unsupported'].includes(readError?.message) ? readError.message : 'read';
      setError(t(`health.error.${key}`));
    } finally {
      setProgress(null);
    }
  }

  function takeOver() {
    const now = new Date().toISOString();
    const newWorkouts = take.workouts ? preview.workouts : [];
    const newBody = take.body ? preview.bodyEntries : [];
    newWorkouts.forEach(item => onAddWorkout(activityWorkout(item, now)));
    if (newBody.length) {
      const stored = new Map(bodyEntries.map(entry => [entry.id, entry]));
      onSaveBody(newBody.map(entry => ({ ...stored.get(entry.id), ...entry, values: { ...stored.get(entry.id)?.values, ...entry.values } })));
    }
    setDone(t('health.done', { workouts: newWorkouts.length, body: newBody.length }));
    setParsed(null);
  }

  const nothingNew = preview && !preview.workouts.length && !preview.bodyEntries.length;

  return (
    <GlassCard aria-labelledby={`${id}-title`}>
      <Heading id={`${id}-title`}>{t('health.title')}</Heading>
      <Muted>{t('health.text')}</Muted>
      <input ref={input} type="file" accept=".zip,.xml,application/zip,text/xml" hidden onChange={handleFile} aria-label={t('health.choose')} />
      <Button type="button" $variant="secondary" onClick={() => input.current?.click()} disabled={progress !== null}>
        {t('health.choose')}
      </Button>
      {progress !== null && (
        <Field>
          <Label as="p" id={`${id}-reading`}>{t('health.reading')}</Label>
          <progress value={Math.round(progress * 100)} max={100} aria-labelledby={`${id}-reading`} />
        </Field>
      )}
      {error && <ErrorText role="alert">{error}</ErrorText>}
      <Muted role="status">{done || (nothingNew ? t('health.nothingNew') : preview ? t('health.found', { workouts: preview.workouts.length, body: preview.bodyEntries.length }) : '')}</Muted>

      {preview && !nothingNew && (
        <Choice>
          <Field>
            <Label htmlFor={`${id}-range`}>{t('health.range')}</Label>
            <Select id={`${id}-range`} value={range} onChange={event => setRange(event.target.value)}>
              {Object.keys(RANGES).map(value => (
                <option key={value} value={value}>
                  {t(`health.range.${value}`)}
                </option>
              ))}
            </Select>
          </Field>
          <Check>
            <input type="checkbox" checked={take.workouts} onChange={event => setTake(current => ({ ...current, workouts: event.target.checked }))} />
            {t('health.takeWorkouts', { count: preview.workouts.length })}
          </Check>
          <Check>
            <input type="checkbox" checked={take.body} onChange={event => setTake(current => ({ ...current, body: event.target.checked }))} />
            {t('health.takeBody', { count: preview.bodyEntries.length })}
          </Check>
          {preview.workouts.length > 0 && (
            <>
              <SubHeading>{t('health.preview')}</SubHeading>
              <Preview>
                {preview.workouts.slice(-PREVIEW).reverse().map(item => (
                  <li key={item.id}>
                    {t('health.workoutRow', { date: dateText(item.date), type: activityName(item.type, t), minutes: item.minutes ?? '–' })}
                  </li>
                ))}
              </Preview>
            </>
          )}
          <Button type="button" onClick={takeOver} disabled={!take.workouts && !take.body}>
            {t('health.import')}
          </Button>
        </Choice>
      )}
    </GlassCard>
  );
}

const Heading = styled.h2`
  font-size: ${fontSizes.section};
  font-weight: ${fontWeights.bold};
`;

const SubHeading = styled.h3`
  font-size: ${fontSizes.body};
  font-weight: ${fontWeights.bold};
`;

const Muted = styled.p`
  color: ${colors.textMuted};
  font-size: ${fontSizes.caption};
`;

const Choice = styled.div`
  display: grid;
  gap: ${space.sm};

  progress {
    width: 100%;
  }
`;

const Check = styled.label`
  display: flex;
  align-items: center;
  gap: ${space.sm};
  min-height: 44px;

  input {
    width: 22px;
    height: 22px;
    accent-color: ${colors.primary};
  }
`;

const Preview = styled.ul`
  display: grid;
  gap: ${space.xs};
  padding-left: ${space.md};
`;
