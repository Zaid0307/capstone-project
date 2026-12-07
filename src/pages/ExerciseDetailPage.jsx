import { duration, easing } from '../styles/motion';
import Collapse from '../components/ui/Collapse';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import styled from 'styled-components';
import { BiArrowBack, BiChevronDown, BiDumbbell, BiLineChart, BiPlay, BiPlus } from 'react-icons/bi';
import PageLayout from '../components/layout/PageLayout';
import ListRow from '../components/ui/ListRow';
import PlateButton from '../components/ui/PlateButton';
import { EquipmentGlyph, LevelBars, TimerGlyph, exerciseFacts } from '../components/exercises/exerciseFacts';
import { glassSurface, panelSurface, pressable, primaryGlassSurface, sheen } from '../components/ui/glass';
import ExerciseMedia from '../components/ui/ExerciseMedia';
import Message from '../components/ui/Message';
import { BottomActions } from '../components/planEditor/v5Styles';
import MediaPanel from '../components/ui/MediaPanel';
import { exerciseById, exerciseGroups } from '../data/exerciseLibrary';
import { useExerciseDetails } from '../data/exerciseDetails';
import { MUSCLES } from '../data/muscles';
import { colors, fontSizes, fonts, fontWeights, radii, space } from '../styles/tokens';
import { useTranslation } from '../i18n/LanguageContext';
import { routes } from '../routes';

// First short clause of a step: cut at the first comma, period or semicolon. It is
// shown in full (wrapping, two lines at most); the full text opens on tap.
export function shortStep(text) {
  return text.split(/[,.;:]/)[0].trim();
}

const MUSCLE_ROLES = [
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
  const details = useExerciseDetails(language);
  const navigate = useNavigate();
  const [openStep, setOpenStep] = useState(null);
  const [showStabilizers, setShowStabilizers] = useState(false);
  const [pressedMuscle, setPressedMuscle] = useState(null);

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
  const facts = exerciseFacts(exercise, t, language);
  const eyebrow = [group ? t(`muscle.${group}`) : null, exercise.category ? t(`exerciseFilters.kindNames.${exercise.category}`) : null]
    .filter(Boolean)
    .join(' · ');
  const backTo = group ? routes.muscleGroup(group) : routes.exercises;
  const chipGroups = MUSCLE_ROLES.map(([list, role]) => [role, muscleNames(exercise.muscles[list] ?? [])]);

  return (
    <PageLayout columns>
      <TopBar>
        <PlateButton aria-label={group ? t(`muscle.${group}`) : t('exercises.title')} onClick={() => navigate(backTo)}>
          <BiArrowBack aria-hidden="true" />
        </PlateButton>
        <Eyebrow>{eyebrow}</Eyebrow>
        <PlateButton aria-label={t('exercisesPage.addToPlan')} onClick={() => navigate(routes.plans)}>
          <BiPlus aria-hidden="true" />
        </PlateButton>
      </TopBar>
      <Title>{name}</Title>
      <Media>
        <ExerciseMedia
          exerciseId={exercise.id}
          name={name}
          fallback={
            <MediaPlaceholder role="img" aria-label={t('exercises.noImage')}>
              <BiDumbbell aria-hidden="true" />
            </MediaPlaceholder>
          }
        />
      </Media>

      <Chips role="group" aria-label={t('exercisesPage.muscles')}>
        {chipGroups.map(([role, names]) => {
          const hidden = role === 'stabilizer' && !showStabilizers;
          if (names.length === 0) return null;
          if (hidden) {
            return (
              <MuscleChip key={role} type="button" aria-expanded="false" onClick={() => setShowStabilizers(true)}>
                <Dot $role={role} aria-hidden="true" />
                {t('exercisesPage.moreMuscles', { count: names.length })}
              </MuscleChip>
            );
          }
          return names.map(muscle => (
            <MuscleChip
              key={`${role}-${muscle}`}
              type="button"
              aria-pressed={pressedMuscle === muscle}
              onClick={() => setPressedMuscle(pressedMuscle === muscle ? null : muscle)}
            >
              <Dot $role={role} aria-hidden="true" />
              {muscle}
            </MuscleChip>
          ));
        })}
      </Chips>
      <RoleLegend aria-label={t('exercisesPage.roleLegend')}>
        <li>
          <Dot $role="primary" aria-hidden="true" />
          {t('exercisesPage.role.primary')}
        </li>
        <li>
          <Dot $role="secondary" aria-hidden="true" />
          {t('exercisesPage.role.secondary')}
        </li>
      </RoleLegend>

      <Tiles role="group" aria-label={t('exercisesPage.facts')}>
        <Tile role="group" aria-label={facts.equipmentLabel}>
          <EquipmentGlyph aria-hidden="true" />
          <span>{facts.equipment}</span>
        </Tile>
        {facts.level && (
          <Tile role="group" aria-label={facts.levelLabel}>
            <LevelBars count={facts.bars} large />
            <span>{facts.level}</span>
          </Tile>
        )}
        {facts.sets && (
          <Tile role="group" aria-label={facts.doseLabel}>
            <b>{facts.sets}×</b>
            <span>{facts.range}</span>
          </Tile>
        )}
        {facts.rest && (
          <Tile role="group" aria-label={facts.restLabel}>
            <TimerGlyph aria-hidden="true" />
            <span>{facts.rest}</span>
          </Tile>
        )}
      </Tiles>

      <Panel aria-labelledby="exerciseExecution">
        <CardTitle id="exerciseExecution">{t('exercisesPage.execution')}</CardTitle>
        {detail?.setup && <Muted>{text(detail.setup)}</Muted>}
        {details === null ? (
          <p role="status">{t('exercisesPage.loading')}</p>
        ) : steps.length > 0 ? (
          <Steps>
            {steps.map((step, index) => (
              <li key={index}>
                <StepButton
                  type="button"
                  aria-expanded={openStep === index}
                  onClick={() => setOpenStep(openStep === index ? null : index)}
                >
                  <StepNumber aria-hidden="true">{index + 1}</StepNumber>
                  <span>{shortStep(step)}</span>
                  <BiChevronDown aria-hidden="true" data-open={openStep === index ? '' : undefined} />
                </StepButton>
                <Collapse open={openStep === index}>
                  <StepText>{step}</StepText>
                </Collapse>
              </li>
            ))}
          </Steps>
        ) : (
          <Muted>{t('exercisesPage.noExecution')}</Muted>
        )}
      </Panel>

      <Actions>
        <GlassAction as={Link} to={routes.exerciseAnalysis(exercise.id)}>
          <BiLineChart aria-hidden="true" />
          {t('exercisesPage.history')}
        </GlassAction>
        <VoltAction as={Link} to={routes.plans}>
          <BiPlay aria-hidden="true" />
          {t('exercisesPage.toPlan')}
        </VoltAction>
      </Actions>

      <BottomActions>
        <ListRow
          to={backTo}
          aria-label={t('exercisesPage.backToList')}
          title={t('exercisesPage.backToList')}
          description={t('exercisesPage.backText')}
        />
      </BottomActions>
    </PageLayout>
  );
}

const TopBar = styled.div`
  display: flex;
  align-items: center;
  gap: ${space.md};
  /* Room for the profile button of the page at the top right. */
  padding-right: 56px;
`;

const Eyebrow = styled.p`
  flex: 1;
  min-width: 0;
  color: ${colors.textMuted};
  font-size: ${fontSizes.caption};
  font-weight: ${fontWeights.bold};
  letter-spacing: 0.06em;
  text-transform: uppercase;
`;

// Big heading font; wraps and is never cut (E148).
const Title = styled.h1`
  font-family: ${fonts.heading};
  font-size: 2.75rem;
  font-weight: ${fontWeights.display};
  line-height: 1.02;
  text-transform: uppercase;
  overflow-wrap: break-word;
  hyphens: auto;
`;

// Picture area: calm panel surface with a subtle glass edge (no bright border).
const Media = styled(MediaPanel)`
  border: 1px solid ${colors.glassEdge};
  border-radius: ${radii.large};
  background-color: ${colors.panel};
`;

const Chips = styled.div`
  display: flex;
  flex-flow: row wrap;
  align-items: center;
  gap: 6px;
`;

const ROLE_COLORS = { primary: '#FF453A', secondary: '#FF9F0A', stabilizer: colors.textMuted };

const Dot = styled.span`
  flex-shrink: 0;
  width: ${props => (props.$role === 'primary' ? '12px' : props.$role === 'secondary' ? '10px' : '8px')};
  height: ${props => (props.$role === 'primary' ? '12px' : props.$role === 'secondary' ? '10px' : '8px')};
  border-radius: 50%;
  background-color: ${props => ROLE_COLORS[props.$role]};
`;

const RoleLegend = styled.ul`
  display: flex;
  flex-wrap: wrap;
  gap: ${space.xs} ${space.md};
  color: ${colors.textMuted};
  font-size: 0.75rem;
  list-style: none;
  li {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }
`;

const MuscleChip = styled.button`
  display: inline-flex;
  flex: 0 0 auto;
  width: auto;
  align-items: center;
  gap: 6px;
  min-height: 44px;
  padding: 0 ${space.md};
  border-radius: ${radii.pill};
  color: ${colors.text};
  font: inherit;
  font-size: 0.8125rem;
  font-weight: ${fontWeights.bold};
  ${glassSurface}
  ${sheen()}
  ${pressable}
  &[aria-pressed='true'] {
    outline: 2px solid ${colors.accent};
    outline-offset: -2px;
  }
`;

const Tiles = styled.div`
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: ${space.sm};
`;

const Tile = styled.div`
  display: grid;
  justify-items: center;
  align-content: center;
  gap: ${space.sm};
  min-height: 92px;
  padding: ${space.md} ${space.xs};
  border-radius: 18px;
  text-align: center;
  color: ${colors.text};
  ${glassSurface}
  svg {
    width: 28px;
    height: 28px;
    color: ${colors.accent};
  }
  b {
    font-family: ${fonts.heading};
    font-size: 1.75rem;
    font-weight: ${fontWeights.display};
    line-height: 1;
  }
  span {
    color: ${colors.textMuted};
    font-size: 0.6875rem;
    font-weight: ${fontWeights.medium};
    overflow-wrap: anywhere;
  }
`;

const Panel = styled.section`
  display: grid;
  gap: ${space.md};
  padding: ${space.lg};
  border-radius: ${radii.large};
  ${panelSurface}
`;

const Steps = styled.ol`
  display: grid;
  gap: ${space.sm};
  list-style: none;
`;

const StepButton = styled.button`
  display: flex;
  align-items: center;
  gap: ${space.md};
  width: 100%;
  min-height: 52px;
  padding: ${space.sm} ${space.md};
  border-radius: 18px;
  color: ${colors.text};
  font: inherit;
  text-align: left;
  ${glassSurface}
  ${sheen()}
  ${pressable}
  & > span:nth-child(2) {
    flex: 1;
    min-width: 0;
    display: -webkit-box;
    overflow: hidden;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    overflow-wrap: break-word;
  }
  & > svg {
    flex-shrink: 0;
    color: ${colors.textMuted};
    font-size: 1.375rem;
    transition: transform ${duration.base} ${easing.spring};
  }
  & > svg[data-open] {
    transform: rotate(180deg);
  }
`;

const StepNumber = styled.span`
  display: inline-grid;
  place-items: center;
  flex-shrink: 0;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: 1.5px solid ${colors.plateRing};
  font-family: ${fonts.heading};
  font-weight: ${fontWeights.display};
`;

const StepText = styled.p`
  padding: ${space.sm} ${space.md} 0 calc(${space.md} + 32px + ${space.md});
  color: ${colors.textMuted};
`;

const Actions = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: ${space.md};
`;

const actionBase = `
  display: inline-flex;
  justify-content: center;
  align-items: center;
  gap: 8px;
  min-height: 56px;
  border-radius: 999px;
  font-weight: 700;
  text-decoration: none;
  svg {
    font-size: 1.375rem;
  }
`;

const GlassAction = styled.a`
  ${actionBase}
  color: ${colors.text};
  ${glassSurface}
  ${sheen()}
  ${pressable}
`;

const VoltAction = styled.a`
  ${actionBase}
  ${primaryGlassSurface}
  ${sheen(true)}
  ${pressable}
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
  font-size: 1rem;
  font-weight: ${fontWeights.bold};
`;

const Muted = styled.p`
  color: ${colors.textMuted};
  font-size: ${fontSizes.caption};
`;
