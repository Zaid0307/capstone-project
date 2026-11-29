import { useMemo } from 'react';
import PageLayout from '../components/layout/PageLayout';
import ListRow from '../components/ui/ListRow';
import PageTitle, { PageSubtitle } from '../components/ui/PageTitle';
import MuscleMapCard from '../components/analysis/MuscleMapCard';
import { byDate, dashboardData } from '../components/analysis/dashboardData';
import { paths } from '../components/analysis/format';
import { useTranslation } from '../i18n/LanguageContext';
import { defaultFilters, toSetRows } from '../utils/analysis';
import { toDateKey } from '../utils/workoutLog';
import { migratePlan } from '../utils/workoutPlan';

// The muscle map on its own page (Figma "Muskelkarte", route /analysis/muscles):
// the large figure with the week's values, front/back switch and the way back
// to the analysis. Uses the standard period of the analysis.
// Props: plans, workouts, today? ('YYYY-MM-DD', for tests).
export default function MuscleMapPage({ plans = [], workouts = [], today: todayProp }) {
  const { t } = useTranslation();
  const today = todayProp ?? toDateKey();
  const data = useMemo(() => {
    const sorted = [...workouts].sort(byDate);
    return dashboardData({
      plans: plans.map(migratePlan),
      workouts: sorted,
      filters: defaultFilters(),
      today,
      allRows: toSetRows(sorted),
    });
  }, [plans, workouts, today]);
  const emptyText = data.workoutCount === 0 ? t('analysis.empty.noWorkouts') : null;

  return (
    <PageLayout>
      <PageTitle>{t('analysis.muscleMap.pageTitle')}</PageTitle>
      <PageSubtitle>{t('analysis.muscleMap.pageSubtitle')}</PageSubtitle>
      <MuscleMapCard
        groupSets={data.groupSets}
        regionSets={data.regionSets}
        customSets={data.customSets}
        exercises={data.exercises}
        emptyText={emptyText}
      >
        <ListRow to={paths.analysis} title={t('analysis.muscleMap.toAnalysis')} description={t('analysis.muscleMap.toAnalysisText')} />
      </MuscleMapCard>
    </PageLayout>
  );
}

