import { Link, useNavigate, useParams } from 'react-router-dom';
import styled from 'styled-components';
import { BiTrophy } from 'react-icons/bi';
import PageLayout from '../components/layout/PageLayout';
import Button from '../components/ui/Button';
import Message from '../components/ui/Message';
import PageTitle, { PageSubtitle } from '../components/ui/PageTitle';
import { useUndo } from '../components/ui/UndoProvider';
import useNow from '../components/workout/useNow';
import FeelingPicker from '../components/workout/FeelingPicker';
import ListRow from '../components/ui/ListRow';
import WeekCard from '../components/progress/WeekCard';
import PrimaryAction from '../components/ui/PrimaryAction';
import { formatDuration, workoutTitle } from '../components/workout/workoutText';
import { newRecordsOf, recordText } from '../components/workout/workoutRecords';
import { colors, fonts, fontWeights, radii, space } from '../styles/tokens';
import { glassSurface, panelSurface } from '../components/ui/glass';
import { staggerChildren, staggerPop, useCountUp } from '../styles/motion';
import { useTranslation } from '../i18n/LanguageContext';
import { routes } from '../routes';
import { ON_PLAN_THRESHOLD } from '../utils/analysis/adherence';
import { isPlanActive, migratePlan } from '../utils/workoutPlan';
import {
  hasDoneSets,
  isWorkoutRunning,
  loggedExerciseName,
  planFromWorkout,
  toDateKey,
  updateWorkout,
  workoutDeviations,
  workoutDuration,
  workoutSummary,
} from '../utils/workoutLog';


// Shown after "Finish training", in the layout of the Figma page "V7 · Studio &
// Glass" (18-85 "Geschafft"): duration and confirmed sets, the week, the next
// step, key figures, new personal records and deviations from the plan, how
// it was, and the actions "Save training" and "Open analysis".
// onAddPlan is optional: with it, a free training can be saved as a plan (E105).
export default function WorkoutSummaryPage({ plans = [], workouts, onAddWorkout, onAddPlan, onUpdateWorkout, onDeleteWorkout }) {
  const { t, language } = useTranslation();
  const navigate = useNavigate();
  const showUndo = useUndo();
  const { workoutId } = useParams();
  const workout = workouts.find(item => item.id === workoutId);
  const now = useNow(Boolean(workout && isWorkoutRunning(workout)));

  if (!workout) {
    return (
      <PageLayout>
        <Message role="alert">
          <p>{t('workout.notFound')}</p>
          <Link to={routes.diary}>{t('workout.backToDiary')}</Link>
        </Message>
      </PageLayout>
    );
  }

  const format = value => value.toLocaleString(language, { maximumFractionDigits: 1 });
  const summary = workoutSummary(workout);
  const duration = formatDuration(workoutDuration(workout, now), t);
  const isEmpty = !hasDoneSets(workout);
  const records = isEmpty ? [] : newRecordsOf(workout, workouts);
  const deviations = workoutDeviations(workout);
  const nameOf = exercise => loggedExerciseName(exercise, language);
  const exerciseById = id => workout.exercises.find(item => item.id === id);
  const dateLabel =
    workout.date === toDateKey()
      ? t('summary.today')
      : new Date(`${workout.date}T12:00:00`).toLocaleDateString(language, { weekday: 'long', day: 'numeric', month: 'long' });
  const shortDate = new Date(`${workout.date}T12:00:00`).toLocaleDateString(language, { day: 'numeric', month: 'numeric' });
  const holdTime = `${Math.floor(summary.seconds / 60)}:${String(summary.seconds % 60).padStart(2, '0')}`;
  // The week card as on the today page, for the week of this training.
  const activePlans = plans.map(migratePlan).filter(isPlanActive);

  function deviationText(deviation) {
    const exercise = nameOf(exerciseById(deviation.exerciseId));
    if (deviation.type === 'skipped') return t('summary.deviations.skipped', { exercise });
    return deviation.count === 1
      ? t('summary.deviations.missingSet', { exercise })
      : t('summary.deviations.missingSets', { exercise, count: deviation.count });
  }

  function handleDiscard() {
    onDeleteWorkout(workout.id);
    showUndo(t('diary.running.discarded'), () => onAddWorkout(workout));
    navigate(routes.today);
  }

  // Key figures as one line: "Sets 1 of 3 · Volume 520 kg · Plan followed 33 % (With deviations)".
  const figures = [
    summary.plannedSets
      ? `${t('summary.sets')} ${t('summary.setsValue', { done: summary.doneSets, planned: summary.plannedSets })}`
      : null,
    `${t('summary.volume')} ${format(summary.volume)} kg`,
    summary.bodyweightReps > 0 ? `${t('summary.bodyweightReps')} ${summary.bodyweightReps}` : null,
    summary.seconds > 0 ? `${t('summary.holdTime')} ${holdTime} min` : null,
    summary.adherence !== null
      ? `${t('summary.adherence')} ${Math.round(summary.adherence * 100)} % (${t(
          summary.adherence >= ON_PLAN_THRESHOLD ? 'summary.status.onPlan' : 'summary.status.deviated'
        )})`
      : null,
  ].filter(Boolean);

  return (
    <PageLayout>
      <Title>{t('summary.title')}</Title>
      <Subtitle>
        {workoutTitle(workout, t)} · {dateLabel}
      </Subtitle>

      {isEmpty ? (
        <Message role="status">
          <p>{t('summary.empty')}</p>
        </Message>
      ) : (
        <Headline>{t('summary.headline')}</Headline>
      )}
      {records.length > 0 && (
        <RecordNotice role="status">
          <BiTrophy aria-hidden="true" />
          {records.length === 1 ? t('summary.records.notice') : t('summary.records.noticeMany', { count: records.length })}
        </RecordNotice>
      )}

      <Stats>
        <Stat label={t('summary.metric.duration')} value={duration ?? t('summary.durationUnknown')} format={format} />
        <Stat label={t('summary.metric.sets')} value={summary.doneSets} format={format} />
        {!isEmpty && <Stat label={t('summary.metric.volume')} value={summary.volume} format={format} />}
        {!isEmpty && <Stat label={t('summary.metric.records')} value={records.length} format={format} />}
      </Stats>

      {!isEmpty && <WeekCard plans={activePlans} workouts={workouts} today={workout.date} />}

      <Rows>
        {!isEmpty && <ListRow title={t('summary.next.title')} description={t('summary.next.text')} />}
        <ListRow title={t('summary.keyFigures')} description={figures.join(' · ')} />
        {!isEmpty && (
          <Panel aria-labelledby="summaryRecordsTitle">
            <CardTitle id="summaryRecordsTitle">{t('summary.records.title')}</CardTitle>
            {records.length === 0 ? (
              <CardText>{t('summary.records.none')}</CardText>
            ) : (
              <List>
                {records.map(record => (
                  <li key={`${record.exercise.id}-${record.side}-${record.type}`}>
                    <BiTrophy aria-hidden="true" />
                    {recordText(record, nameOf(record.exercise), { t, language })}
                  </li>
                ))}
              </List>
            )}
          </Panel>
        )}
        {workout.plan && (
          <Panel aria-labelledby="summaryDeviationsTitle">
            <CardTitle id="summaryDeviationsTitle">{t('summary.deviations.title')}</CardTitle>
            {deviations.length === 0 ? (
              <CardText>{t('summary.deviations.none')}</CardText>
            ) : (
              <List>
                {deviations.map(deviation => (
                  <li key={`${deviation.exerciseId}-${deviation.type}`}>{deviationText(deviation)}</li>
                ))}
              </List>
            )}
          </Panel>
        )}
        {workout.note && <ListRow title={t('summary.note')} description={workout.note} />}
      </Rows>

      {/* Needs onUpdateWorkout; without it the rating is not offered. */}
      {onUpdateWorkout && !isEmpty && (
        <FeelingCard>
          <FeelingPicker
            value={workout.feeling ?? null}
            onChange={feeling => onUpdateWorkout(updateWorkout(workout, { feeling }))}
          />
        </FeelingCard>
      )}

      <Rows>
        <PrimaryAction type="button" onClick={() => navigate(routes.today)}>
          {t('summary.done')}
        </PrimaryAction>
        {/* A free training can become a plan: the exercises and sets as done (E105). */}
        {onAddPlan && !workout.plan && !isEmpty && (
          <ListRow
            title={t('summary.savePlan.title')}
            description={t('summary.savePlan.text')}
            onClick={() => {
              const plan = planFromWorkout(workout, {
                name: t('summary.savePlan.name', { date: shortDate }),
                dayName: t('summary.savePlan.day'),
              });
              onAddPlan(plan);
              navigate(routes.editPlan(plan.id));
            }}
          />
        )}
        <ListRow to={routes.analysis} title={t('summary.analysis.title')} description={t('summary.analysis.text')} />
        <ListRow
          title={t('summary.edit')}
          description={t('summary.editText')}
          onClick={() => navigate(routes.workout(workout.id))}
        />
        {isEmpty && (
          <Button $variant="secondary" onClick={handleDiscard}>
            {t('summary.discard')}
          </Button>
        )}
      </Rows>
    </PageLayout>
  );
}

const Headline = styled.p`
  color: ${colors.textMuted};
  font-weight: ${fontWeights.medium};
`;

// "GESCHAFFT": the big calm heading of the screen.
const Title = styled(PageTitle)`
  font-family: ${fonts.heading};
  font-size: 4rem;
  font-weight: ${fontWeights.display};
  letter-spacing: 0.01em;
  line-height: 0.95;
  text-transform: uppercase;
`;

const Subtitle = styled(PageSubtitle)`
  margin-top: -${space.sm};
`;

// A big number that counts up; screen readers get the final value at once.
function Stat({ label, value, format }) {
  const shown = useCountUp(typeof value === 'number' ? value : 0);
  const text = typeof value === 'number' ? format(shown) : value;
  const final = typeof value === 'number' ? format(value) : value;
  return (
    <StatBox>
      <StatValue aria-label={final} $text={typeof value !== 'number'}>{text}</StatValue>
      <StatLabel>{label}</StatLabel>
    </StatBox>
  );
}

const Stats = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: ${space.md};
  ${staggerChildren('> *', staggerPop)}
`;

const StatBox = styled.p`
  display: flex;
  flex-direction: column;
  gap: ${space.xs};
  min-width: 0;
  padding: ${space.lg};
  border-radius: ${radii.large};
  ${panelSurface}
`;

const StatValue = styled.span`
  font-family: ${fonts.heading};
  font-size: ${props => (props.$text ? '2rem' : '2.75rem')};
  font-weight: ${fontWeights.display};
  line-height: 1;
  font-variant-numeric: tabular-nums;
  white-space: ${props => (props.$text ? 'nowrap' : 'normal')};
  overflow-wrap: anywhere;
`;

const StatLabel = styled.span`
  color: ${colors.textMuted};
  font-size: 0.75rem;
`;

// New personal bests: a glass chip with a trophy.
const RecordNotice = styled.p`
  display: flex;
  align-items: center;
  align-self: start;
  gap: ${space.sm};
  min-height: 44px;
  padding: 0 ${space.lg};
  border-radius: ${radii.pill};
  font-weight: ${fontWeights.bold};
  ${glassSurface}
  svg {
    flex-shrink: 0;
    color: ${colors.accent};
    font-size: 1.375rem;
  }
`;

const Rows = styled.div`
  display: grid;
  gap: ${space.md};
`;

// Records and deviations: a calm panel with a title and a list.
const Panel = styled.section`
  display: grid;
  gap: ${space.sm};
  padding: 14px 18px;
  border-radius: ${radii.large};
  ${panelSurface}
`;

const CardTitle = styled.h2`
  font-size: 1rem;
  font-weight: ${fontWeights.bold};
`;

const CardText = styled.p`
  color: ${colors.textMuted};
  font-size: 0.75rem;
`;

const List = styled.ul`
  display: flex;
  flex-wrap: wrap;
  gap: ${space.sm};
  list-style: none;
  color: ${colors.textMuted};
  font-size: 0.8125rem;
  li {
    display: inline-flex;
    align-items: center;
    gap: ${space.sm};
    min-height: 36px;
    padding: ${space.xs} ${space.md};
    border-radius: ${radii.pill};
    ${glassSurface}
    color: ${colors.text};
  }
  svg {
    flex-shrink: 0;
    color: ${colors.accent};
  }
`;

const FeelingCard = styled.div`
  padding: ${space.lg} 18px;
  border-radius: ${radii.large};
  ${panelSurface}
`;
