import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { MdStar } from 'react-icons/md';
import { useTranslation } from '../../i18n/LanguageContext';
import { colors, fontSizes, fontWeights, space } from '../../styles/tokens';
import ScreenReaderOnly from '../ui/ScreenReaderOnly';
import { MUSCLE_GROUP_NAMES } from '../../data/muscleGroups';
import BulletBars from './BulletBars';
import ChartCard from './ChartCard';
import ColumnChart from './ColumnChart';
import DataTable from './DataTable';
import { exerciseNameOf, paths, tCount, useFormat } from './format';
import CardHeader from './CardHeader';
import { Card, Muted, PlainList, Stats } from './styles';

export const GUIDE_BAND = [10, 20];
const ON_PLAN_LINE = 0.8;

// Label of a week or month bucket: short on the axis, longer in the table.
export function useBucketLabels() {
  const { t } = useTranslation();
  const format = useFormat();
  return {
    axis: bucket => (bucket.unit === 'week' ? format.date(bucket.from) : format.monthShort(bucket.key)),
    table: bucket =>
      bucket.unit === 'week'
        ? t('analysis.weekOf', { number: Number.parseInt(bucket.key.slice(6), 10), date: format.date(bucket.from) })
        : format.month(bucket.key),
  };
}

const mean = values => (values.length ? values.reduce((total, value) => total + value, 0) / values.length : null);

// Big number with a short unit; the full phrase is for screen readers only.
function WeeksValue({ count, text, unit }) {
  return (
    <dd>
      <span aria-hidden="true">
        <b>{count}</b> <small>{unit}</small>
      </span>
      <ScreenReaderOnly>{text}</ScreenReaderOnly>
    </dd>
  );
}

// Tiles with the label below the number; text wraps and is never cut.
const StreakStats = styled(Stats)`
  & > div {
    overflow-wrap: anywhere;
  }
  dt {
    order: 3;
  }
  dd {
    overflow-wrap: break-word;
  }
  small {
    color: ${colors.textMuted};
    font-family: inherit;
    font-size: ${fontSizes.caption};
    font-weight: ${fontWeights.regular};
  }
  dd + dd {
    order: 2;
    font-family: inherit;
  }
`;

// 2 – Weekly streak and schedule adherence (3.5).
export function StreakCard({ streak, schedule, emptyText }) {
  const { t } = useTranslation();
  const format = useFormat();
  return (
    <Card id="card-streak" tabIndex={-1} aria-labelledby="streakTitle">
      <CardHeader
        id="streakTitle"
        title={t('analysis.streak.title')}
        info={
          emptyText ? null : (
            <>
              <p>{t('stats.streak.targetRule')}</p>
              {schedule.startFromFirstWorkout && schedule.planned > 0 && (
                <p>{t('analysis.schedule.fromFirstWorkout')}</p>
              )}
            </>
          )
        }
      />
      {emptyText ? (
        <p>{emptyText}</p>
      ) : (
        <>
          <StreakStats>
            <div>
              <dt>{t('analysis.streak.current')}</dt>
              <WeeksValue count={streak.current} text={tCount(t, 'analysis.streak.weeks', streak.current)} unit={t('analysis.streak.unit')} />
              <dd>{tCount(t, 'analysis.streak.target', streak.weeklyTarget)}</dd>
            </div>
            <div>
              <dt>{t('analysis.streak.longest')}</dt>
              <WeeksValue count={streak.longest} text={tCount(t, 'analysis.streak.weeks', streak.longest)} unit={t('analysis.streak.unit')} />
            </div>
            <div>
              <dt>{t('analysis.schedule.title')}</dt>
              <dd>{format.percent(schedule.value)}</dd>
              <dd>
                {schedule.planned
                  ? t('analysis.schedule.text', { done: schedule.done, planned: schedule.planned })
                  : t('analysis.schedule.none')}
              </dd>
            </div>
          </StreakStats>
        </>
      )}
    </Card>
  );
}

// A chart over weeks or months with its table (cards 3, 7 and volume).
export function SeriesCard({ title, series, format: formatValue, valueName, reference, max, emptyText, enoughWeeks, showValues, axisFormat, children }) {
  const { t } = useTranslation();
  const labels = useBucketLabels();
  const finished = series.filter(item => !item.inProgress && item.value !== null);
  const average = mean(finished.map(item => item.value));
  const last = series.length ? series[series.length - 1] : null;
  const unit = series[0]?.unit === 'month' ? 'month' : 'week';
  const summary = t('analysis.chart.summary', {
    name: title,
    count: series.length,
    unit: t(`analysis.unit.${unit}`),
    average: enoughWeeks && average !== null ? formatValue(average) : '–',
    last: last && last.value !== null ? formatValue(last.value) : '–',
  });
  const data = series.map(item => ({
    key: item.key,
    label: labels.axis(item),
    value: item.value,
    valueLabel: item.value === null ? '' : formatValue(item.value),
    inProgress: item.inProgress,
  }));

  return (
    <ChartCard
      title={title}
      summary={summary}
      renderChart={
        emptyText
          ? null
          : ids => (
              <ColumnChart
                data={data}
                reference={reference}
                max={max}
                showValues={showValues ?? series.length <= 13}
                axisFormat={axisFormat}
                inProgressLabel={t('analysis.inProgressShort')}
                {...ids}
              />
            )
      }
      table={
        <DataTable
          caption={title}
          columns={[t(`analysis.unit.${unit}Column`), valueName ?? title]}
          rows={series.map(item => ({
            key: item.key,
            cells: [
              `${labels.table(item)}${item.inProgress ? ` (${t('analysis.inProgress')})` : ''}`,
              item.value === null ? '–' : formatValue(item.value),
            ],
          }))}
        />
      }
      info={
        enoughWeeks && average !== null ? null : t('analysis.lowData.weeks')
      }
      footer={
        emptyText ? null : (
          <>
            {enoughWeeks && average !== null && (
              <Muted>
                {t('analysis.chart.average', {
                  value: formatValue(average),
                  unit: t(`analysis.unit.${unit}`),
                })}
              </Muted>
            )}
            {children}
          </>
        )
      }
    >
      {emptyText && <p>{emptyText}</p>}
    </ChartCard>
  );
}

// 5 – Effective sets per muscle group: actual per week, target of the plans, band 10–20.
export function GroupSetsCard({
  groupSets,
  plannedSets,
  groupExercises = {},
  emptyText,
  enoughWeeks,
}) {
  const { t, language } = useTranslation();
  const format = useFormat();
  const title = t('analysis.groupSets.title');
  const items = MUSCLE_GROUP_NAMES.map(group => ({
    key: group,
    label: t(`muscle.${group}`),
    value: groupSets[group] ?? 0,
    valueLabel: format.number(groupSets[group] ?? 0),
    target: plannedSets[group] ?? 0,
    exercises: (groupExercises[group] ?? []).slice(0, 6).map(exercise => ({
      key: exercise.exerciseKey,
      name: exerciseNameOf(exercise.exerciseKey, language),
      sets: format.number(exercise.sets),
    })),
  }));
  const hasTarget = items.some(item => item.target > 0);
  const summary = items
    .map(item =>
      hasTarget
        ? t('analysis.groupSets.itemWithTarget', { group: item.label, value: item.valueLabel, target: format.number(item.target) })
        : t('analysis.groupSets.item', { group: item.label, value: item.valueLabel })
    )
    .join('; ');
  return (
    <ChartCard
      title={title}
      summary={summary}
      renderChart={emptyText ? null : ids => <BulletBars items={items} band={GUIDE_BAND} {...ids} />}
      table={
        <DataTable
          caption={title}
          columns={[t('analysis.groupSets.group'), t('analysis.groupSets.actual'), t('analysis.groupSets.target')]}
          rows={items.map(item => ({ key: item.key, cells: [item.label, item.valueLabel, hasTarget ? format.number(item.target) : '–'] }))}
        />
      }
      info={
        <>
          <p>{t('analysis.groupSets.note')}</p>
          <p>
            {t(
              hasTarget
                ? 'analysis.groupSets.legendTarget'
                : 'analysis.groupSets.legend'
            )}
          </p>
          {!enoughWeeks && <p>{t('analysis.lowData.weeks')}</p>}
        </>
      }
    >
      {emptyText && <p>{emptyText}</p>}
    </ChartCard>
  );
}

// 6 – New personal records in the range, newest first.
export function RecordsCard({ records, emptyText }) {
  const { t, language } = useTranslation();
  const format = useFormat();
  const value = record =>
    ['heaviestWeight', 'bestE1rm', 'bestSetVolume', 'bestSessionVolume'].includes(record.type)
      ? format.kg(record.type === 'bestE1rm' ? Math.round(record.value * 2) / 2 : record.value)
      : record.type === 'longestHold'
        ? `${format.number(record.value)} s`
        : format.number(record.value);
  return (
    <Card aria-labelledby="recordsTitle">
      <CardHeader id="recordsTitle" title={t('analysis.prs.title')} />
      {emptyText ? (
        <p>{emptyText}</p>
      ) : records.length === 0 ? (
        <p>{t('analysis.prs.empty')}</p>
      ) : (
        <PlainList>
          {records.map(group => (
            <Record key={group.key}>
              <MdStar aria-hidden="true" />
              <span>
                <Link to={paths.exercise(group.exerciseKey)}>{exerciseNameOf(group.exerciseKey, language)}</Link>
                {group.side ? ` (${t(`analysis.side.${group.side}`)})` : ''} ·{' '}
                {group.records.map(record => `${t(`analysis.record.${record.type}`)} ${value(record)}`).join(', ')} ·{' '}
                {format.date(group.date)}
              </span>
            </Record>
          ))}
        </PlainList>
      )}
    </Card>
  );
}

// Most often left out: exercises with the most planned sets not done.
export function SkippedList({ skipped }) {
  const { t, language } = useTranslation();
  if (!skipped.length) return null;
  return (
    <div>
      <Muted>{t('analysis.skipped.title')}</Muted>
      <PlainList>
        {skipped.map(item => (
          <li key={item.exerciseKey}>
            <Link to={paths.exercise(item.exerciseKey)}>{exerciseNameOf(item.exerciseKey, language)}</Link> ·{' '}
            {tCount(t, 'analysis.skipped.sets', item.sets)}
          </li>
        ))}
      </PlainList>
    </div>
  );
}

// Exercises with the most sessions, as links to their history.
export function ExercisesCard({ exercises, emptyText }) {
  const { t, language } = useTranslation();
  return (
    <Card aria-labelledby="exercisesTitle">
      <CardHeader id="exercisesTitle" title={t('analysis.exercises.title')} />
      {emptyText ? (
        <p>{emptyText}</p>
      ) : (
        <PlainList>
          {exercises.map(item => (
            <li key={item.exerciseKey}>
              <Link to={paths.exercise(item.exerciseKey)}>{exerciseNameOf(item.exerciseKey, language)}</Link> ·{' '}
              {tCount(t, 'analysis.exercises.sessions', item.sessions)}
            </li>
          ))}
        </PlainList>
      )}
    </Card>
  );
}

export const percentReference = format => ({ value: ON_PLAN_LINE, label: format.percent(ON_PLAN_LINE) });



const Record = styled.li`
  display: flex;
  align-items: flex-start;
  gap: ${space.sm};
  svg {
    flex-shrink: 0;
    margin-top: 0.2rem;
    color: ${colors.link};
  }
  span {
    min-width: 0;
    overflow-wrap: anywhere;
  }
`;
