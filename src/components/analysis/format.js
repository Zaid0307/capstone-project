import { useMemo } from 'react';
import { useTranslation } from '../../i18n/LanguageContext';
import { libraryExercise } from '../../utils/workoutPlan';

// Paths of the calendar and analysis pages (routes are registered in App.jsx).
export const paths = {
  calendar: '/calendar',
  analysis: '/analysis',
  muscleMap: '/analysis/muscles',
  exercise: exerciseKey => `/analysis/exercise/${encodeURIComponent(exerciseKey)}`,
  workout: workoutId => `/diary/${workoutId}`,
  diary: '/diary',
  plans: '/plans',
};

// Date keys are local calendar days; noon avoids any time zone shift.
export const dateOf = dateKey => new Date(`${dateKey}T12:00:00`);

// Intl formatters are costly to create; pages format hundreds of dates, so each
// formatter is made once per language and options (E140). The options are fixed
// objects below, so the cache is a lookup by identity, without building keys.
const formatters = new WeakMap();
function formatter(Kind, language, options) {
  if (!formatters.has(options)) formatters.set(options, new Map());
  const byLanguage = formatters.get(options);
  if (!byLanguage.has(language)) byLanguage.set(language, new Kind(language, options));
  return byLanguage.get(language);
}

const NUMBER_OPTIONS = [0, 1, 2, 3].map(digits => ({ maximumFractionDigits: digits }));
const DATE = { day: 'numeric', month: 'numeric' };
const DATE_SHORT = { day: 'numeric', month: 'short' };
const DATE_MEDIUM = { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' };
const DATE_LONG = { weekday: 'long', day: 'numeric', month: 'long' };
const MONTH = { month: 'long', year: 'numeric' };
const MONTH_SHORT = { month: 'short' };

// Number and date formats in the current language (de: 1.250 kg, 82,5 kg).
export function useFormat() {
  const { language } = useTranslation();
  return useMemo(() => {
    const number = (value, digits = 1) =>
      value === null || value === undefined || Number.isNaN(value)
        ? '–'
        : formatter(Intl.NumberFormat, language, NUMBER_OPTIONS[digits] ?? { maximumFractionDigits: digits }).format(value);
    const date = (dateKey, options = DATE) => formatter(Intl.DateTimeFormat, language, options).format(dateOf(dateKey));
    return {
      number,
      kg: value => `${number(value)} kg`,
      percent: value => (value === null || value === undefined ? '–' : `${number(Math.round(value * 100), 0)} %`),
      date,
      dateShort: dateKey => date(dateKey, DATE_SHORT),
      dateMedium: dateKey => date(dateKey, DATE_MEDIUM),
      dateLong: dateKey => date(dateKey, DATE_LONG),
      month: monthKey => date(`${monthKey}-01`, MONTH),
      monthShort: monthKey => date(`${monthKey}-01`, MONTH_SHORT),
    };
  }, [language]);
}

// Name of an exercise from its key: library name, else the decoded own name.
export function exerciseNameOf(exerciseKey, language) {
  const exercise = libraryExercise(exerciseKey);
  if (exercise) return exercise.name[language] ?? exercise.name.en;
  if (exerciseKey?.startsWith('custom:')) {
    const name = decodeURIComponent(exerciseKey.slice('custom:'.length));
    return name.charAt(0).toUpperCase() + name.slice(1);
  }
  return exerciseKey ?? '';
}

// Title of a workout: "Plan · Day" or "Free training".
const ACTIVITY_TYPES = [
  'running',
  'walking',
  'cycling',
  'swimming',
  'hiking',
  'yoga',
  'boxing',
  'traditionalStrengthTraining',
  'functionalStrengthTraining',
  'highIntensityIntervalTraining',
];

// "Running" for an imported other training (E112); unknown types read "Other training".
export const activityTitle = (workout, t) =>
  t(`activity.type.${ACTIVITY_TYPES.includes(workout.activity?.type) ? workout.activity.type : 'other'}`);

export function workoutTitle(workout, t) {
  if (workout.kind === 'activity') return activityTitle(workout, t);
  if (!workout.plan) return t('calendar.freeWorkout');
  const day = workout.plan.dayName || (workout.plan.weekday ? t(`day.${workout.plan.weekday}`) : '');
  return [workout.plan.planName, day].filter(Boolean).join(' · ');
}

// Text with a number: key.one for 1, key.other otherwise.
export const tCount = (t, key, count, values = {}) => t(`${key}.${count === 1 ? 'one' : 'other'}`, { count, ...values });
