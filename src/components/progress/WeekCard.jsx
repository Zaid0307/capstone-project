import { useEffect, useState } from 'react';
import styled from 'styled-components';
import {
  duration,
  easing,
  growUp,
  staggerChildren,
  staggerPop,
  useCountUp,
} from '../../styles/motion';
import { colors, fonts, fontWeights, radii, space } from '../../styles/tokens';
import { panelSurface, pressable } from '../ui/glass';
import { dayTitle } from '../../utils/workoutPlan';
import { useTranslation } from '../../i18n/LanguageContext';
import { MUSCLE_GROUP_NAMES } from '../../data/muscleGroups';
import { tCount } from '../analysis/format';
import { countsForWeek } from '../../utils/analysis/activity';
import { calendarMonth } from '../../utils/analysis/calendar';
import { addDays, mondayOf, weekdayIndex } from '../../utils/analysis/dates';
import { toSetRows } from '../../utils/analysis/setRows';
import { countSets } from '../../utils/analysis/strength';
import { weekGoal } from '../../utils/analysis/weekGoal';
import { DUMBBELL } from './dumbbell';

// The muscle group count needs the exercise catalog (via muscleLoad). Today is
// part of the app start, so load it on demand instead of pulling the ~350 kB
// catalog into the start download (E145); the line shows the sets first.
let muscleLoad = null;
const loadMuscleLoad = () =>
  import('../../utils/analysis/muscleLoad').then(module => {
    muscleLoad = module;
    return module;
  });

function useMuscleLoad() {
  const [module, setModule] = useState(muscleLoad);
  useEffect(() => {
    if (module) return undefined;
    let isCurrent = true;
    loadMuscleLoad().then(loaded => {
      if (isCurrent) setModule(loaded);
    });
    return () => {
      isCurrent = false;
    };
  }, [module]);
  return module;
}

// "Your week" in the own look of E152 (no rings): a headline with what is still
// to do, "stairs to the goal" (one step per training of the weekly goal), a day
// strip Monday to Sunday with a dumbbell per day, and one muted line with sets and
// muscle groups. Each day differs by glyph or outline, never by color alone.
const MAX_STEPS = 7;

// done: trained (or other activity) · planned: still ahead · missed: planned day
// in the past, not trained · rest: nothing planned.
export function dayStates(plans, workouts, today) {
  const monday = mondayOf(today);
  const sessions = new Map();
  for (const week of calendarMonth(plans, workouts, today.slice(0, 7), today)) {
    for (const day of week.days) if (day.date >= monday && day.date <= addDays(monday, 6)) sessions.set(day.date, day.planned);
  }
  const trained = new Set(workouts.filter(countsForWeek).map(workout => workout.date));
  return Array.from({ length: 7 }, (_, index) => {
    const date = addDays(monday, index);
    const planned = sessions.get(date) ?? [];
    let state = 'rest';
    if (trained.has(date)) state = 'done';
    else if (planned.some(session => session.state === 'upcoming')) state = 'planned';
    else if (planned.some(session => session.state === 'open' || session.state === 'missed')) state = 'missed';
    return { date, state, isToday: date === today, planned };
  });
}

// Rising heights: the last step is the tallest and carries the flag.
const stepHeight = (index, steps) => 16 + (40 * (index + 1)) / steps;

function Stairs({ done, goal, label }) {
  const steps = Math.min(goal, MAX_STEPS);
  const width = 140 / steps;
  const [filled, setFilled] = useState(false);
  // The steps fill after the first paint; reduced motion removes the transition (CSS).
  useEffect(() => {
    const frame = requestAnimationFrame(() => setFilled(true));
    return () => cancelAnimationFrame(frame);
  }, []);
  const flagX = 5 + (steps - 1) * width + (width - 4) / 2;
  const flagY = 78 - stepHeight(steps - 1, steps) - 3;
  return (
    <StairsSvg viewBox="0 0 150 80" role="img" aria-label={label}>
      {Array.from({ length: steps }, (_, index) => {
        const height = stepHeight(index, steps);
        const x = 5 + index * width;
        const y = 78 - height;
        const on = index < done;
        return (
          <Step key={index} style={{ '--i': index }}>
            <rect
              x={x}
              y={y}
              width={width - 4}
              height={height}
              rx="4"
              fill="none"
              stroke={colors.edge}
              strokeWidth="1.5"
              strokeDasharray="4 3"
            />
            <Fill
              x={x}
              y={y}
              width={width - 4}
              height={height}
              rx="4"
              $on={on && filled}
            />
            {on ? (
              <path
                d={`M${x + (width - 4) / 2 - 4} ${y + height / 2}l3 3 5-6`}
                fill="none"
                stroke={colors.onPrimary}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ) : (
              <text x={x + (width - 4) / 2} y={y + 12} textAnchor="middle" fontSize="9" fontWeight="800" fill={colors.textMuted}>
                {index + 1}
              </text>
            )}
          </Step>
        );
      })}
      <path d={`M${flagX} ${flagY}v-14`} stroke={colors.text} strokeWidth="1.6" strokeLinecap="round" />
      <path d={`M${flagX} ${flagY - 14}h8l-2.5 3 2.5 3h-8z`} fill={colors.text} />
    </StairsSvg>
  );
}

function DayGlyph({ state }) {
  if (state === 'done') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d={DUMBBELL} fill="currentColor" />
      </svg>
    );
  }
  if (state === 'planned') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" data-state="planned">
        <path d={DUMBBELL} fill="none" stroke="currentColor" strokeWidth="1.8" />
      </svg>
    );
  }
  if (state === 'missed') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" data-state="missed">
        <path d={DUMBBELL} fill="none" stroke="currentColor" strokeWidth="1.4" strokeDasharray="2 2" />
        {state === 'missed' && <path d="m8.5 8.5 7 7m0-7-7 7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />}
      </svg>
    );
  }
  return <RestDot aria-hidden="true" />;
}

export default function WeekCard({ plans, workouts, today }) {
  const { t, language } = useTranslation();
  const { target, done, remaining, reached } = weekGoal(workouts, plans, today);
  const shownDone = Math.round(useCountUp(done));
  const shownRemaining = Math.round(useCountUp(remaining));
  const hasGoal = plans.length > 0;
  const days = dayStates(plans, workouts, today);
  const shortNames = new Intl.DateTimeFormat(language, { weekday: 'short', timeZone: 'UTC' });
  const longNames = new Intl.DateTimeFormat(language, { weekday: 'long', timeZone: 'UTC' });
  const todayIndex = weekdayIndex(today);
  const [selected, setSelected] = useState(todayIndex);

  const monday = mondayOf(today);
  const weekRows = toSetRows(workouts.filter(workout => workout.date >= monday && workout.date <= today));
  const sets = countSets(weekRows);
  const load = useMuscleLoad();
  const groups = load ? Object.values(load.effectiveSets(weekRows)).filter(value => value >= 1).length : null;

  // One line for the tapped day: what was trained, what is planned, or rest.
  function dayInfo(day) {
    const nameOf = session => {
      const plan = plans.find(item => item.id === session.planId);
      const planDay = plan?.days.find(item => item.id === session.dayId);
      return planDay ? planDay.name || dayTitle(planDay, plan.schedule, t) : plan?.nameOfWorkout ?? '';
    };
    if (day.state === 'done') {
      const trained = workouts.filter(workout => workout.date === day.date && countsForWeek(workout));
      const daySets = countSets(toSetRows(trained));
      const name = trained.map(workout => workout.plan?.dayName || workout.plan?.planName).find(Boolean);
      return daySets > 0 && name ? t('today.week.info.done', { name, sets: daySets }) : t('today.week.info.doneNoSets');
    }
    if (day.state === 'planned' || day.state === 'missed') {
      const names = day.planned.map(nameOf).filter(Boolean).join(', ');
      return t(`today.week.info.${day.state}`, { name: names });
    }
    return t('today.week.info.rest');
  }

  let headline;
  if (!hasGoal) {
    headline = [
      t('today.week.thisWeek'),
      tCount(t, 'today.week.count', shownDone),
    ];
  } else if (reached) {
    headline = [t('today.week.reached'), null];
  } else {
    headline = [
      t('today.week.left'),
      tCount(t, 'today.week.count', shownRemaining),
    ];
  }

  return (
    <Card aria-label={t('today.week.title')}>
      <Top $stairs={hasGoal}>
        <Head
          aria-label={
            headline[1]
              ? `${headline[0]} ${tCount(t, 'today.week.count', hasGoal ? remaining : done)}`
              : undefined
          }
        >
          {headline[0]}
          {headline[1] && (
            <>
              <br />
              <Accent>{headline[1]}</Accent>
            </>
          )}
        </Head>
        {hasGoal && <Stairs done={done} goal={target} label={t('today.week.stairs', { done, goal: target })} />}
      </Top>
      <Strip role="group" aria-label={t('today.week.days')}>
        {days.map((day, index) => {
          const label = [
            `${longNames.format(new Date(`${day.date}T12:00:00Z`))}: ${t(`today.week.day.${day.state}`)}`,
            day.isToday ? t('today.week.dayToday') : null,
          ]
            .filter(Boolean)
            .join(', ');
          return (
            <Day
              key={day.date}
              type="button"
              aria-label={label}
              aria-pressed={index === selected}
              onClick={() => setSelected(index)}
              $state={day.state}
              $today={index === todayIndex}
              $selected={index === selected}
            >
              <DayGlyph state={day.state} />
              <b aria-hidden="true">{shortNames.format(new Date(`${day.date}T12:00:00Z`))}</b>
            </Day>
          );
        })}
      </Strip>
      <Info aria-live="polite">
        <DayGlyph state={days[selected].state} />
        <span>{dayInfo(days[selected])}</span>
      </Info>
      <Small>
        {groups === null
          ? t('today.week.setsOnly', { sets })
          : t('today.week.summary', { sets, groups, total: MUSCLE_GROUP_NAMES.length })}
      </Small>
    </Card>
  );
}

const Card = styled.section`
  display: grid;
  gap: ${space.lg};
  padding: ${space.xl} ${space.lg};
  border-radius: ${radii.xl};
  ${panelSurface}
`;

const Top = styled.div`
  display: grid;
  grid-template-columns: ${props => (props.$stairs ? '1fr minmax(0, 120px)' : '1fr')};
  gap: ${space.md};
  align-items: end;
`;

const Head = styled.h2`
  font-family: ${fonts.heading};
  /* Long words ("WOCHENZIEL") must never break inside: shrink on narrow phones instead. */
  font-size: clamp(1.75rem, 7.5vw, 2.25rem);
  overflow-wrap: normal;
  word-break: normal;
  hyphens: manual;
  font-weight: ${fontWeights.display};
  line-height: 0.98;
  text-transform: uppercase;
`;

const Accent = styled.em`
  color: ${colors.accent};
  font-style: normal;
`;

// Each step grows from its bottom edge, one after another.
const Step = styled.g`
  transform-box: fill-box;
  transform-origin: 50% 100%;
  animation: ${growUp} ${duration.slow} ${easing.spring} backwards;
  animation-delay: calc(var(--i, 0) * 70ms);
`;

const StairsSvg = styled.svg`
  display: block;
  width: 100%;
  height: auto;
`;

const Fill = styled.rect`
  fill: ${colors.accent};
  opacity: ${props => (props.$on ? 1 : 0)};
  @media (prefers-reduced-motion: no-preference) {
    transition: opacity 0.6s ease;
  }
`;

const Strip = styled.div`
  ${staggerChildren('> *', staggerPop)}
  display: grid;
  grid-template-columns: repeat(7, minmax(44px, 1fr));
  gap: 2px;
`;

const Day = styled.button`
  display: grid;
  justify-items: center;
  gap: ${space.xs};
  min-width: 44px;
  min-height: 44px;
  padding: ${space.sm} 0;
  border: 0;
  border-radius: 14px;
  font: inherit;
  outline: ${props => (props.$selected ? `2px solid ${colors.text}` : 'none')};
  outline-offset: -2px;
  ${pressable}
  background: ${props => (props.$state === 'done' ? colors.accentSoft : colors.surfaceMuted)};
  color: ${props => (props.$state === 'done' ? colors.accent : props.$state === 'planned' ? colors.accent : colors.textMuted)};
  svg {
    width: 28px;
    height: 28px;
  }
  b {
    color: ${props => (props.$today || props.$selected ? colors.text : colors.textMuted)};
    font-size: 0.75rem;
  }
`;

const Info = styled.p`
  display: flex;
  align-items: center;
  gap: ${space.sm};
  min-height: 24px;
  margin-top: -${space.xs};
  color: ${colors.textMuted};
  font-size: 0.8125rem;
  font-weight: ${fontWeights.medium};
  i {
    flex-shrink: 0;
    margin: 0 5px;
  }
  svg {
    flex-shrink: 0;
    width: 18px;
    height: 18px;
    color: ${colors.accent};
  }
`;

const RestDot = styled.i`
  width: 8px;
  height: 8px;
  margin: 10px 0;
  border-radius: 50%;
  background: ${colors.surfaceStrong};
`;

const Small = styled.p`
  color: ${colors.textMuted};
  font-size: 0.875rem;
  font-weight: ${fontWeights.bold};
`;
