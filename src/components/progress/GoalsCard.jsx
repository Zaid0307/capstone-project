import { useEffect, useId, useMemo, useState } from 'react';
import styled from 'styled-components';
import GlassCard from '../ui/GlassCard';
import Button from '../ui/Button';
import { Field, Input, Label, Select, ErrorText } from '../planEditor/formStyles';
import { exerciseById } from '../../data/exerciseLibrary';
import { muscleGroupCards } from '../figure/muscleGroupCards';
import { GOAL_TYPES, createGoal, evaluateGoal, goalProblems, newlyReached } from '../../utils/goals';
import { suggestGoals } from '../../utils/goalSuggestions';
import { colors, fontSizes, fontWeights, space } from '../../styles/tokens';
import { useTranslation } from '../../i18n/LanguageContext';

const exerciseName = (id, language) => exerciseById(id)?.name?.[language] ?? exerciseById(id)?.name?.en ?? id;
const latestWeight = entries =>
  [...entries].filter(entry => typeof entry.values?.weight === 'number').sort((a, b) => b.date.localeCompare(a.date))[0]?.values.weight ?? null;
const number = text => (text === '' ? NaN : Number.parseFloat(String(text).replace(',', '.')));

// Exercises to choose for a lift goal: the ones trained so far, then the most
// used template exercises of each muscle group.
function exerciseChoices(workouts, language) {
  const trained = workouts.flatMap(workout => workout.exercises ?? []).map(item => item.exerciseId).filter(Boolean);
  const common = muscleGroupCards({ language }).flatMap(card => card.exercises.slice(0, 5));
  return [...new Set([...trained, ...common])]
    .filter(id => exerciseById(id))
    .map(id => ({ id, name: exerciseName(id, language) }))
    .sort((a, b) => a.name.localeCompare(b.name, language));
}

export function goalName(goal, t, language) {
  const format = value => Number(value).toLocaleString(language);
  if (goal.type === 'lift') return t('goals.name.lift', { exercise: exerciseName(goal.exerciseId, language), weight: format(goal.weight), reps: goal.reps });
  if (goal.type === 'frequency') return t('goals.name.frequency', { perWeek: goal.perWeek, weeks: goal.weeks });
  return t('goals.name.bodyweight', { weight: format(goal.weight) });
}

// Goals (E136): list with progress and forecast, a notice once a goal is reached,
// and a plain form for a new goal. The looks come with V9.
export default function GoalsCard({ goals, onSave, onRemove, workouts, plans, bodyEntries, today }) {
  const { t, language } = useTranslation();
  const id = useId();
  const [type, setType] = useState('lift');
  const [fields, setFields] = useState({ exerciseId: '', weight: '', reps: '5', perWeek: '3', weeks: '8', deadline: '' });
  const [problems, setProblems] = useState([]);
  const context = useMemo(() => ({ workouts, plans, bodyEntries, today }), [workouts, plans, bodyEntries, today]);
  const choices = useMemo(() => exerciseChoices(workouts, language), [workouts, language]);
  const date = value => new Date(`${value}T12:00:00`).toLocaleDateString(language, { day: 'numeric', month: 'long', year: 'numeric' });

  // Newly reached goals are marked once (reachedAt); the notice shows the goals
  // reached today.
  const reachedNow = useMemo(() => newlyReached(goals, context), [goals, context]);
  useEffect(() => {
    reachedNow.forEach(goal => onSave({ ...goal, reachedAt: today }));
  }, [reachedNow, onSave, today]);
  const notice = goals
    .filter(goal => goal.reachedAt === today || reachedNow.includes(goal))
    .map(goal => t('goals.reachedNotice', { name: goalName(goal, t, language) }))
    .join(' ');

  const suggestions = useMemo(
    () => suggestGoals({ workouts, plans, bodyEntries, goals, today }),
    [workouts, plans, bodyEntries, goals, today]
  );
  const reasonOf = suggestion => {
    const params = suggestion.reasonParams;
    return t(suggestion.reasonKey, { ...params, exercise: params.exerciseId ? exerciseName(params.exerciseId, language) : '', trend: Number(params.trend ?? 0).toLocaleString(language) });
  };

  const set = key => event => setFields(current => ({ ...current, [key]: event.target.value }));

  function add(event) {
    event.preventDefault();
    const values = {
      lift: { exerciseId: fields.exerciseId, weight: number(fields.weight), reps: number(fields.reps) },
      frequency: { perWeek: number(fields.perWeek), weeks: number(fields.weeks) },
      // The way to the goal starts at the latest measured weight.
      bodyweight: { weight: number(fields.weight), startWeight: latestWeight(bodyEntries) },
    }[type];
    const goal = createGoal(type, { ...values, deadline: fields.deadline || null }, today);
    const found = goalProblems(goal);
    setProblems(found);
    if (found.length) return;
    onSave(goal);
    setFields(current => ({ ...current, weight: '', deadline: '' }));
  }

  return (
    <GlassCard aria-labelledby={`${id}-title`}>
      <Heading id={`${id}-title`}>{t('goals.title')}</Heading>
      <Notice role="status">{notice}</Notice>
      {goals.length === 0 ? (
        <Muted>{t('goals.empty')}</Muted>
      ) : (
        <List>
          {goals.map(goal => {
            const result = evaluateGoal(goal, context);
            const name = goalName(goal, t, language);
            const statusText = t(`goals.status.${result.status}`, { date: result.forecast ? date(result.forecast) : '' });
            return (
              <Item key={goal.id}>
                <Name>{name}</Name>
                <progress value={result.percent} max={100} aria-label={t('goals.progress', { name })}>
                  {result.percent} %
                </progress>
                <Muted>
                  {result.percent} % · {statusText}
                  {goal.deadline ? ` · ${t('goals.deadlineText', { date: date(goal.deadline) })}` : ''}
                </Muted>
                <Button type="button" $variant="secondary" onClick={() => onRemove(goal.id)} aria-label={t('goals.remove', { name })}>
                  {t('goals.removeShort')}
                </Button>
              </Item>
            );
          })}
        </List>
      )}

      {suggestions.length > 0 && (
        <Suggestions aria-label={t('goals.suggest.title')}>
          <Name>{t('goals.suggest.title')}</Name>
          {suggestions.map(suggestion => {
            const name = goalName({ type: suggestion.type, ...suggestion.fields }, t, language);
            return (
              <Suggestion key={`${suggestion.type}-${suggestion.fields.exerciseId ?? ''}`}>
                <Muted>{reasonOf(suggestion)}</Muted>
                <Button type="button" $variant="secondary" onClick={() => onSave(createGoal(suggestion.type, suggestion.fields, today))}>
                  {t('goals.suggest.take', { name })}
                </Button>
              </Suggestion>
            );
          })}
        </Suggestions>
      )}

      <Form onSubmit={add} noValidate>
        <Field>
          <Label htmlFor={`${id}-type`}>{t('goals.type')}</Label>
          <Select id={`${id}-type`} value={type} onChange={event => setType(event.target.value)}>
            {GOAL_TYPES.map(value => (
              <option key={value} value={value}>
                {t(`goals.type.${value}`)}
              </option>
            ))}
          </Select>
        </Field>
        {type === 'lift' && (
          <Field>
            <Label htmlFor={`${id}-exercise`}>{t('goals.exercise')}</Label>
            <Select id={`${id}-exercise`} value={fields.exerciseId} onChange={set('exerciseId')}>
              <option value="">–</option>
              {choices.map(choice => (
                <option key={choice.id} value={choice.id}>
                  {choice.name}
                </option>
              ))}
            </Select>
          </Field>
        )}
        {(type === 'lift' || type === 'bodyweight') && (
          <Field>
            <Label htmlFor={`${id}-weight`}>{t('goals.weight')}</Label>
            <Input id={`${id}-weight`} inputMode="decimal" value={fields.weight} onChange={set('weight')} />
          </Field>
        )}
        {type === 'lift' && (
          <Field>
            <Label htmlFor={`${id}-reps`}>{t('goals.reps')}</Label>
            <Input id={`${id}-reps`} inputMode="numeric" value={fields.reps} onChange={set('reps')} />
          </Field>
        )}
        {type === 'frequency' && (
          <>
            <Field>
              <Label htmlFor={`${id}-perWeek`}>{t('goals.perWeek')}</Label>
              <Input id={`${id}-perWeek`} inputMode="numeric" value={fields.perWeek} onChange={set('perWeek')} />
            </Field>
            <Field>
              <Label htmlFor={`${id}-weeks`}>{t('goals.weeks')}</Label>
              <Input id={`${id}-weeks`} inputMode="numeric" value={fields.weeks} onChange={set('weeks')} />
            </Field>
          </>
        )}
        <Field>
          <Label htmlFor={`${id}-deadline`}>{t('goals.deadline')}</Label>
          <Input id={`${id}-deadline`} type="date" min={today} value={fields.deadline} onChange={set('deadline')} />
        </Field>
        {problems.length > 0 && (
          <ErrorText role="alert">{problems.map(problem => t(`goals.problem.${problem}`)).join(' ')}</ErrorText>
        )}
        <Button type="submit">{t('goals.add')}</Button>
      </Form>
    </GlassCard>
  );
}

const Heading = styled.h2`
  font-size: ${fontSizes.section};
  font-weight: ${fontWeights.bold};
`;

const Muted = styled.p`
  color: ${colors.textMuted};
  font-size: ${fontSizes.caption};
`;

// Stays in the page while empty, so screen readers announce the notice.
const Notice = styled.p`
  font-weight: ${fontWeights.medium};
`;

const List = styled.ul`
  display: grid;
  gap: ${space.md};
  padding: 0;
  list-style: none;
`;

const Item = styled.li`
  display: grid;
  gap: ${space.xs};

  progress {
    width: 100%;
    height: 10px;
    accent-color: ${colors.primary};
  }

  button {
    justify-self: start;
  }
`;

const Name = styled.p`
  font-weight: ${fontWeights.medium};
`;

const Suggestions = styled.section`
  display: grid;
  gap: ${space.sm};
  margin-top: ${space.md};
`;

const Suggestion = styled.div`
  display: grid;
  gap: ${space.xs};

  button {
    justify-self: start;
  }
`;

const Form = styled.form`
  display: grid;
  gap: ${space.sm};
  margin-top: ${space.md};
`;
