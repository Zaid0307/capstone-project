import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import styled from 'styled-components';
import { MdChevronLeft, MdChevronRight } from 'react-icons/md';
import PageLayout from '../components/layout/PageLayout';
import Button from '../components/ui/Button';
import ListRow from '../components/ui/ListRow';
import Message from '../components/ui/Message';
import PrimaryAction from '../components/ui/PrimaryAction';
import PageTitle, { PageSubtitle } from '../components/ui/PageTitle';
import { useTranslation } from '../i18n/LanguageContext';
import { colors, fonts, fontWeights, radii, sizes, space } from '../styles/tokens';
import PlateButton from '../components/ui/PlateButton';
import ScreenReaderOnly from '../components/ui/ScreenReaderOnly';
import { glassSurface, panelSurface, pressable, primaryGlassSurface } from '../components/ui/glass';
import {
  addDays,
  calendarMonth,
  defaultFilters,
  filterWorkouts,
  filtersToSearch,
  isDateKey,
  isMonthKey,
  monthKeyOf,
  parseFilters,
  shiftMonth,
  weekKeyOf,
} from '../utils/analysis';
import { countsForWeek } from '../utils/analysis/activity';
import { isMissedSession } from '../utils/analysis/calendar';
import { createWorkoutFromPlan, runningWorkout, toDateKey } from '../utils/workoutLog';
import useStartWorkout from '../components/workout/useStartWorkout';
import { routes } from '../routes';
import { migratePlan } from '../utils/workoutPlan';
import memoizeLast from '../utils/memoizeLast';
import { tCount, useFormat, workoutTitle } from '../components/analysis/format';
import PlanChips, { planChoices } from '../components/analysis/PlanChips';
import { Card as BaseCard, CardTitle as BaseCardTitle, Muted } from '../components/analysis/styles';
import MonthGrid from '../components/calendar/MonthGrid';
import DayDetails, { sessionTitle } from '../components/calendar/DayDetails';
import MonthList from '../components/calendar/MonthList';
import WeekView from '../components/calendar/WeekView';

const VIEWS = ['month', 'week', 'list'];
import { CalendarLegend } from '../components/calendar/StatusIcon';

// From this many trainings on, the first visit works out the month in a task of its own.
const LARGE_DIARY = 200;
const migratePlans = memoizeLast(plans => plans.map(migratePlan));
// Weeks of one month for the shown plans (planKey: the plan ids joined by ",").
const monthOf = memoizeLast((allPlans, workouts, planKey, month, today) => {
  const planIds = planKey ? planKey.split(',') : [];
  const shownPlans = planIds.length ? allPlans.filter(plan => planIds.includes(plan.id)) : allPlans;
  return calendarMonth(shownPlans, filterWorkouts(workouts, { ...defaultFilters(), plans: planIds }), month, today);
});

// Calendar (spec 4.6): month with a status per day, details of the chosen day with
// plan versus actual, and the entries of the month as a list. View, month, day
// and plan filter live in the URL (?view=week&month=2026-11&day=2026-11-13&plans=a,b).
// Views: 'month' (grid, default), 'week' (seven days as a list), 'list' (entries).
// `today` can be passed for tests; it defaults to the local date. Without
// onAddWorkout / onDeleteWorkout the day details only show, they offer no changes.
export default function CalendarPage({ plans = [], workouts = [], today: todayProp, onAddWorkout, onDeleteWorkout }) {
  const { t } = useTranslation();
  const format = useFormat();
  const [searchParams, setSearchParams] = useSearchParams();
  const today = todayProp ?? toDateKey();

  const filters = parseFilters(searchParams);
  const dayParam = searchParams.get('day');
  const selectedDate = isDateKey(dayParam) ? dayParam : null;
  const monthParam = searchParams.get('month');
  const month = isMonthKey(monthParam) ? monthParam : monthKeyOf(selectedDate ?? today);
  const viewParam = searchParams.get('view');
  const view = VIEWS.includes(viewParam) ? viewParam : 'month';

  const allPlans = migratePlans(plans);
  const plansById = useMemo(() => new Map(allPlans.map(plan => [plan.id, plan])), [allPlans]);
  // E108: a missed planned training of this week can be caught up today.
  const start = useStartWorkout({ running: runningWorkout(workouts), onAddWorkout });
  const catchUp = (plan, day) => start(() => createWorkoutFromPlan(plan, day, today, workouts));
  // One month of plans and entries, cached across renders and visits (E140: the
  // month took up to 0.2 s per visit on a phone-like CPU with 600 trainings).
  const planIds = filters.plans;
  // With a large diary the month is worked out in a task of its own on the first
  // visit, so the page answers at once (E144); then it comes from the cache.
  const monthReady =
    workouts.length <= LARGE_DIARY || monthOf.isCached(allPlans, workouts, planIds.join(','), month, today);
  const [, setComputed] = useState(0);
  useEffect(() => {
    if (monthReady) return undefined;
    const timer = setTimeout(() => {
      monthOf(allPlans, workouts, planIds.join(','), month, today);
      setComputed(count => count + 1);
    }, 0);
    return () => clearTimeout(timer);
  });
  if (!monthReady) {
    return (
      <PageLayout>
        <PageTitle>{t('calendar.title')}</PageTitle>
        <PageSubtitle>{format.month(month)}</PageSubtitle>
        <p role="status">{t('account.loading')}</p>
      </PageLayout>
    );
  }
  const weeks = monthOf(allPlans, workouts, planIds.join(','), month, today);

  const days = weeks.flatMap(week => week.days);
  const selectedDay = days.find(day => day.date === selectedDate) ?? null;
  // The one tab stop of the grid: the chosen day, else today, else the 1st.
  const focusDate = selectedDay?.date ?? (today.startsWith(month) ? today : `${month}-01`);

  function update(changes, { replace = false } = {}) {
    const next = { plans: filters.plans, month, day: selectedDate, view, ...changes };
    const params = new URLSearchParams(filtersToSearch({ ...defaultFilters(), plans: next.plans }));
    if (next.view !== 'month') params.set('view', next.view);
    if (next.month && next.month !== monthKeyOf(today)) params.set('month', next.month);
    if (next.day) params.set('day', next.day);
    setSearchParams(params, { replace });
  }

  const selectDay = date => update({ day: date, month: monthKeyOf(date) }, { replace: true });
  const choices = planChoices(allPlans, workouts, t);

  function labelOf(day) {
    const parts = [format.dateLong(day.date)];
    if (day.isToday) parts.unshift(t('calendar.today'));
    const status = t(`calendar.status.${day.status}`);
    const done = day.workouts.filter(countsForWeek);
    let detail = '';
    if (['onPlan', 'deviated', 'other'].includes(day.status)) {
      detail = done.map(workout => workoutTitle(workout, t)).join(', ');
    } else if (day.status === 'missed' || day.status === 'planned') {
      const sessions = day.planned.filter(session => (day.status === 'missed' ? isMissedSession(session) : session.state !== 'done'));
      const skipped = day.workouts.filter(workout => workout.status === 'skipped');
      detail = [...new Set([...sessions.map(session => sessionTitle(session, plansById, t)), ...skipped.map(workout => workoutTitle(workout, t))])].join(', ');
      const reason = skipped.find(workout => workout.note)?.note;
      if (reason) detail += ` (${t('calendar.reason', { reason })})`;
    }
    parts.push(detail ? `${status}: ${detail}` : status);
    if (done.length > 1) parts.push(tCount(t, 'calendar.list.workouts', done.length));
    return parts.join(', ');
  }

  // Row "Today · Full body A": what is planned for today and whether it is done.
  const todayRow = (() => {
    // The shown month already holds today when it is the current one (and no plan
    // filter hides a plan); only otherwise is the current month worked out again.
    const source =
      month === monthKeyOf(today) && filters.plans.length === 0
        ? weeks
        : monthOf(allPlans, workouts, '', monthKeyOf(today), today);
    const day = source.flatMap(week => week.days).find(item => item.isToday);
    const session = day?.planned[0] ?? null;
    if (!session) return { title: t('calendar.v7.todayRest'), description: t('calendar.v7.restText') };
    return {
      title: t('calendar.v7.today', { name: sessionTitle(session, plansById, t) }),
      description: t(session.state === 'done' ? 'calendar.v7.done' : 'calendar.v7.planned'),
    };
  })();

  const previous = shiftMonth(month, -1);
  const next = shiftMonth(month, 1);

  // The week view shows the week of the chosen day, else of today, else the 1st.
  const weekAnchor = focusDate;
  const shownWeek = weeks.find(week => week.days.some(day => day.date === weekAnchor)) ?? weeks[0];
  const moveWeek = step => {
    const date = addDays(weekAnchor, step * 7);
    update({ day: date, month: monthKeyOf(date) }, { replace: true });
  };

  const details = selectedDay ? (
    <DayDetails
      key={selectedDay.date}
      day={selectedDay}
      plansById={plansById}
      onAddWorkout={onAddWorkout}
      onDeleteWorkout={onDeleteWorkout}
      onCatchUp={onAddWorkout ? catchUp : undefined}
    />
  ) : (
    <Muted>{t('calendar.chooseDay')}</Muted>
  );

  const monthHeader = (
    <MonthHeader>
      <PlateButton aria-label={t('calendar.previousMonth', { month: format.month(previous) })} onClick={() => update({ month: previous, day: null })}>
        <MdChevronLeft aria-hidden="true" />
      </PlateButton>
      <CardTitle id="calendarMonthTitle" aria-live="polite">
        {format.month(month)}
      </CardTitle>
      <PlateButton aria-label={t('calendar.nextMonth', { month: format.month(next) })} onClick={() => update({ month: next, day: null })}>
        <MdChevronRight aria-hidden="true" />
      </PlateButton>
    </MonthHeader>
  );

  const goToday = month !== monthKeyOf(today) && (
    <div>
      <Button $variant="secondary" onClick={() => update({ month: monthKeyOf(today), day: today })}>
        {t('calendar.goToday')}
      </Button>
    </div>
  );

  return (
    <PageLayout>
      <PageTitle>{t('calendar.title')}</PageTitle>
      <PageSubtitle>{format.month(month)}</PageSubtitle>

      {/* Nothing yet (E102): say what the calendar will show and what to do first. */}
      {allPlans.length === 0 && workouts.length === 0 && (
        <Message>
          <p>{t('calendar.v7.empty')}</p>
          <PrimaryAction as={Link} to={routes.newPlan}>
            {t('calendar.v7.emptyAction')}
          </PrimaryAction>
        </Message>
      )}

      {choices.length > 1 && (
        <PlanChips choices={choices} selected={filters.plans} onChange={planIds => update({ plans: planIds })} />
      )}

      <ViewSwitch role="group" aria-label={t('calendar.view.label')}>
        {VIEWS.map(item => (
          <button key={item} type="button" aria-pressed={view === item} onClick={() => update({ view: item }, { replace: true })}>
            {t(`calendar.view.${item}`)}
          </button>
        ))}
      </ViewSwitch>

      {view === 'month' && (
        <>
          <Card aria-labelledby="calendarMonthTitle">
            {monthHeader}
            {goToday}
            <MonthGrid
              weeks={weeks}
              focusDate={focusDate}
              selectedDate={selectedDate}
              onSelect={selectDay}
              labelOf={labelOf}
              titleId="calendarMonthTitle"
            />
            <ScreenReaderOnly>{t('calendar.keyboardHint')}</ScreenReaderOnly>
            <CalendarLegend />
          </Card>
          {details}
          {/* Figma V7 18-295: today's training and the way to the diary as rows. */}
          <Rows>
            <ListRow title={todayRow.title} description={todayRow.description} />
            <ListRow to={routes.diary} title={t('calendar.v7.diary')} description={t('calendar.v7.diaryText')} />
          </Rows>
        </>
      )}

      {view === 'week' && (
        <>
          <Card aria-labelledby="calendarWeekTitle">
            <MonthHeader>
              <PlateButton aria-label={t('calendar.previousWeek')} onClick={() => moveWeek(-1)}>
                <MdChevronLeft aria-hidden="true" />
              </PlateButton>
              <CardTitle id="calendarWeekTitle" aria-live="polite">
                {t('calendar.weekTitle', {
                  number: Number.parseInt(weekKeyOf(shownWeek.days[0].date).slice(6), 10),
                  from: format.dateShort(shownWeek.days[0].date),
                  to: format.dateShort(shownWeek.days[6].date),
                })}
              </CardTitle>
              <PlateButton aria-label={t('calendar.nextWeek')} onClick={() => moveWeek(1)}>
                <MdChevronRight aria-hidden="true" />
              </PlateButton>
            </MonthHeader>
            {!shownWeek.days.some(day => day.isToday) && (
              <div>
                <Button $variant="secondary" onClick={() => update({ month: monthKeyOf(today), day: today })}>
                  {t('calendar.goToday')}
                </Button>
              </div>
            )}
            <WeekView
              week={shownWeek}
              selectedDate={selectedDate}
              onSelect={selectDay}
              labelOf={labelOf}
              format={format}
              titleId="calendarWeekTitle"
            />
          </Card>
          {details}
        </>
      )}

      {view === 'list' && (
        <Card aria-labelledby="calendarListTitle">
          {monthHeader}
          {goToday}
          <ListTitle id="calendarListTitle">{t('calendar.list.title', { month: format.month(month) })}</ListTitle>
          <MonthList weeks={weeks} month={month} titleId="calendarListTitle" />
        </Card>
      )}
    </PageLayout>
  );
}

// Three views as toggle buttons in one row, each at least 44 px high.
const Rows = styled.div`
  display: grid;
  gap: ${space.md};
`;

const ViewSwitch = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: ${space.xs};
  padding: ${space.xs};
  border-radius: ${radii.pill};
  ${glassSurface}
  button {
    min-height: ${sizes.touchTarget};
    border: 0;
    border-radius: ${radii.pill};
    background: transparent;
    color: ${colors.text};
    font-weight: ${fontWeights.medium};
    ${pressable}
  }
  button[aria-pressed='true'] {
    ${primaryGlassSurface}
    font-weight: ${fontWeights.bold};
  }
`;

// Calendar content sits on a calm dark panel (V10).
const Card = styled(BaseCard)`
  ${panelSurface}
`;

// Month or week name: big, in the display font.
const CardTitle = styled(BaseCardTitle)`
  font-family: ${fonts.heading};
  font-size: 2rem;
  font-weight: ${fontWeights.display};
  line-height: 1;
  text-transform: uppercase;
`;

const MonthHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: ${space.sm};
  min-width: 0;
  h2 {
    flex: 1 1 auto;
    min-width: 0;
    text-align: center;
  }
`;

const ListTitle = styled(BaseCardTitle)`
  margin-bottom: ${space.md};
`;
