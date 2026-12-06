import { staggerChildren } from '../styles/motion';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { BiGridAlt, BiPlus } from 'react-icons/bi';
import PageLayout from '../components/layout/PageLayout';
import WorkoutPlanCard from '../components/workoutPlans/WorkoutPlanCard';
import PlanFileImport from '../components/workoutPlans/PlanFileImport';
import PageTitle from '../components/ui/PageTitle';
import { colors, fontWeights, fonts, radii, sizes, space } from '../styles/tokens';
import { glassSurface, pressable, sheen } from '../components/ui/glass';
import GlassRow from '../components/ui/GlassRow';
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

  // V10: no explanations. A big glass tile "+ New plan" and two glass rows
  // (template, load from file). The plans are dark panels with a cover.
  return (
    <PageLayout columns>
      <PageTitle>{t('plans.title')}</PageTitle>
      {!isEmpty && (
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
      <NextPlan type="button" onClick={() => navigate(routes.newPlan)}>
        <BiPlus aria-hidden="true" />
        <NextTitle>{t('plansPage.newPlan')}</NextTitle>
      </NextPlan>
      <Rows>
        <GlassRow type="button" onClick={() => navigate(routes.newPlan)}>
          <BiGridAlt aria-hidden="true" />
          {t('plansPage.template')}
        </GlassRow>
        <PlanFileImport onImport={onDuplicatePlan} />
      </Rows>
    </PageLayout>
  );
}

// The big glass tile "+ New plan".
const NextPlan = styled.button`
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: ${space.sm};
  min-height: 10rem;
  padding: ${space.xl};
  border-radius: ${radii.xl};
  color: ${colors.text};
  ${glassSurface}
  ${sheen()}
  ${pressable}
  svg {
    position: relative;
    z-index: 1;
    color: ${colors.accent};
    font-size: 3rem;
  }
`;

const NextTitle = styled.span`
  position: relative;
  z-index: 1;
  font-family: ${fonts.heading};
  font-size: 1.5rem;
  font-weight: ${fontWeights.display};
  text-transform: uppercase;
`;

const Rows = styled.div`
  display: grid;
  gap: ${space.sm};
`;

const PlanList = styled.ul`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: ${space.md};
  list-style: none;
  ${staggerChildren()}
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
