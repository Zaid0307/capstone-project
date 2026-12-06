import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import styled, { css } from 'styled-components';
import { MdEventBusy, MdOutlineDeleteForever } from 'react-icons/md';
import SkipDialog from '../components/diary/SkipDialog';
import Presence from '../components/ui/Presence';
import PageLayout from '../components/layout/PageLayout';
import { Field, FormCard } from '../components/planEditor/formStyles';
import Button from '../components/ui/Button';
import IconButton from '../components/ui/IconButton';
import Message from '../components/ui/Message';
import PageTitle, { PageSubtitle } from '../components/ui/PageTitle';
import { useUndo } from '../components/ui/UndoProvider';
import RunningWorkoutBanner from '../components/workout/RunningWorkoutBanner';
import useStartWorkout from '../components/workout/useStartWorkout';
import ScreenReaderOnly from '../components/ui/ScreenReaderOnly';
import StatusIcon from '../components/calendar/StatusIcon';
import { BiDumbbell, BiListCheck, BiPlay, BiSmile, BiTimeFive, BiTrophy } from 'react-icons/bi';
import { chipMotion, duration, easing, rise, STAGGER_MS, staggerStyle } from '../styles/motion';
import { workoutStatus } from '../utils/analysis/adherence';
import { formatDuration } from '../components/workout/workoutText';
import { activityTitle } from '../components/analysis/format';
import { countsForWeek } from '../utils/analysis/activity';
import { recordCountsByWorkout } from '../components/workout/workoutRecords';
import { colors, fontSizes, fonts, fontWeights, radii, sizes, space } from '../styles/tokens';
import { glassSurface, panelSurface, pressable, primaryGlassSurface, sheen } from '../components/ui/glass';
import { useTranslation } from '../i18n/LanguageContext';
import { routes } from '../routes';
import {
  countsAsTraining,
  createFreeWorkout,
  createSkippedWorkout,
  createWorkoutFromPlan,
  isMoved,
  isWorkoutRunning,
  runningWorkout,
  suggestDay,
  filterWorkoutsByPlans,
  toDateKey,
  weekdayOf,
  workoutDuration,
  workoutSummary,
} from '../utils/workoutLog';
import { dayTitle, dayWeekdays, isPlanActive, migratePlan, orderedDays } from '../utils/workoutPlan';

// Entries shown at first and added per "Show more".
const PAGE_SIZE = 20;

// Monday of the week of a date, as date key.
function weekStart(dateKey) {
  const [year, month, day] = dateKey.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() - ((date.getDay() + 6) % 7));
  return toDateKey(date);
}

// The training diary: start or record a training, and every entry so far.
export default function DiaryPage({ plans, workouts, onAddWorkout, onDeleteWorkout }) {
  const { t, language } = useTranslation();
  const showUndo = useUndo();
  const [searchParams] = useSearchParams();
  // Only plans in use can be started; archived plans stay in the entries and filters.
  const allPlans = plans.map(migratePlan).filter(isPlanActive);
  // No plan is chosen in advance: with several plans (e.g. gym and mobility at
  // home) the training always starts with choosing the plan.
  const [planId, setPlanId] = useState(
    () => allPlans.find(plan => plan.id === searchParams.get('plan'))?.id ?? ''
  );
  const [filterPlanIds, setFilterPlanIds] = useState([]);
  const [date, setDate] = useState(() => toDateKey());
  const [chosenDayId, setChosenDayId] = useState(null);
  const [isSkipping, setIsSkipping] = useState(false);
  // The latest entries first; more on request. Rendering hundreds of rows at
  // once made opening the diary slow (300 trainings: about 0.7 s).
  const [shownCount, setShownCount] = useState(PAGE_SIZE);

  const running = runningWorkout(workouts);
  const plan = allPlans.find(item => item.id === planId) ?? null;
  const days = plan ? orderedDays(plan) : [];
  const suggested = plan ? suggestDay(plan, date, workouts) : null;
  const day = days.find(item => item.id === chosenDayId) ?? suggested;

  const formatDate = dateKey =>
    new Date(`${dateKey}T12:00:00`).toLocaleDateString(language, {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  const format = value => value.toLocaleString(language, { maximumFractionDigits: 1 });

  // Only one training runs at a time: while one runs, starting opens it instead
  // (an empty one can be discarded in the banner).
  // Only one training at a time; a double tap does not create a second one.
  const start = useStartWorkout({ running, onAddWorkout });

  function discard(workout) {
    onDeleteWorkout(workout.id);
    showUndo(t('diary.running.discarded'), () => onAddWorkout(workout));
  }

  function recordSkipped(note) {
    setIsSkipping(false);
    onAddWorkout(createSkippedWorkout(plan, day, date, note));
  }

  function handleDelete(workout) {
    onDeleteWorkout(workout.id);
    showUndo(t('diary.deleted', { date: formatDate(workout.date) }), () => onAddWorkout(workout));
  }

  const shown = filterWorkoutsByPlans(workouts, filterPlanIds);
  const sorted = [...shown].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
  const thisWeek = shown.filter(workout => workout.date >= weekStart(toDateKey()));
  // Plans that have entries, also deleted ones, plus free training.
  const filterChoices = [
    ...new Map(
      workouts.filter(workout => workout.plan).map(workout => [workout.plan.planId, workout.plan.planName])
    ),
  ].concat(workouts.some(workout => !workout.plan) ? [['free', t('diary.freeWorkout')]] : []);
  const toggleFilter = id =>
    setFilterPlanIds(filterPlanIds.includes(id) ? filterPlanIds.filter(other => other !== id) : [...filterPlanIds, id]);
  // Trainings without a single done set do not count.
  const weekDone = thisWeek.filter(countsAsTraining);
  const weekSummaries = weekDone.map(workoutSummary);
  const withAdherence = weekSummaries.filter(summary => summary.adherence !== null);
  // New personal bests per entry (E107), over all trainings, not only the filtered ones.
  const recordCounts = recordCountsByWorkout(workouts);

  // "45 min" for a finished training with start and end, else nothing.
  function durationText(workout) {
    if (!workout.startedAt || !workout.finishedAt) return null;
    const milliseconds = workoutDuration(workout);
    // No "0 min" when the length is unknown or under a minute.
    return milliseconds >= 60000 ? formatDuration(milliseconds, t) : null;
  }

  return (
    <PageLayout>
      <PageTitle>{t('diary.title')}</PageTitle>
      <PageSubtitle>{t('diary.v7.subtitle')}</PageSubtitle>

      {running && <RunningWorkoutBanner workout={running} onDiscard={discard} />}




      <section aria-labelledby="diaryEntriesTitle">
        <ScreenReaderOnly as="h2" id="diaryEntriesTitle">
          {t('diary.entriesTitle')}
        </ScreenReaderOnly>
        {filterChoices.length > 1 && (
          <FilterRow role="group" aria-label={t('diary.filterPlans')}>
            <FilterChip type="button" aria-pressed={filterPlanIds.length === 0} onClick={() => setFilterPlanIds([])}>
              {t('diary.allPlans')}
            </FilterChip>
            {filterChoices.map(([id, name]) => (
              <FilterChip key={id} type="button" aria-pressed={filterPlanIds.includes(id)} onClick={() => toggleFilter(id)}>
                {name}
              </FilterChip>
            ))}
          </FilterRow>
        )}
        {sorted.length === 0 ? (
          <Message>
            <p>{t('diary.empty')}</p>
          </Message>
        ) : (
          <EntryList>
            {sorted.slice(0, shownCount).map((workout, index) => {
              const summary = workoutSummary(workout);
              const skipped = workout.status === 'skipped';
              const moved = !skipped && isMoved(workout);
              // Imported other training (E112): type, minutes, source; no sets, and no
              // empty workout page: the link opens the day in the calendar.
              const activity = workout.kind === 'activity';
              const isRunning = isWorkoutRunning(workout);
              // Day name big, plan name as the small line above it.
              const title = activity
                ? activityTitle(workout, t)
                : workout.plan
                  ? workout.plan.dayName || t(`day.${workout.plan.weekday}`)
                  : t('diary.freeWorkout');
              const eyebrow = !activity && workout.plan ? workout.plan.planName : null;
              const minutes = durationText(workout);
              const recordCount = recordCounts.get(workout.id) ?? 0;
              const dateOf = new Date(`${workout.date}T12:00:00`);
              const glyph = activity ? 'other' : skipped ? 'missed' : isRunning ? 'planned' : workoutStatus(workout);
              // Everything the row shows as icons and numbers, once as one text for screen readers.
              const text = activity
                ? [
                    workout.activity?.minutes ? formatDuration(workout.activity.minutes * 60000, t) : null,
                    workout.activity?.source === 'appleHealth' ? t('diary.activity.fromHealth') : null,
                  ]
                    .filter(Boolean)
                    .join(' · ')
                : skipped
                  ? [t('diary.status.skipped'), workout.note].filter(Boolean).join(' · ')
                  : [
                      isRunning
                        ? t('diary.running.title')
                        : moved
                          ? t('diary.status.moved', { day: t(`day.${workout.plan.weekday}`) })
                          : t('diary.status.done'),
                      t('diary.setsDone', { done: summary.doneSets, planned: summary.plannedSets }),
                      summary.volume ? `${format(summary.volume)} kg` : null,
                      summary.adherence !== null ? t('diary.adherence', { percent: Math.round(summary.adherence * 100) }) : null,
                      minutes,
                      recordCount === 1
                        ? t('diary.records.one')
                        : recordCount > 1
                          ? t('diary.records.many', { count: recordCount })
                          : null,
                      workout.feeling
                        ? t('workout.feeling.value', { value: workout.feeling, label: t(`workout.feeling.${workout.feeling}`) })
                        : null,
                    ]
                      .filter(Boolean)
                      .join(' · ');
              return (
                <Entry key={workout.id} $isSkipped={skipped} style={staggerStyle(index)}>
                  {/* V10: date block, title, icon chips and a status glyph; the whole row opens the entry. */}
                  <RowLink
                    to={activity ? `${routes.calendar}?day=${workout.date}` : routes.workout(workout.id)}
                    aria-labelledby={`${workout.id}-title`}
                    aria-describedby={`${workout.id}-text`}
                  >
                    <DateBlock aria-hidden="true">
                      <b>{dateOf.getDate()}</b>
                      <small>{dateOf.toLocaleDateString(language, { weekday: 'short' })}</small>
                    </DateBlock>
                    <Body>
                      <ScreenReaderOnly id={`${workout.id}-title`}>{eyebrow ? `${eyebrow} · ${title}` : title}</ScreenReaderOnly>
                      <span aria-hidden="true">
                        {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
                        <EntryTitle>{title}</EntryTitle>
                      </span>
                      <Chips aria-hidden="true">
                        {!activity && !skipped && (
                          <Fact>
                            <BiListCheck />
                            {summary.doneSets}
                          </Fact>
                        )}
                        {!activity && !skipped && summary.volume > 0 && (
                          <Fact>
                            <BiDumbbell />
                            {format(summary.volume)} kg
                          </Fact>
                        )}
                        {(activity ? workout.activity?.minutes > 0 : minutes) && (
                          <Fact>
                            <BiTimeFive />
                            {activity ? formatDuration(workout.activity.minutes * 60000, t) : minutes}
                          </Fact>
                        )}
                        {workout.feeling && (
                          <Fact>
                            <BiSmile />
                            {workout.feeling}
                          </Fact>
                        )}
                        {recordCount > 0 && (
                          <Fact>
                            <BiTrophy />
                            {recordCount}
                          </Fact>
                        )}
                      </Chips>
                    </Body>
                    <Glyph aria-hidden="true">
                      <StatusIcon status={glyph} />
                    </Glyph>
                  </RowLink>
                  <ScreenReaderOnly id={`${workout.id}-text`}>{[formatDate(workout.date), text].filter(Boolean).join(' · ')}</ScreenReaderOnly>
                  <IconButton
                    aria-label={t('diary.delete', { date: formatDate(workout.date) })}
                    title={t('diary.delete', { date: formatDate(workout.date) })}
                    onClick={() => handleDelete(workout)}
                  >
                    <MdOutlineDeleteForever />
                  </IconButton>
                </Entry>
              );
            })}
          </EntryList>
        )}
        {sorted.length > shownCount && (
          <More>
            <Button $variant="secondary" onClick={() => setShownCount(count => count + PAGE_SIZE)}>
              {t('diary.v7.more', { count: Math.min(PAGE_SIZE, sorted.length - shownCount) })}
            </Button>
          </More>
        )}
      </section>
      <StartPanel aria-labelledby="diaryWeekTitle">
        <SectionTitle id="diaryWeekTitle">{t('diary.weekTitle')}</SectionTitle>
        <Stats>
          <div>
            <dt>{t('diary.stats.trainings')}</dt>
            <dd>{thisWeek.filter(countsForWeek).length}</dd>
          </div>
          <div>
            <dt>{t('diary.stats.skipped')}</dt>
            <dd>{thisWeek.filter(workout => workout.status === 'skipped').length}</dd>
          </div>
          <div>
            <dt>{t('diary.stats.sets')}</dt>
            <dd>{weekSummaries.reduce((total, summary) => total + summary.doneSets, 0)}</dd>
          </div>
          <div>
            <dt>{t('diary.stats.volume')}</dt>
            <dd>{format(weekSummaries.reduce((total, summary) => total + summary.volume, 0))} kg</dd>
          </div>
          <div>
            <dt>{t('diary.stats.adherence')}</dt>
            <dd>
              {withAdherence.length
                ? `${Math.round((withAdherence.reduce((total, summary) => total + summary.adherence, 0) / withAdherence.length) * 100)} %`
                : '–'}
            </dd>
          </div>
        </Stats>
      </StartPanel>
      <StartPanel aria-labelledby="diaryStartTitle">
        <SectionTitle id="diaryStartTitle">{t('diary.startTitle')}</SectionTitle>
        {allPlans.length === 0 ? (
          <p>
            {t('diary.noPlans')} <Link to={routes.newPlan}>{t('diary.createPlan')}</Link>
          </p>
        ) : (
          <>
            <Fields>
              <Field>
                <FieldLabel htmlFor="diaryPlan">{t('diary.plan')}</FieldLabel>
                <GlassSelect
                  id="diaryPlan"
                  value={planId}
                  onChange={event => {
                    setPlanId(event.target.value);
                    setChosenDayId(null);
                  }}
                >
                  <option value="" disabled>
                    {t('diary.choosePlan')}
                  </option>
                  {allPlans.map(item => (
                    <option key={item.id} value={item.id}>
                      {item.nameOfWorkout}
                    </option>
                  ))}
                </GlassSelect>
              </Field>
              <Field>
                <FieldLabel htmlFor="diaryDay">{t('diary.day')}</FieldLabel>
                <GlassSelect
                  id="diaryDay"
                  value={day?.id ?? ''}
                  disabled={!plan}
                  onChange={event => setChosenDayId(event.target.value)}
                >
                  {days.map(item => (
                    <option key={item.id} value={item.id}>
                      {dayTitle(item, plan.schedule, t)}
                      {item.name && plan.schedule.type !== 'rotation' ? ` – ${item.name}` : ''}
                    </option>
                  ))}
                </GlassSelect>
              </Field>
              <Field>
                <FieldLabel htmlFor="diaryDate">{t('diary.date')}</FieldLabel>
                <GlassInput id="diaryDate" type="date" value={date} onChange={event => event.target.value && setDate(event.target.value)} />
              </Field>
            </Fields>
            {day && plan.schedule.type !== 'rotation' && dayWeekdays(day).length > 0 && !dayWeekdays(day).includes(weekdayOf(date)) && (
              <Muted>{t('diary.movedHint', { day: dayTitle(day, plan.schedule, t) })}</Muted>
            )}
            <Buttons>
              <StartButton disabled={!day} onClick={() => start(() => createWorkoutFromPlan(plan, day, date, workouts))}>
                <BiPlay aria-hidden="true" />
                {t('diary.start')}
              </StartButton>
              <Button $variant="secondary" disabled={!day} aria-label={t('diary.recordSkipped')} aria-haspopup="dialog" onClick={() => setIsSkipping(true)}>
                <MdEventBusy aria-hidden="true" />
                {t('diary.recordSkippedShort')}
              </Button>
            </Buttons>
            <Presence show={Boolean(isSkipping && day)}>
              <SkipDialog
                subject={plan && day ? `${plan.nameOfWorkout} · ${dayTitle(day, plan.schedule, t)} · ${formatDate(date)}` : ''}
                onConfirm={recordSkipped}
                onCancel={() => setIsSkipping(false)}
              />
            </Presence>
          </>
        )}
        <div>
          <Button $variant="secondary" onClick={() => start(() => createFreeWorkout(date))}>
            {t('diary.startFree')}
          </Button>
        </div>
      </StartPanel>
    </PageLayout>
  );
}

// One row that scrolls sideways on phones; the padding keeps focus rings visible.
const FilterRow = styled.div`
  display: flex;
  gap: ${space.sm};
  margin: calc(-1 * ${space.sm});
  padding: ${space.sm};
  overflow-x: auto;
  & > * {
    flex-shrink: 0;
  }
`;

const FilterChip = styled.button`
  ${chipMotion}
  min-height: ${sizes.touchTarget};
  padding: 0 ${space.md};
  border-radius: ${radii.pill};
  color: ${colors.text};
  ${glassSurface}
  ${sheen()}
  ${pressable}
  &[aria-pressed='true'] {
    ${primaryGlassSurface}
    font-weight: ${fontWeights.medium};
  }
`;

const SectionTitle = styled.h2`
  font-size: ${fontSizes.section};
`;

// V10 start panel: calm panel, glass fields, volt "Start" and glass "Skipped".
const StartPanel = styled(FormCard)`
  border: 1px solid ${colors.line};
  background: ${colors.panel};
  box-shadow: none;
  backdrop-filter: none;
  -webkit-backdrop-filter: none;
`;

const FieldLabel = styled.label`
  color: ${colors.textMuted};
  font-size: ${fontSizes.caption};
  font-weight: ${fontWeights.bold};
`;

const glassField = css`
  width: 100%;
  min-width: 0;
  min-height: ${sizes.touchTarget};
  padding: 0 ${space.md};
  border-radius: ${radii.small};
  color: ${colors.text};
  font: inherit;
  ${glassSurface}
  &:disabled {
    opacity: 0.5;
  }
`;

const GlassSelect = styled.select`
  ${glassField}
`;

const GlassInput = styled.input`
  ${glassField}
`;

const StartButton = styled(Button)`
  flex: 1 1 12rem;
  min-height: 56px;
  border-radius: ${radii.pill};
`;

const Fields = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(9rem, 100%), 1fr));
  gap: ${space.sm};
  align-items: end;
`;

const Buttons = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${space.sm};
  & > * {
    min-height: 56px;
  }
`;

const Muted = styled.p`
  color: ${colors.textMuted};
  font-size: ${fontSizes.caption};
`;

const Stats = styled.dl`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(9rem, 100%), 1fr));
  gap: ${space.sm};
  div {
    display: flex;
    flex-direction: column-reverse;
    padding: ${space.md};
    border-radius: ${radii.small};
    ${panelSurface}
  }
  dt {
    color: ${colors.textMuted};
    font-size: ${fontSizes.caption};
  }
  dd {
    font-family: ${fonts.heading};
    font-size: 2rem;
    font-weight: ${fontWeights.display};
    line-height: 1.1;
    font-variant-numeric: tabular-nums;
  }
`;

// Entries as glass rows, 12 px apart.
const EntryList = styled.ul`
  display: grid;
  gap: ${space.md};
  margin-top: ${space.md};
  list-style: none;
`;

// The row and its delete button side by side; a missed training is quieter.
const Entry = styled.li`
  display: flex;
  align-items: center;
  gap: ${space.xs};
  opacity: ${props => (props.$isSkipped ? 0.75 : 1)};
  animation: ${rise} ${duration.base} ${easing.smooth} backwards;
  animation-delay: calc(var(--i, 0) * ${STAGGER_MS}ms);
  & > :first-child {
    flex: 1 1 0;
    min-width: 0;
  }
`;

const RowLink = styled(Link)`
  display: flex;
  align-items: center;
  gap: ${space.md};
  min-height: 76px;
  padding: ${space.md} ${space.lg} ${space.md} ${space.md};
  border-radius: ${radii.small};
  color: ${colors.text};
  text-decoration: none;
  ${glassSurface}
  ${sheen()}
  ${pressable}
`;

// Big day number with the weekday below.
const DateBlock = styled.span`
  position: relative;
  z-index: 1;
  display: grid;
  flex-shrink: 0;
  justify-items: center;
  width: 3rem;
  line-height: 1;
  b {
    font-family: ${fonts.heading};
    font-size: 2rem;
    font-weight: ${fontWeights.display};
    font-variant-numeric: tabular-nums;
  }
  small {
    margin-top: 2px;
    color: ${colors.textMuted};
    font-size: 0.75rem;
    text-transform: uppercase;
  }
`;

const Body = styled.span`
  position: relative;
  z-index: 1;
  display: grid;
  flex: 1 1 auto;
  gap: ${space.xs};
  min-width: 0;
`;

const Eyebrow = styled.span`
  display: block;
  color: ${colors.textMuted};
  font-size: 0.75rem;
  overflow-wrap: anywhere;
`;

const EntryTitle = styled.span`
  display: -webkit-box;
  overflow: hidden;
  font-size: 1.125rem;
  font-weight: ${fontWeights.bold};
  line-height: 1.2;
  overflow-wrap: anywhere;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
`;

const Chips = styled.span`
  display: flex;
  flex-wrap: wrap;
  gap: ${space.xs} ${space.md};
`;

const Fact = styled.span`
  display: inline-flex;
  align-items: center;
  gap: ${space.xs};
  color: ${colors.textMuted};
  font-size: ${fontSizes.caption};
  font-variant-numeric: tabular-nums;
  svg {
    color: ${colors.accent};
    font-size: 1.125rem;
  }
`;

const Glyph = styled.span`
  position: relative;
  z-index: 1;
  display: inline-flex;
  flex-shrink: 0;
  font-size: 1.75rem;
`;

const More = styled.div`
  display: grid;
  justify-items: center;
  margin-top: ${space.md};
`;
