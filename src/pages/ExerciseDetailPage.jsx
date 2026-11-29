import { Link, useParams } from 'react-router-dom';
import styled from 'styled-components';
import { BiArrowBack, BiDumbbell } from 'react-icons/bi';
import PageLayout from '../components/layout/PageLayout';
import ListRow from '../components/ui/ListRow';
import ExerciseMedia from '../components/ui/ExerciseMedia';
import Message from '../components/ui/Message';
import PageTitle, { PageSubtitle } from '../components/ui/PageTitle';
import { BottomActions, cardHeading } from '../components/planEditor/v5Styles';
import GlassCard from '../components/ui/GlassCard';
import MediaPanel from '../components/ui/MediaPanel';
import { EQUIPMENT } from '../data/equipment';
import { exerciseById, exerciseGroups } from '../data/exerciseLibrary';
import { useExerciseDetails } from '../data/exerciseDetails';
import { MUSCLES } from '../data/muscles';
import { colors, fontSizes, fontWeights, sizes, space } from '../styles/tokens';
import { useTranslation } from '../i18n/LanguageContext';
import { routes } from '../routes';

const ROLES = [
  ['primary', 'primary'],
  ['secondary', 'secondary'],
  ['stabilizers', 'stabilizer'],
];

// One exercise (Figma "Übungen" → exercise): medium on top, "Ausführung" as a
// numbered list, muscle roles and equipment; at the bottom its analysis and the
// way back to its muscle group. Route /exercises/detail/:exerciseId (the app
// lead adds it). Props: exerciseId? (defaults to the route parameter).
export default function ExerciseDetailPage({ exerciseId: exerciseIdProp }) {
  const { t, language } = useTranslation();
  const params = useParams();
  const exercise = exerciseById(exerciseIdProp ?? params.exerciseId ?? '');
  const details = useExerciseDetails();

  if (!exercise) {
    return (
      <PageLayout>
        <Message role="alert">
          <p>{t('exercisesPage.notFound')}</p>
          <Link to={routes.exercises}>{t('exercises.back')}</Link>
        </Message>
      </PageLayout>
    );
  }

  const text = value => value?.[language] ?? value?.en ?? '';
  const name = text(exercise.name);
  const group = exerciseGroups(exercise)[0] ?? null;
  const detail = details?.[exercise.id];
  const steps = detail ? [detail.execution.start, ...detail.execution.steps].map(text).filter(Boolean) : [];
  const muscleNames = ids => [...new Set(ids.map(id => MUSCLES[id]?.[language] ?? MUSCLES[id]?.en ?? id))];
  const equipment = exercise.equipment.map(item => EQUIPMENT[item]?.[language] ?? EQUIPMENT[item]?.en ?? item);
  const subline = [equipment[0] ?? t('exercisesPage.bodyweight'), group ? t(`muscle.${group}`) : null]
    .filter(Boolean)
    .join(' · ');

  return (
    <PageLayout>
      <BackLink to={group ? routes.muscleGroup(group) : routes.exercises}>
        <BiArrowBack aria-hidden="true" />
        {group ? t(`muscle.${group}`) : t('exercises.title')}
      </BackLink>
      <PageTitle>{name}</PageTitle>
      <PageSubtitle>{subline}</PageSubtitle>
      <MediaPanel title={name} subtitle={subline}>
        <ExerciseMedia
          exerciseId={exercise.id}
          name={name}
          fallback={
            <MediaPlaceholder role="img" aria-label={t('exercises.noImage')}>
              <BiDumbbell aria-hidden="true" />
            </MediaPlaceholder>
          }
        />
      </MediaPanel>

      <GlassCard aria-labelledby="exerciseExecution">
        <CardTitle id="exerciseExecution">{t('exercisesPage.execution')}</CardTitle>
        {detail?.setup && <Muted>{text(detail.setup)}</Muted>}
        {details === null ? (
          <p role="status">{t('exercisesPage.loading')}</p>
        ) : steps.length > 0 ? (
          <Steps>
            {steps.map((step, index) => (
              <li key={index}>{step}</li>
            ))}
          </Steps>
        ) : (
          <Muted>{t('exercisesPage.noExecution')}</Muted>
        )}
      </GlassCard>

      <GlassCard aria-labelledby="exerciseMuscles">
        <CardTitle id="exerciseMuscles">{t('exercisesPage.muscles')}</CardTitle>
        <Roles>
          {ROLES.map(([list, role]) => (
            <div key={role}>
              <dt>{t(`analysis.muscleMap.roleCount.${role}`)}</dt>
              <dd>{muscleNames(exercise.muscles[list] ?? []).join(', ') || '–'}</dd>
            </div>
          ))}
        </Roles>
      </GlassCard>

      <GlassCard aria-labelledby="exerciseEquipment">
        <CardTitle id="exerciseEquipment">{t('exercisesPage.equipment')}</CardTitle>
        <p>{equipment.length ? equipment.join(', ') : t('exercisesPage.noEquipment')}</p>
      </GlassCard>

      <BottomActions>
        <ListRow
          to={routes.exerciseAnalysis(exercise.id)}
          aria-label={t('exercisesPage.toAnalysis')}
          title={t('exercisesPage.toAnalysis')}
          description={t('exercisesPage.yourProgressText')}
        />
        <ListRow
          to={group ? routes.muscleGroup(group) : routes.exercises}
          aria-label={t('exercisesPage.backToList')}
          title={t('exercisesPage.backToList')}
          description={t('exercisesPage.backText')}
        />
      </BottomActions>
    </PageLayout>
  );
}

const BackLink = styled(Link)`
  display: inline-flex;
  align-self: flex-start;
  align-items: center;
  gap: ${space.sm};
  min-height: ${sizes.touchTarget};
  color: ${colors.link};
  font-weight: ${fontWeights.bold};
`;



// No picture yet: a calm symbol in the dark panel (the panel shows name and subline).
const MediaPlaceholder = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  height: 100%;
  color: ${colors.onMediaMuted};
  svg {
    width: 3.5rem;
    height: 3.5rem;
  }
`;


const CardTitle = styled.h2`
  ${cardHeading}
`;

const Muted = styled.p`
  color: ${colors.textMuted};
  font-size: ${fontSizes.caption};
`;

const Steps = styled.ol`
  display: grid;
  gap: ${space.sm};
  padding-left: ${space.xl};
  li::marker {
    color: ${colors.link};
    font-weight: ${fontWeights.bold};
  }
`;

const Roles = styled.dl`
  display: grid;
  gap: ${space.sm};
  dt {
    font-weight: ${fontWeights.bold};
  }
  dd {
    color: ${colors.textMuted};
    font-size: ${fontSizes.caption};
    overflow-wrap: anywhere;
  }
`;
