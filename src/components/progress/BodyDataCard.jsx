import { useId, useState } from 'react';
import styled from 'styled-components';
import GlassCard from '../ui/GlassCard';
import Button from '../ui/Button';
import ListRow from '../ui/ListRow';
import { ErrorText, Field, Input, Label } from '../planEditor/formStyles';
import { BODY_METRIC_IDS, metricSummary, withBodyValues } from '../../utils/bodyMetrics';
import { colors, fontSizes, fontWeights, space } from '../../styles/tokens';
import { useTranslation } from '../../i18n/LanguageContext';

const HISTORY = 5;
const empty = () => Object.fromEntries(BODY_METRIC_IDS.map(metric => [metric, '']));

// Body weight and measurements (E137): entry of one day, then per metric the
// latest value, the 7-day average and the change per week; the latest entries
// can be removed. The chart comes with V9.
export default function BodyDataCard({ entries, onSave, onRemove, today }) {
  const { t, language } = useTranslation();
  const id = useId();
  const [date, setDate] = useState(today);
  const [values, setValues] = useState(empty);
  const [message, setMessage] = useState({ text: '', isError: false });
  const number = value => Number(value).toLocaleString(language, { maximumFractionDigits: 1 });
  const dateText = value => new Date(`${value}T12:00:00`).toLocaleDateString(language, { day: 'numeric', month: 'long', year: 'numeric' });

  function save(event) {
    event.preventDefault();
    const entry = withBodyValues(entries, date, values);
    if (!entry || !date || date > today) {
      setMessage({ text: t('body.invalid'), isError: true });
      return;
    }
    onSave(entry);
    setValues(empty());
    setMessage({ text: t('body.saved', { date: dateText(date) }), isError: false });
  }

  const latest = [...entries].sort((a, b) => b.date.localeCompare(a.date)).slice(0, HISTORY);

  return (
    <GlassCard aria-labelledby={`${id}-title`}>
      <Heading id={`${id}-title`}>{t('body.title')}</Heading>
      <Rows>
        {BODY_METRIC_IDS.map(metric => {
          const summary = metricSummary(entries, metric, today);
          const unit = summary.unit;
          const description = summary.latest
            ? [
                t('body.summary', { value: number(summary.latest.value), average: number(summary.latest.average), unit }),
                summary.perWeek !== null
                  ? t('body.trend', { change: `${summary.perWeek > 0 ? '+' : ''}${number(summary.perWeek)}`, unit })
                  : null,
              ]
                .filter(Boolean)
                .join(' · ')
            : t('body.noValue');
          return <ListRow key={metric} title={t(`body.metric.${metric}`)} description={description} />;
        })}
      </Rows>

      <Form onSubmit={save} noValidate>
        <Field>
          <Label htmlFor={`${id}-date`}>{t('body.date')}</Label>
          <Input id={`${id}-date`} type="date" max={today} value={date} onChange={event => setDate(event.target.value)} />
        </Field>
        <Grid>
          {BODY_METRIC_IDS.map(metric => (
            <Field key={metric}>
              <Label htmlFor={`${id}-${metric}`}>{t(`body.metric.${metric}`)}</Label>
              <Input
                id={`${id}-${metric}`}
                inputMode="decimal"
                value={values[metric]}
                onChange={event => setValues(current => ({ ...current, [metric]: event.target.value }))}
              />
            </Field>
          ))}
        </Grid>
        {message.isError ? <ErrorText role="alert">{message.text}</ErrorText> : <Muted role="status">{message.text}</Muted>}
        <Button type="submit">{t('body.save')}</Button>
      </Form>

      {latest.length > 0 && (
        <>
          <SubHeading>{t('body.history')}</SubHeading>
          <History>
            {latest.map(entry => (
              <li key={entry.id}>
                <span>
                  {dateText(entry.date)}:{' '}
                  {BODY_METRIC_IDS.filter(metric => entry.values?.[metric] !== undefined)
                    .map(metric => `${t(`body.metric.${metric}`)} ${number(entry.values[metric])}`)
                    .join(', ')}
                </span>
                <Button type="button" $variant="secondary" onClick={() => onRemove(entry.id)} aria-label={t('body.remove', { date: dateText(entry.date) })}>
                  {t('body.removeShort')}
                </Button>
              </li>
            ))}
          </History>
        </>
      )}
    </GlassCard>
  );
}

const Heading = styled.h2`
  font-size: ${fontSizes.section};
  font-weight: ${fontWeights.bold};
`;

const SubHeading = styled.h3`
  margin-top: ${space.md};
  font-size: ${fontSizes.body};
  font-weight: ${fontWeights.bold};
`;

const Muted = styled.p`
  color: ${colors.textMuted};
  font-size: ${fontSizes.caption};
`;

const Rows = styled.div`
  display: grid;
  gap: ${space.xs};
`;

const Form = styled.form`
  display: grid;
  gap: ${space.sm};
  margin-top: ${space.md};
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(9rem, 100%), 1fr));
  gap: ${space.sm};
`;

const History = styled.ul`
  display: grid;
  gap: ${space.sm};
  padding: 0;
  list-style: none;

  li {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: ${space.sm};
    overflow-wrap: anywhere;
  }
`;
