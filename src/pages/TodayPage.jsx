import { lazy, Suspense } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useLocalStorage } from 'usehooks-ts';
import styled from 'styled-components';
import { BiPlusCircle } from 'react-icons/bi';
import PageLayout from '../components/layout/PageLayout';
import Button from '../components/ui/Button';
import ExerciseMedia from '../components/ui/ExerciseMedia';
import Message from '../components/ui/Message';
import PageTitle, { PageSubtitle } from '../components/ui/PageTitle';
import { useUndo } from '../components/ui/UndoProvider';
import TodayGoals from '../components/progress/TodayGoals';
import MissedTrainings from '../components/workout/MissedTrainings';
import RunningWorkoutBanner from '../components/workout/RunningWorkoutBanner';
import useStartWorkout from '../components/workout/useStartWorkout';
import MediaPanel from '../components/ui/MediaPanel';
import Metric, { MetricGrid } from '../components/ui/Metric';
import PrimaryAction from '../components/ui/PrimaryAction';
import { colors, fontSizes, fontWeights, sizes, space } from '../styles/tokens';
import { useTranslation } from '../i18n/LanguageContext';
import { routes } from '../routes';
import { weekGoal } from '../utils/analysis/weekGoal';
import { openSessionsOfWeek } from '../utils/analysis/calendar';
import {
  countsAsTraining,
  createFreeWorkout,
  createSkippedWorkout,
  createWorkoutFromPlan,
  daySetCount,
  estimateDayMinutes,
  isWorkoutRunning,
  runningWorkout,
  suggestDay,
  toDateKey,
  weekdayOf,
} from '../utils/workoutLog';
import { WEEKDAYS, dayTitle, dayWeekdays, entryName, isPlanActive, migratePlan, orderedDays } from '../utils/workoutPlan';

// Remembered on this device once the introduction was done or skipped.
const ONBOARDING_KEY = 'onboardingDone';

// The first-steps guide needs the plan templates and with them the exercise
// catalog (~380 kB); both load only when the guide is shown, not with the app
// start (E145).
const Onboarding = lazy(() => import('../components/onboarding/Onboarding'));
const templateToPlan = async (template, language) => (await import('../data/planTemplates')).templateToPlan(template, language);

// What is due today in each active plan, started with one tap. Weekday plans
// say honestly when today is a rest day and name the next training day.
function todayOf(plan, today, workouts) {
  // A running or empty training is not "done"; starting again opens the running one.
  const doneToday = workouts.find(
    workout =>
      workout.plan?.planId === plan.id &&
      workout.date === today &&
      countsAsTraining(workout) &&
      !isWorkoutRunning(workout)
  );
  if (plan.schedule?.type === 'rotation') {
    return { day: suggestDay(plan, today, workouts), isRestDay: false, doneToday };
  }
  const weekday = weekdayOf(today);
  const day = orderedDays(plan).find(item => dayWeekdays(item).includes(weekday)) ?? null;
  if (day) return { day, isRestDay: false, doneToday };
  // The next training day: the day with the nearest of its weekdays after today.
  const distance = item => (WEEKDAYS.indexOf(item) - WEEKDAYS.indexOf(weekday) + 7) % 7;
  const nearest = item => Math.min(...dayWeekdays(item).map(distance));
  const next = [...plan.days].filter(item => dayWeekdays(item).length).sort((a, b) => nearest(a) - nearest(b))[0];
  return { day: null, next, isRestDay: true, doneToday };
}

// "Good morning" until 11, "Hello" during the day, "Good evening" from 18.
function greetingKey(hour) {
  if (hour < 11) return 'today.greeting.morning';
  if (hour < 18) return 'today.greeting.day';
  return 'today.greeting.evening';
}

// Start page in the layout of the Figma page "V7 · Studio & Glass" (18-7): the
// first exercise of the next training on the media surface, the training with
// its main action and two metrics (trainings this week, weeks in a row).
// onDeleteWorkout is optional: with it, an empty running training can be discarded here.
// onAddPlan is optional: with it, the first start offers a suggested plan (E101).
export default function TodayPage({ plans, workouts, onAddWorkout, onAddPlan, onDeleteWorkout }) {
  const { t, language } = useTranslation();
  const navigate = useNavigate();
  const showUndo = useUndo();
  const running = runningWorkout(workouts);
  const today = toDateKey();
  const activePlans = plans.map(migratePlan).filter(isPlanActive);
  // The first start: no plan yet and the introduction neither done nor skipped.
  const [onboardingDone, setOnboardingDone] = useLocalStorage(ONBOARDING_KEY, false);
  const showOnboarding = Boolean(onAddPlan) && plans.length === 0 && !onboardingDone;

  // Only one training at a time; a double tap does not create a second one.
  const start = useStartWorkout({ running, onAddWorkout });

  function discard(workout) {
    onDeleteWorkout(workout.id);
    showUndo(t('diary.running.discarded'), () => onAddWorkout(workout));
  }

  // Trainings of this week; those without a single done set do not count.
  // Weekly goal: the most planned days of the active plans (as in the analysis).
  // Weekly goal and streak from the one source (E134): the same numbers as the
  // summary, the analysis and the rings.
  const { done, target, streak } = weekGoal(workouts, activePlans, today);
  const dues = activePlans.map(plan => ({ plan, ...todayOf(plan, today, workouts) }));
  // The media surface shows the first exercise of the first training that is due.
  const firstDue = dues.find(item => item.day && !item.doneToday);
  const firstEntry = firstDue?.day.entries[0] ?? null;
  // Planned trainings missed so far this week (E108): catch up or skip.
  const missed = openSessionsOfWeek(activePlans, workouts, today);

  return (
    <PageLayout>
      <PageTitle>{t('today.title')}</PageTitle>
      <PageSubtitle>{t(greetingKey(new Date().getHours()))}</PageSubtitle>

      {running && <RunningWorkoutBanner workout={running} onDiscard={onDeleteWorkout ? discard : undefined} />}

      {firstEntry && (
        <MediaPanel
          title={entryName(firstEntry, language)}
          subtitle={t('today.media.sub', { day: firstDue.day.name || dayTitle(firstDue.day, firstDue.plan.schedule, t) })}
        >
          <ExerciseMedia exerciseId={firstEntry.exerciseId} name={entryName(firstEntry, language)} />
        </MediaPanel>
      )}

      {showOnboarding ? (
        <Suspense fallback={<p role="status">{t('account.loading')}</p>}>
          <Onboarding
            onCreate={async template => onAddPlan(await templateToPlan(template, language))}
            onDone={() => setOnboardingDone(true)}
          />
        </Suspense>
      ) : activePlans.length === 0 ? (
        <Message>
          <p>{t('today.noPlans')}</p>
          <Button onClick={() => navigate(routes.newPlan)}>
            <BiPlusCircle aria-hidden="true" />
            {t('plans.create')}
          </Button>
        </Message>
      ) : (
        <PlanList aria-label={t('today.activePlans')}>
          {dues.map(({ plan, day, next, isRestDay, doneToday }) => {
            const minutes = day ? estimateDayMinutes(day) : null;
            return (
              <li key={plan.id}>
                <Label>
                  {t('today.next.label')}
                  {activePlans.length > 1 && ` · ${plan.nameOfWorkout}`}
                </Label>
                {doneToday ? (
                  <>
                    <DayName>{plan.nameOfWorkout}</DayName>
                    <Meta>{t('today.doneToday')}</Meta>
                    <Button $variant="secondary" onClick={() => navigate(routes.workout(doneToday.id))}>
                      {t('today.openTraining')}
                    </Button>
                  </>
                ) : isRestDay ? (
                  <>
                    <DayName>{next ? next.name || dayTitle(next, plan.schedule, t) : plan.nameOfWorkout}</DayName>
                    <Meta>
                      {next ? t('today.restDayNext', { day: dayTitle(next, plan.schedule, t) }) : t('today.restDay')}
                    </Meta>
                    <Button $variant="secondary" onClick={() => navigate(routes.diaryForPlan(plan.id))}>
                      {t('today.trainAnyway')}
                    </Button>
                  </>
                ) : (
                  <>
                    <DayName>{day.name || dayTitle(day, plan.schedule, t)}</DayName>
                    <Meta>
                      {minutes
                        ? t('today.next.size', { exercises: day.entries.length, minutes, sets: daySetCount(day) })
                        : t('today.next.sizeShort', { exercises: day.entries.length, sets: daySetCount(day) })}
                    </Meta>
                    <PrimaryAction onClick={() => start(() => createWorkoutFromPlan(plan, day, today, workouts))}>
                      {t('diary.start')}
                    </PrimaryAction>
                    <TextButton type="button" onClick={() => navigate(routes.diaryForPlan(plan.id))}>
                      {t('today.otherDay')}
                    </TextButton>
                  </>
                )}
              </li>
            );
          })}
        </PlanList>
      )}

      {missed.length > 0 && (
        <MissedTrainings
          sessions={missed}
          plans={activePlans}
          onCatchUp={({ plan, day }) => start(() => createWorkoutFromPlan(plan, day, today, workouts))}
          onSkip={({ plan, day, session }, note) => onAddWorkout(createSkippedWorkout(plan, day, session.date, note))}
        />
      )}

      {/* Without plan and without trainings the numbers say nothing yet (E102). */}
      {(activePlans.length > 0 || workouts.length > 0) && (
        <MetricGrid>
          <Metric value={`${done} / ${target}`} unit={t('today.metric.week')} />
          <Metric value={streak} unit={t(streak === 1 ? 'today.metric.streakOne' : 'today.metric.streak')} />
        </MetricGrid>
      )}

      <TodayGoals plans={activePlans} workouts={workouts} today={today} />

      <Footer>
        <Button $variant="secondary" onClick={() => start(() => createFreeWorkout(today))}>
          {t('diary.startFree')}
        </Button>
        <AllEntries to={routes.diary}>{t('today.allEntries')}</AllEntries>
      </Footer>
    </PageLayout>
  );
}

const PlanList = styled.ul`
  display: grid;
  gap: ${space.xl};
  list-style: none;
  li {
    display: grid;
    gap: ${space.sm};
  }
  li > button:first-of-type {
    margin-top: ${space.md};
  }
`;

const Label = styled.p`
  color: ${colors.textMuted};
  font-size: 0.75rem;
`;

const DayName = styled.h2`
  font-size: 1.5625rem;
  font-weight: ${fontWeights.bold};
  letter-spacing: -0.01em;
  line-height: 1.3;
`;

const Meta = styled.p`
  color: ${colors.textMuted};
  font-size: 0.8125rem;
`;

// "Other day" as a quiet text button below the main action.
const TextButton = styled.button`
  justify-self: center;
  min-height: ${sizes.touchTarget};
  padding: 0 ${space.md};
  border: 0;
  background: transparent;
  color: ${colors.link};
  font-weight: ${fontWeights.medium};
`;

const Footer = styled.div`
  display: grid;
  justify-items: start;
  gap: ${space.sm};
`;

const AllEntries = styled(Link)`
  display: inline-flex;
  align-items: center;
  min-height: ${sizes.touchTarget};
  color: ${colors.link};
  font-size: ${fontSizes.body};
  font-weight: ${fontWeights.medium};
`;
