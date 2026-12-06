import { staggerChildren, staggerPop } from '../styles/motion';
import { lazy, Suspense } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useLocalStorage } from 'usehooks-ts';
import styled, { css } from 'styled-components';
import { BiBody, BiBook, BiCalendar, BiCog, BiDumbbell, BiListUl, BiPlay, BiPlayCircle, BiPlusCircle, BiRightArrowAlt, BiRun, BiTimeFive } from 'react-icons/bi';
import PageLayout from '../components/layout/PageLayout';
import Button from '../components/ui/Button';
import ExerciseMedia from '../components/ui/ExerciseMedia';
import Message from '../components/ui/Message';
import ListRow from '../components/ui/ListRow';
import PageTitle, { PageSubtitle } from '../components/ui/PageTitle';
import { useUndo } from '../components/ui/UndoProvider';
import TodayGoals from '../components/progress/TodayGoals';
import MissedTrainings from '../components/workout/MissedTrainings';
import RunningWorkoutBanner from '../components/workout/RunningWorkoutBanner';
import useStartWorkout from '../components/workout/useStartWorkout';
import WeekCard from '../components/progress/WeekCard';
import PlateButton from '../components/ui/PlateButton';
import PrimaryAction from '../components/ui/PrimaryAction';
import { glassSurface, panelSurface, pressable, sheen } from '../components/ui/glass';
import { shortWeekday } from '../components/workoutPlans/planSummary';
import { EQUIPMENT } from '../data/equipment';
import { colors, desktopQuery, fontSizes, fonts, fontWeights, radii, space } from '../styles/tokens';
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
import {
  WEEKDAYS,
  dayTitle,
  dayWeekdays,
  entryName,
  isPlanActive,
  libraryExercise,
  migratePlan,
  orderedDays,
  summarizeSets,
} from '../utils/workoutPlan';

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
  const nextWeekday = next ? [...dayWeekdays(next)].sort((a, b) => distance(a) - distance(b))[0] : null;
  return { day: null, next, nextWeekday, isRestDay: true, doneToday };
}

const KIND_ICONS = { free_weight: BiDumbbell, machine: BiCog, cardio_machine: BiRun };

// Icon of the first equipment of an exercise (bodyweight and unknown: the body).
function EquipmentIcon({ exerciseId }) {
  const first = libraryExercise(exerciseId)?.equipment?.[0];
  const Icon = KIND_ICONS[EQUIPMENT[first]?.kind] ?? BiBody;
  return <Icon aria-hidden="true" />;
}

// "4×5–10": sets and dose of an entry, without weights.
const entryDose = entry => (entry.sets?.length ? summarizeSets(entry.sets).split(' · ')[0].replace(/ × /, '×') : '');

// Minutes, exercises and sets as small glass chips: icon and number only, the
// full meaning goes to the aria-label.
function Facts({ day, minutes, t }) {
  const facts = [
    minutes ? { Icon: BiTimeFive, text: `${minutes}′`, label: t('today.fact.minutes', { n: minutes }) } : null,
    { Icon: BiDumbbell, text: day.entries.length, label: t('today.fact.exercises', { n: day.entries.length }) },
    { Icon: BiListUl, text: daySetCount(day), label: t('today.fact.sets', { n: daySetCount(day) }) },
  ].filter(Boolean);
  return (
    <FactList>
      {facts.map(({ Icon, text, label }) => (
        <Fact key={label} role="img" aria-label={label}>
          <Icon aria-hidden="true" />
          {text}
        </Fact>
      ))}
    </FactList>
  );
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
  const { done, target } = weekGoal(workouts, activePlans, today);
  const dues = activePlans.map(plan => ({ plan, ...todayOf(plan, today, workouts) }));
  // The media surface shows the first exercise of the first training that is due.
  const firstDue = dues.find(item => item.day && !item.doneToday);
  const firstEntry = firstDue?.day.entries[0] ?? null;
  // Planned trainings missed so far this week (E108): catch up or skip.
  const placeholder = <PlaceholderTag>{t('today.hero.placeholder')}</PlaceholderTag>;
  const others = dues.filter(item => item !== firstDue);
  const heroMinutes = firstDue ? estimateDayMinutes(firstDue.day) : null;
  const missed = openSessionsOfWeek(activePlans, workouts, today);

  return (
    <PageLayout columns>
      <PageTitle>{t('today.title')}</PageTitle>
      <PageSubtitle>{t(greetingKey(new Date().getHours()))}</PageSubtitle>

      {running && <RunningWorkoutBanner workout={running} onDiscard={onDeleteWorkout ? discard : undefined} />}

      {firstDue && (
        <Hero aria-label={t('today.next.label')}>
          <HeroMedia>
            {firstEntry ? (
              <ExerciseMedia exerciseId={firstEntry.exerciseId} name={entryName(firstEntry, language)} fallback={placeholder} />
            ) : (
              placeholder
            )}
          </HeroMedia>
          <HeroBody>
            <Eyebrow>
              {done >= target && target > 0 ? t('today.hero.eyebrowDone') : t('today.hero.eyebrow')}
              {activePlans.length > 1 && ` · ${firstDue.plan.nameOfWorkout}`}
            </Eyebrow>
            <HeroTitle>{firstDue.day.name || dayTitle(firstDue.day, firstDue.plan.schedule, t)}</HeroTitle>
            <Facts day={firstDue.day} minutes={heroMinutes} t={t} />
            <Actions>
              <HeroAction onClick={() => start(() => createWorkoutFromPlan(firstDue.plan, firstDue.day, today, workouts))}>
                <BiPlayCircle aria-hidden="true" />
                {t('diary.start')}
              </HeroAction>
              <PlateButton $size="lg" aria-label={t('today.otherDay')} onClick={() => navigate(routes.diaryForPlan(firstDue.plan.id))}>
                <BiCalendar aria-hidden="true" />
              </PlateButton>
            </Actions>
          </HeroBody>
        </Hero>
      )}

      {firstDue && firstDue.day.entries.length > 0 && (
        <section aria-label={t('today.plan.title')}>
          <SectionTitle>{t('today.plan.title')}</SectionTitle>
          <Scroller>
            {firstDue.day.entries.map(entry => {
              const content = (
                <>
                  <ChipIcon>
                    <EquipmentIcon exerciseId={entry.exerciseId} />
                  </ChipIcon>
                  <b>{entryName(entry, language)}</b>
                  <span>{entryDose(entry)}</span>
                </>
              );
              return entry.exerciseId ? (
                <ExerciseChip key={entry.id} to={routes.exerciseDetail(entry.exerciseId)}>
                  {content}
                </ExerciseChip>
              ) : (
                <PlainChip key={entry.id}>{content}</PlainChip>
              );
            })}
          </Scroller>
        </section>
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
      ) : others.length > 0 ? (
        <PlanList aria-label={t('today.activePlans')}>
          {others.map(({ plan, day, nextWeekday, isRestDay, doneToday }) => {
            const rest = nextWeekday
              ? t('today.restChip', { day: shortWeekday(nextWeekday, language) })
              : t('today.restChipNone');
            const title = doneToday || isRestDay ? plan.nameOfWorkout : day.name || dayTitle(day, plan.schedule, t);
            const action = doneToday
              ? { label: t('today.openTraining'), Icon: BiRightArrowAlt, run: () => navigate(routes.workout(doneToday.id)) }
              : isRestDay
                ? { label: t('today.trainAnyway'), Icon: BiPlay, run: () => navigate(routes.diaryForPlan(plan.id)) }
                : {
                    label: t('diary.start'),
                    Icon: BiPlay,
                    run: () => start(() => createWorkoutFromPlan(plan, day, today, workouts)),
                  };
            return (
              <PlanRow key={plan.id}>
                <RowText>
                  {!doneToday && !isRestDay && <RowEyebrow>{plan.nameOfWorkout}</RowEyebrow>}
                  <RowTitle>{title}</RowTitle>
                  {doneToday && <RowChip>{t('today.doneToday')}</RowChip>}
                  {isRestDay && !doneToday && <RowChip>{rest}</RowChip>}
                </RowText>
                <PlateButton $variant={doneToday || isRestDay ? undefined : 'volt'} aria-label={`${action.label} · ${plan.nameOfWorkout}`} onClick={action.run}>
                  <action.Icon aria-hidden="true" />
                </PlateButton>
              </PlanRow>
            );
          })}
        </PlanList>
      ) : null}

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
        <WeekCard plans={activePlans} workouts={workouts} today={today} />
      )}

      <TodayGoals plans={activePlans} workouts={workouts} today={today} />

      <Footer>
        <Button $variant="secondary" onClick={() => start(() => createFreeWorkout(today))}>
          {t('diary.startFree')}
        </Button>
        <ListRow to={routes.diary} title={t('today.allEntries')} leading={<BiBook />} />
      </Footer>
    </PageLayout>
  );
}

// Hero (V9): the media fills the width, the text sits on a shade at the bottom.
const Hero = styled.section`
  position: relative;
  display: flex;
  align-items: flex-end;
  min-height: 470px;
  margin: 0 calc(${space.lg} * -1);
  overflow: hidden;
  background: ${colors.media};
  color: ${colors.onMedia};
  @media ${desktopQuery} {
    margin: 0;
    min-height: 420px;
    border-radius: ${radii.xl};
  }
`;

const HeroMedia = styled.div`
  position: absolute;
  inset: 0;
  figure {
    width: 100%;
    height: 100%;
    margin: 0;
  }
  img,
  video {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  &::after {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(
      180deg,
      rgb(10 10 11 / 45%) 0%,
      rgb(10 10 11 / 10%) 30%,
      rgb(10 10 11 / 72%) 60%,
      ${colors.background} 100%
    );
  }
`;

// No media yet: a dark gradient with a small tag, as in the mockup.
const PlaceholderTag = styled.div`
  position: relative;
  width: 100%;
  height: 100%;
  background: radial-gradient(120% 80% at 70% 20%, ${colors.surfaceStrong} 0%, ${colors.surface} 55%, ${colors.background} 100%);
  color: ${colors.textMuted};
  font-size: 0.75rem;
  font-weight: ${fontWeights.bold};
  letter-spacing: 0.06em;
  text-transform: uppercase;
  padding: 88px ${space.lg} 0;
  text-align: right;
`;

const HeroBody = styled.div`
  position: relative;
  display: grid;
  gap: ${space.sm};
  width: 100%;
  padding: ${space.xxl} ${space.lg} ${space.xl};
  @media ${desktopQuery} {
    max-width: 560px;
    padding: ${space.xxl};
  }
`;

const Eyebrow = styled.p`
  color: ${colors.onMedia};
  font-size: 0.75rem;
  font-weight: ${fontWeights.bold};
  letter-spacing: 0.08em;
`;

const HeroTitle = styled.h2`
  font-family: ${fonts.heading};
  font-size: clamp(2.5rem, 15vw, 3.75rem);
  font-weight: ${fontWeights.display};
  line-height: 0.98;
  text-transform: uppercase;
  text-wrap: balance;
  overflow-wrap: anywhere;
  @media ${desktopQuery} {
    font-size: 5rem;
  }
`;

const FactList = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${space.sm};
`;

// Small glass chip: an icon in the accent color and one number.
const Fact = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 38px;
  padding: 0 12px;
  border-radius: 14px;
  color: ${colors.text};
  font-size: 0.9375rem;
  font-weight: ${fontWeights.bold};
  ${glassSurface}
  svg {
    width: 17px;
    height: 17px;
    color: ${colors.accent};
  }
`;

// Volt glass "Start" next to the round calendar button.
const Actions = styled.div`
  display: flex;
  align-items: center;
  gap: ${space.md};
  margin-top: ${space.sm};
  & > :first-child {
    flex: 1;
  }
`;

const HeroAction = styled(PrimaryAction)`
  min-height: 64px;
  border-radius: ${radii.pill};
  font-family: ${fonts.heading};
  font-size: 1.375rem;
  font-weight: ${fontWeights.display};
  letter-spacing: 0.02em;
  text-transform: uppercase;
  svg {
    width: 24px;
    height: 24px;
  }
`;

const SectionTitle = styled.h2`
  margin-bottom: ${space.sm};
  font-size: ${fontSizes.section};
  font-weight: ${fontWeights.bold};
`;

// Horizontal scroller that bleeds to the screen edge on the phone.
const Scroller = styled.div`
  display: flex;
  gap: ${space.sm};
  ${staggerChildren('> *', staggerPop)}
  margin: 0 calc(${space.lg} * -1);
  padding: 0 ${space.lg} 6px;
  overflow-x: auto;
  scrollbar-width: none;
  &::-webkit-scrollbar {
    display: none;
  }
  @media ${desktopQuery} {
    margin: 0;
    padding-inline: 0;
  }
`;

const chipLayout = css`
  display: grid;
  flex: 0 0 150px;
  align-content: start;
  gap: 10px;
  padding: 14px;
  border-radius: 22px;
  color: ${colors.text};
  text-align: left;
  text-decoration: none;
  b {
    font-size: 0.9375rem;
    line-height: 1.15;
    overflow-wrap: anywhere;
  }
  span {
    color: ${colors.textMuted};
    font-family: ${fonts.heading};
    font-size: 1.25rem;
    font-weight: ${fontWeights.display};
  }
`;

const ExerciseChip = styled(Link)`
  ${chipLayout}
  ${glassSurface}
  ${sheen()}
  ${pressable}
`;

const PlainChip = styled.div`
  ${chipLayout}
  ${panelSurface}
`;

const ChipIcon = styled.span`
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border-radius: 14px;
  background: ${colors.accentSoft};
  color: ${colors.accent};
  svg {
    width: 22px;
    height: 22px;
  }
`;

// Further plans as compact glass rows: name, a chip and one plate button.
const PlanList = styled.ul`
  display: grid;
  gap: ${space.sm};
  list-style: none;
`;

const PlanRow = styled.li`
  display: flex;
  align-items: center;
  gap: ${space.md};
  padding: ${space.sm} ${space.sm} ${space.sm} ${space.lg};
  border-radius: ${radii.large};
  ${glassSurface}
`;

const RowText = styled.div`
  display: grid;
  flex: 1 1 auto;
  gap: 4px;
  min-width: 0;
  justify-items: start;
`;

const RowEyebrow = styled.p`
  color: ${colors.textMuted};
  font-size: 0.75rem;
  overflow-wrap: anywhere;
`;

const RowTitle = styled.h2`
  font-size: 1.125rem;
  font-weight: ${fontWeights.bold};
  line-height: 1.2;
  overflow-wrap: anywhere;
`;

const RowChip = styled.span`
  padding: 3px 10px;
  border-radius: ${radii.pill};
  background: ${colors.accentSoft};
  color: ${colors.accent};
  font-size: 0.8125rem;
  font-weight: ${fontWeights.bold};
`;

const Footer = styled.div`
  display: grid;
  justify-items: start;
  gap: ${space.sm};
`;

