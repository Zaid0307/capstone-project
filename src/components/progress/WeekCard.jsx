import { useEffect, useState } from 'react';
import styled from 'styled-components';
import { colors, fonts, fontWeights, motion, radii, space } from '../../styles/tokens';
import { useTranslation } from '../../i18n/LanguageContext';
import { activityRings } from '../../utils/analysis/rings';
import { addDays, mondayOf, weekdayIndex } from '../../utils/analysis/dates';
import { countsAsTraining } from '../../utils/workoutLog';

// "Your week" in the V9 look (E150): three activity rings (trainings, volume,
// week streak) with big numbers in the heading font and the weekday strip.
const RINGS = [
  { key: 'trainings', radius: 66, color: colors.ringMove },
  { key: 'volume', radius: 48, color: colors.ringVolume },
  { key: 'streak', radius: 30, color: colors.ringConsistency },
];

function ringTexts(rings, t) {
  const { trainings, volume, streak } = rings;
  return {
    trainings: { label: t('today.week.trainings'), value: trainings.value, of: trainings.goal },
    volume: volume.goal
      ? { label: t('today.week.volume'), value: volume.percent, unit: '%' }
      : { label: t('today.week.volume'), value: '–' },
    streak: { label: t('today.week.streak'), value: streak.value, of: streak.goal },
  };
}

export default function WeekCard({ plans, workouts, today }) {
  const { t, language } = useTranslation();
  const rings = activityRings(workouts, plans, today);
  const texts = ringTexts(rings, t);
  // The rings fill after the first paint; reduced motion removes the transition (CSS).
  const [filled, setFilled] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setFilled(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  const monday = mondayOf(today);
  const trainedDays = new Set(workouts.filter(countsAsTraining).map(workout => workout.date));
  const todayIndex = weekdayIndex(today);
  const dayNames = new Intl.DateTimeFormat(language, { weekday: 'short', timeZone: 'UTC' });

  return (
    <Card aria-labelledby="week-card-title">
      <Title id="week-card-title">{t('today.week.title')}</Title>
      <Body>
        <Rings viewBox="0 0 150 150" aria-hidden="true">
          {RINGS.map(({ key, radius, color }) => {
            const length = 2 * Math.PI * radius;
            const fraction = Math.min(1, rings[key].ratio);
            return (
              <g key={key} stroke={color} fill="none" strokeWidth="16" strokeLinecap="round">
                <circle cx="75" cy="75" r={radius} strokeOpacity="0.2" />
                <Bar
                  cx="75"
                  cy="75"
                  r={radius}
                  strokeDasharray={length}
                  strokeDashoffset={filled ? length * (1 - fraction) : length}
                  transform="rotate(-90 75 75)"
                />
              </g>
            );
          })}
        </Rings>
        <Legend>
          {RINGS.map(({ key, color }) => {
            const text = texts[key];
            return (
              <div key={key}>
                <Label $color={color}>{text.label}</Label>
                <Num>
                  {text.value}
                  {text.unit && <small>{text.unit}</small>}
                  {text.of != null && <small>/{text.of}</small>}
                </Num>
              </div>
            );
          })}
        </Legend>
      </Body>
      <Strip role="list" aria-label={t('today.week.days')}>
        {Array.from({ length: 7 }, (_, index) => {
          const date = addDays(monday, index);
          const done = trainedDays.has(date);
          const isToday = index === todayIndex && !done;
          const state = done ? 'dayDone' : index === todayIndex ? 'dayToday' : 'dayFree';
          return (
            <Day key={date} role="listitem" $today={isToday}>
              {dayNames.format(new Date(`${date}T12:00:00Z`))}
              <Dot $done={done} $today={isToday} role="img" aria-label={t(`today.week.${state}`)} />
            </Day>
          );
        })}
      </Strip>
    </Card>
  );
}

const Card = styled.section`
  display: grid;
  gap: ${space.xl};
  padding: ${space.xl} ${space.lg};
  border: 1px solid ${colors.line};
  border-radius: ${radii.xl};
  background: ${colors.surface};
`;

const Title = styled.h2`
  font-family: ${fonts.heading};
  font-size: 1.75rem;
  font-weight: ${fontWeights.display};
  letter-spacing: 0.01em;
  text-transform: uppercase;
`;

const Body = styled.div`
  display: grid;
  grid-template-columns: auto 1fr;
  gap: ${space.xl};
  align-items: center;
`;

const Rings = styled.svg`
  display: block;
  width: min(44vw, 176px);
  height: auto;
  aspect-ratio: 1;
`;

const Bar = styled.circle`
  @media (prefers-reduced-motion: no-preference) {
    transition: stroke-dashoffset 1.1s cubic-bezier(0.2, 0.8, 0.2, 1);
  }
`;

const Legend = styled.div`
  display: grid;
  gap: ${space.md};
  min-width: 0;
`;

const Label = styled.span`
  display: block;
  color: ${props => props.$color};
  font-size: 0.75rem;
  font-weight: ${fontWeights.bold};
  letter-spacing: 0.06em;
  text-transform: uppercase;
`;

const Num = styled.span`
  display: block;
  color: ${colors.text};
  font-family: ${fonts.heading};
  font-size: 2.5rem;
  font-weight: ${fontWeights.display};
  line-height: 1.05;
  font-variant-numeric: tabular-nums;
  small {
    margin-left: 2px;
    color: ${colors.textMuted};
    font-size: 0.5em;
  }
`;

const Strip = styled.div`
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 6px;
`;

const Day = styled.div`
  color: ${props => (props.$today ? colors.text : colors.textMuted)};
  font-size: 0.75rem;
  font-weight: ${fontWeights.bold};
  text-align: center;
`;

const Dot = styled.span`
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  margin: 6px auto 0;
  border-radius: 50%;
  border: 2px ${props => (props.$done || props.$today ? 'solid' : 'dashed')}
    ${props => (props.$done ? colors.ringMove : props.$today ? colors.primary : colors.edge)};
  background: ${props => (props.$done ? colors.ringMove : 'transparent')};
  transition: background-color ${motion.fast};
  &::after {
    content: '';
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: ${props => (props.$done ? colors.text : props.$today ? colors.primary : 'transparent')};
  }
`;
