import { useEffect, useId, useMemo, useState } from 'react';
import styled from 'styled-components';
import {
  MdAdd,
  MdClose,
  MdEvent,
  MdFlag,
  MdTrackChanges,
} from 'react-icons/md';
import Button from '../ui/Button';
import GlassRow from '../ui/GlassRow';
import PlateButton from '../ui/PlateButton';
import PlateTrack from './PlateTrack';
import {
  Big,
  Chip,
  Chips,
  FormPanel,
  Muted,
  Panel,
  Row,
  Section,
  SectionTitle,
} from './progressStyles';
import {
  Field,
  Input,
  Label,
  Select,
  ErrorText,
} from '../planEditor/formStyles';
import { exerciseById } from '../../data/exerciseLibrary';
import { muscleGroupCards } from '../figure/muscleGroupCards';
import { GOAL_TYPES, createGoal, evaluateGoal, goalProblems, newlyReached } from '../../utils/goals';
import { suggestGoals } from '../../utils/goalSuggestions';
import {
  colors,
  fontSizes,
  fontWeights,
  radii,
  space,
} from '../../styles/tokens';
import { glassSurface } from '../ui/glass';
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

import { goalName } from './goalName';

export { goalName };

// Goals (E136) in V10: a panel per goal with a big percentage, a plate track and
// the forecast as chip; suggestions as glass rows with a round plus; the form for
// a new goal opens below its glass row.
export default function GoalsCard({
  goals,
  onSave,
  onRemove,
  workouts,
  plans,
  bodyEntries,
  today,
}) {
  const { t, language } = useTranslation();
  const id = useId();
  const [type, setType] = useState('lift');
  const [fields, setFields] = useState({ exerciseId: '', weight: '', reps: '5', perWeek: '3', weeks: '8', deadline: '' });
  const [problems, setProblems] = useState([]);
  const [formOpen, setFormOpen] = useState(false);
  const context = useMemo(
    () => ({ workouts, plans, bodyEntries, today }),
    [workouts, plans, bodyEntries, today]
  );
  const choices = useMemo(
    () => exerciseChoices(workouts, language),
    [workouts, language]
  );
  const date = value =>
    new Date(`${value}T12:00:00`).toLocaleDateString(language, {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });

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
  // One short muted line; every number in the language's format (decimal comma in German).
  const reasonOf = suggestion => {
    const params = suggestion.reasonParams;
    const format = value => Number(value ?? 0).toLocaleString(language, { maximumFractionDigits: 2 });
    const percent = params.current > 0 ? Math.round(((suggestion.fields.weight - params.current) / params.current) * 100) : 0;
    return t(suggestion.reasonKey, {
      ...params,
      current: format(params.current),
      reps: format(params.reps),
      perWeek: format(params.perWeek),
      weeks: format(params.weeks),
      percent: format(percent),
      trend: format(params.trend),
    });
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
    setFormOpen(false);
  }

  return (
    <Section aria-labelledby={`${id}-title`}>
      <SectionTitle id={`${id}-title`}>{t('goals.title')}</SectionTitle>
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
              <li key={goal.id}>
                <Panel>
                  <Row>
                    <Name>{name}</Name>
                    <PlateButton
                      aria-label={t('goals.remove', { name })}
                      onClick={() => onRemove(goal.id)}
                    >
                      <MdClose aria-hidden="true" />
                    </PlateButton>
                  </Row>
                  <Big aria-hidden="true">
                    {result.percent}
                    <small>%</small>
                  </Big>
                  <PlateTrack
                    percent={result.percent}
                    label={t('goals.progress', { name })}
                  />
                  <Chips>
                    <Chip>
                      <MdTrackChanges aria-hidden="true" />
                      {statusText}
                    </Chip>
                    {goal.deadline && (
                      <Chip>
                        <MdEvent aria-hidden="true" />
                        {t('goals.deadlineText', { date: date(goal.deadline) })}
                      </Chip>
                    )}
                  </Chips>
                </Panel>
              </li>
            );
          })}
        </List>
      )}

      {suggestions.length > 0 && (
        <Suggestions aria-label={t('goals.suggest.title')}>
          <SuggestTitle>{t('goals.suggest.title')}</SuggestTitle>
          {suggestions.map(suggestion => {
            const name = goalName({ type: suggestion.type, ...suggestion.fields }, t, language);
            return (
              <Suggestion
                key={`${suggestion.type}-${suggestion.fields.exerciseId ?? ''}`}
              >
                <div>
                  <Name>{name}</Name>
                  <Reason>{reasonOf(suggestion)}</Reason>
                </div>
                <PlateButton
                  $variant="volt"
                  aria-label={t('goals.suggest.take', { name })}
                  onClick={() =>
                    onSave(
                      createGoal(suggestion.type, suggestion.fields, today)
                    )
                  }
                >
                  <MdAdd aria-hidden="true" />
                </PlateButton>
              </Suggestion>
            );
          })}
        </Suggestions>
      )}

      <GlassRow
        aria-expanded={formOpen}
        aria-controls={`${id}-form`}
        onClick={() => setFormOpen(!formOpen)}
      >
        <MdFlag aria-hidden="true" />
        {t('goals.new')}
      </GlassRow>
      {formOpen && (
        <FormPanel id={`${id}-form`} onSubmit={add} noValidate>
          <Field>
            <Label htmlFor={`${id}-type`}>{t('goals.type')}</Label>
            <Select
              id={`${id}-type`}
              value={type}
              onChange={event => setType(event.target.value)}
            >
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
              <Select
                id={`${id}-exercise`}
                value={fields.exerciseId}
                onChange={set('exerciseId')}
              >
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
              <Input
                id={`${id}-weight`}
                inputMode="decimal"
                value={fields.weight}
                onChange={set('weight')}
              />
            </Field>
          )}
          {type === 'lift' && (
            <Field>
              <Label htmlFor={`${id}-reps`}>{t('goals.reps')}</Label>
              <Input
                id={`${id}-reps`}
                inputMode="numeric"
                value={fields.reps}
                onChange={set('reps')}
              />
            </Field>
          )}
          {type === 'frequency' && (
            <>
              <Field>
                <Label htmlFor={`${id}-perWeek`}>{t('goals.perWeek')}</Label>
                <Input
                  id={`${id}-perWeek`}
                  inputMode="numeric"
                  value={fields.perWeek}
                  onChange={set('perWeek')}
                />
              </Field>
              <Field>
                <Label htmlFor={`${id}-weeks`}>{t('goals.weeks')}</Label>
                <Input
                  id={`${id}-weeks`}
                  inputMode="numeric"
                  value={fields.weeks}
                  onChange={set('weeks')}
                />
              </Field>
            </>
          )}
          <Field>
            <Label htmlFor={`${id}-deadline`}>{t('goals.deadline')}</Label>
            <Input
              id={`${id}-deadline`}
              type="date"
              min={today}
              value={fields.deadline}
              onChange={set('deadline')}
            />
          </Field>
          {problems.length > 0 && (
            <ErrorText role="alert">
              {problems.map(problem => t(`goals.problem.${problem}`)).join(' ')}
            </ErrorText>
          )}
          <Button type="submit">{t('goals.add')}</Button>
        </FormPanel>
      )}
    </Section>
  );
}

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

const Name = styled.p`
  min-width: 0;
  font-weight: ${fontWeights.bold};
  overflow-wrap: anywhere;
`;

const Reason = styled.p`
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
  color: ${colors.textMuted};
  font-size: ${fontSizes.caption};
`;

const SuggestTitle = styled.h3`
  color: ${colors.text};
  font-size: ${fontSizes.lead};
  font-weight: ${fontWeights.bold};
`;

const Suggestions = styled.section`
  display: grid;
  gap: ${space.sm};
`;

// A suggestion: glass row, the round plus takes it over.
const Suggestion = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${space.md};
  min-width: 0;
  padding: ${space.md} ${space.md} ${space.md} ${space.lg};
  border-radius: ${radii.small};
  ${glassSurface}
  & > div {
    min-width: 0;
  }
`;
