import { useMemo } from 'react';
import PageLayout from '../components/layout/PageLayout';
import PageTitle, { PageSubtitle } from '../components/ui/PageTitle';
import GoalsCard from '../components/progress/GoalsCard';
import BodyDataCard from '../components/progress/BodyDataCard';
import HealthImportCard from '../components/progress/HealthImportCard';
import useSyncedEntries from '../components/progress/useSyncedEntries';
import { isPlanActive, migratePlan } from '../utils/workoutPlan';
import { toDateKey } from '../utils/workoutLog';
import { useTranslation } from '../i18n/LanguageContext';

// "Fortschritt" (E136–E138): goals, body data and the Apple Health import, with
// plain building blocks; the looks come with V9. Route: routes.progress.
export default function ProgressPage({ plans = [], workouts = [], onAddWorkout }) {
  const { t } = useTranslation();
  const today = toDateKey();
  const goals = useSyncedEntries('goal');
  const body = useSyncedEntries('body');
  const activePlans = useMemo(() => plans.map(migratePlan).filter(isPlanActive), [plans]);

  return (
    <PageLayout>
      <PageTitle>{t('progress.title')}</PageTitle>
      <PageSubtitle>{t('progress.subtitle')}</PageSubtitle>
      <GoalsCard
        goals={goals.entries}
        onSave={goals.save}
        onRemove={goals.remove}
        workouts={workouts}
        plans={activePlans}
        bodyEntries={body.entries}
        today={today}
      />
      <BodyDataCard entries={body.entries} onSave={body.save} onRemove={body.remove} today={today} />
      {onAddWorkout && (
        <HealthImportCard
          workouts={workouts}
          bodyEntries={body.entries}
          onAddWorkout={onAddWorkout}
          onSaveBody={body.saveMany}
          today={today}
        />
      )}
    </PageLayout>
  );
}
