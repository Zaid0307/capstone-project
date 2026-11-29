import { Link, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { BiPlus, BiPlusCircle } from 'react-icons/bi';
import PageLayout from '../components/layout/PageLayout';
import WorkoutPlanCard from '../components/workoutPlans/WorkoutPlanCard';
import PlanFileImport from '../components/workoutPlans/PlanFileImport';
import PrimaryAction from '../components/ui/PrimaryAction';
import Message from '../components/ui/Message';
import PageTitle, { PageSubtitle } from '../components/ui/PageTitle';
import { colors, fontSizes, fontWeights, radii, shadows, sizes, space } from '../styles/tokens';
import { BottomActions } from '../components/planEditor/v5Styles';
import { useTranslation } from '../i18n/LanguageContext';
import { routes } from '../routes';
import { useExerciseLibrary } from '../data/exerciseLibraryLoader';
import { isPlanActive } from '../utils/workoutPlan';

// Date of the last finished training per plan.
function lastTrainedByPlan(workouts) {
  const result = new Map();
  for (const workout of workouts) {
    const planId = workout.plan?.planId;
    if (workout.status !== 'done' || !planId) continue;
    if (!result.has(planId) || result.get(planId) < workout.date) result.set(planId, workout.date);
  }
  return result;
}

export default function WorkoutPlansPage({
  plans,
  workouts = [],
  onDuplicatePlan,
  onDeletePlan,
  onRestorePlan,
  onUpdatePlan,
}) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  // Exercise names of the opened plans come from the catalog; render again once it is loaded.
  useExerciseLibrary();
  const isEmpty = plans.length === 0;
  // Several plans can be active at once; archived ones are kept for the analyses.
  const lastTrained = lastTrainedByPlan(workouts);
  // Most recently trained first; plans never trained keep their order.
  const activePlans = plans
    .filter(isPlanActive)
    .map((plan, index) => ({ plan, index }))
    .sort((a, b) => {
      const dateA = lastTrained.get(a.plan.id) ?? '';
      const dateB = lastTrained.get(b.plan.id) ?? '';
      return dateA === dateB ? a.index - b.index : dateB.localeCompare(dateA);
    })
    .map(item => item.plan);
  const archivedPlans = plans.filter(plan => !isPlanActive(plan));

  const card = plan => (
    <WorkoutPlanCard
      plan={plan}
      lastTrained={lastTrained.get(plan.id) ?? null}
      onDuplicatePlan={onDuplicatePlan}
      onDeletePlan={onDeletePlan}
      onRestorePlan={onRestorePlan}
      onUpdatePlan={onUpdatePlan}
    />
  );

  const createButton = (
    <PrimaryAction onClick={() => navigate(routes.newPlan)}>
      <BiPlusCircle aria-hidden="true" />
      {t('plans.create')}
    </PrimaryAction>
  );

  // Figma "Pläne": active plan, own plans and templates as cards, the two
  // actions at the bottom (create, then view the active plan).
  // Figma V7 "Deine Pläne" (18-110): one row per plan, the large card "+ Your next
  // plan" and the main button. Plan actions stay in each row's ⋮ menu.
  return (
    <PageLayout>
      <PageTitle>{t('plans.title')}</PageTitle>
      <PageSubtitle>{t('plansPage.subtitle')}</PageSubtitle>
      {isEmpty ? (
        <Message>
          <p>{t('plans.empty')}</p>
        </Message>
      ) : (
        <>
          <PlanList aria-label={t('plans.active')}>
            {activePlans.map(plan => (
              <li key={plan.id}>{card(plan)}</li>
            ))}
          </PlanList>
          {archivedPlans.length > 0 && (
            <details>
              <ArchiveSummary>{t('plans.archive', { count: archivedPlans.length })}</ArchiveSummary>
              <PlanList aria-label={t('plans.archived')}>
                {archivedPlans.map(plan => (
                  <li key={plan.id}>{card(plan)}</li>
                ))}
              </PlanList>
            </details>
          )}
        </>
      )}
      <NextPlan to={routes.newPlan}>
        <BiPlus aria-hidden="true" />
        <NextTitle>{t('plansPage.nextTitle')}</NextTitle>
        <Muted>{t('plansPage.nextText')}</Muted>
      </NextPlan>
      <BottomActions>
        {createButton}
        <PlanFileImport onImport={onDuplicatePlan} />
      </BottomActions>
    </PageLayout>
  );
}






// The large glass card "+ Your next plan" (Figma: 342 × 211, radius 32).
const NextPlan = styled(Link)`
  display: flex;
  flex-direction: column;
  gap: ${space.sm};
  min-height: 12rem;
  padding: ${space.xl};
  border: 1px solid ${colors.glassBorder};
  border-radius: ${radii.xl};
  background-color: ${colors.glass};
  box-shadow: ${shadows.card};
  color: ${colors.text};
  text-decoration: none;
  svg {
    color: ${colors.textMuted};
    font-size: 1.75rem;
  }
  &:hover {
    border-color: ${colors.link};
  }
`;

const NextTitle = styled.span`
  margin-top: auto;
  font-size: 1.5rem;
  font-weight: ${fontWeights.bold};
`;

const Muted = styled.p`
  color: ${colors.textMuted};
  font-size: ${fontSizes.caption};
  font-variant-numeric: tabular-nums;
`;


const PlanList = styled.ul`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: ${space.md};
  list-style: none;
`;

const ArchiveSummary = styled.summary`
  display: flex;
  align-items: center;
  min-height: ${sizes.touchTarget};
  margin-bottom: ${space.sm};
  color: ${colors.textMuted};
  font-weight: ${fontWeights.medium};
  cursor: pointer;
`;
