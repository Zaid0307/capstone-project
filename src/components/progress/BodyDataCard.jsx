import { useId, useState } from 'react';
import styled from 'styled-components';
import {
  MdClose,
  MdHistory,
  MdNorthEast,
  MdPostAdd,
  MdSouthEast,
} from 'react-icons/md';
import Button from '../ui/Button';
import GlassRow from '../ui/GlassRow';
import PlateButton from '../ui/PlateButton';
import ScreenReaderOnly from '../ui/ScreenReaderOnly';
import { ErrorText, Field, Input, Label } from '../planEditor/formStyles';
import {
  BODY_METRIC_IDS,
  metricSeries,
  metricSummary,
  withBodyValues,
} from '../../utils/bodyMetrics';
import { colors, fontSizes, space } from '../../styles/tokens';
import { useTranslation } from '../../i18n/LanguageContext';
import Sparkline from './Sparkline';
import {
  Big,
  Chip,
  Chips,
  FormPanel,
  Muted,
  Panel,
  Section,
  SectionTitle,
} from './progressStyles';
import AppIcon from '../ui/AppIcon';

const HISTORY = 5;
const SPARK_POINTS = 12;
const empty = () =>
  Object.fromEntries(BODY_METRIC_IDS.map(metric => [metric, '']));

// Body weight and measurements (E137) in V10: per metric a panel with the latest
// value big, the change per week as a colored arrow chip and a small sparkline.
// New values open below a glass row; the latest entries sit behind another one.
export default function BodyDataCard({ entries, onSave, onRemove, today }) {
  const { t, language } = useTranslation();
  const id = useId();
  const [date, setDate] = useState(today);
  const [values, setValues] = useState(empty);
  const [message, setMessage] = useState({ text: '', isError: false });
  const [formOpen, setFormOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const number = value =>
    Number(value).toLocaleString(language, { maximumFractionDigits: 1 });
  const dateText = value =>
    new Date(`${value}T12:00:00`).toLocaleDateString(language, {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });

  function save(event) {
    event.preventDefault();
    const entry = withBodyValues(entries, date, values);
    if (!entry || !date || date > today) {
      setMessage({ text: t('body.invalid'), isError: true });
      return;
    }
    onSave(entry);
    setValues(empty());
    setMessage({
      text: t('body.saved', { date: dateText(date) }),
      isError: false,
    });
    setFormOpen(false);
  }

  const latest = [...entries]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, HISTORY);

  return (
    <Section aria-labelledby={`${id}-title`}>
      <SectionTitle id={`${id}-title`}>{t('body.title')}</SectionTitle>
      <Metrics>
        {BODY_METRIC_IDS.map(metric => {
          const summary = metricSummary(entries, metric, today);
          // Measurements without a value stay out of the way; weight is always shown.
          if (!summary.latest && metric !== 'weight') return null;
          const unit = summary.unit;
          const trend = summary.perWeek;
          const change =
            trend !== null && trend !== 0
              ? `${trend > 0 ? '+' : ''}${number(trend)}`
              : null;
          const spoken = summary.latest
            ? [
                t('body.summary', {
                  value: number(summary.latest.value),
                  average: number(summary.latest.average),
                  unit,
                }),
                trend !== null
                  ? t('body.trend', {
                      change: `${trend > 0 ? '+' : ''}${number(trend)}`,
                      unit,
                    })
                  : null,
              ]
                .filter(Boolean)
                .join(' · ')
            : t('body.noValue');
          const spark = metricSeries(entries, metric)
            .slice(-SPARK_POINTS)
            .map(point => point.value);
          return (
            <li key={metric}>
              <MetricPanel aria-label={t(`body.metric.${metric}`)}>
                <Name>{t(`body.metric.${metric}`)}</Name>
                <ScreenReaderOnly>{spoken}</ScreenReaderOnly>
                <Value aria-hidden="true">
                  <Big>
                    {summary.latest ? number(summary.latest.value) : '–'}
                    <small>{unit}</small>
                  </Big>
                  <Sparkline values={spark} />
                </Value>
                {change && (
                  <Chips aria-hidden="true">
                    <Chip $color={trend > 0 ? colors.accent : colors.warn}>
                      {trend > 0 ? <MdNorthEast /> : <MdSouthEast />}
                      {change} {unit}
                    </Chip>
                  </Chips>
                )}
              </MetricPanel>
            </li>
          );
        })}
      </Metrics>

      {message.isError ? (
        <ErrorText role="alert">{message.text}</ErrorText>
      ) : (
        <Muted role="status">{message.text}</Muted>
      )}

      <GlassRow
        aria-expanded={formOpen}
        aria-controls={`${id}-form`}
        onClick={() => setFormOpen(!formOpen)}
      >
        <MdPostAdd aria-hidden="true" />
        {t('body.new')}
      </GlassRow>
      {formOpen && (
        <FormPanel id={`${id}-form`} onSubmit={save} noValidate>
          <Field>
            <Label htmlFor={`${id}-date`}>{t('body.date')}</Label>
            <Input
              id={`${id}-date`}
              type="date"
              max={today}
              value={date}
              onChange={event => setDate(event.target.value)}
            />
          </Field>
          <Grid>
            {BODY_METRIC_IDS.map(metric => (
              <Field key={metric}>
                <Label htmlFor={`${id}-${metric}`}>
                  {t(`body.metric.${metric}`)}
                </Label>
                <Input
                  id={`${id}-${metric}`}
                  inputMode="decimal"
                  value={values[metric]}
                  onChange={event =>
                    setValues(current => ({
                      ...current,
                      [metric]: event.target.value,
                    }))
                  }
                />
              </Field>
            ))}
          </Grid>
          <Button type="submit">{t('body.save')}</Button>
        </FormPanel>
      )}

      {latest.length > 0 && (
        <>
          <GlassRow
            aria-expanded={historyOpen}
            aria-controls={`${id}-history`}
            onClick={() => setHistoryOpen(!historyOpen)}
          >
            <AppIcon id="action/history" fallback={<MdHistory aria-hidden="true" />} />
            {t('body.history')}
          </GlassRow>
          {historyOpen && (
            <History id={`${id}-history`}>
              {latest.map(entry => (
                <li key={entry.id}>
                  <span>
                    {dateText(entry.date)}:{' '}
                    {BODY_METRIC_IDS.filter(
                      metric => entry.values?.[metric] !== undefined
                    )
                      .map(
                        metric =>
                          `${t(`body.metric.${metric}`)} ${number(entry.values[metric])}`
                      )
                      .join(', ')}
                  </span>
                  <PlateButton
                    aria-label={t('body.remove', {
                      date: dateText(entry.date),
                    })}
                    onClick={() => onRemove(entry.id)}
                  >
                    <MdClose aria-hidden="true" />
                  </PlateButton>
                </li>
              ))}
            </History>
          )}
        </>
      )}
    </Section>
  );
}

const Metrics = styled.ul`
  display: grid;
  gap: ${space.sm};
  padding: 0;
  list-style: none;
`;

const MetricPanel = styled(Panel).attrs({ as: 'div', role: 'group' })`
  gap: ${space.sm};
`;

const Name = styled.p`
  color: ${colors.textMuted};
  font-size: ${fontSizes.caption};
  font-weight: 600;
`;

const Value = styled.div`
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: ${space.md};
  min-width: 0;
  & > svg {
    flex: 0 1 120px;
  }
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
    align-items: center;
    justify-content: space-between;
    gap: ${space.sm};
    overflow-wrap: anywhere;
  }
`;
