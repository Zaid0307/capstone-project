import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import styled from 'styled-components';
import PageLayout from '../components/layout/PageLayout';
import Button from '../components/ui/Button';
import Message from '../components/ui/Message';
import PageTitle from '../components/ui/PageTitle';
import { useTranslation } from '../i18n/LanguageContext';
import { space } from '../styles/tokens';
import { BottomActions } from '../components/planEditor/v5Styles';
import ListRow from '../components/ui/ListRow';
import RenderWhenVisible from '../components/ui/RenderWhenVisible';
import { filtersToSearch, parseFilters, resetFilters, toSetRows } from '../utils/analysis';
import { toDateKey } from '../utils/workoutLog';
import { migratePlan } from '../utils/workoutPlan';
import memoizeLast from '../utils/memoizeLast';
import FilterBar from '../components/analysis/FilterBar';
import KpiTiles from '../components/analysis/NumberTiles';
import MuscleTableCard from '../components/analysis/MuscleTableCard';
import { planChoices } from '../components/analysis/PlanChips';
import { paths, useFormat } from '../components/analysis/format';
import { MIN_WEEKS, byDate, dashboardData } from '../components/analysis/dashboardData';
import {
  ExercisesCard,
  GroupSetsCard,
  RecordsCard,
  SeriesCard,
  SkippedList,
  StreakCard,
  percentReference,
} from '../components/analysis/DashboardCards';

// From this many trainings on, the first visit is computed in steps.
const LARGE_DIARY = 200;
const migratePlans = memoizeLast(plans => plans.map(migratePlan));
const sortWorkouts = memoizeLast(workouts => [...workouts].sort(byDate));
const setRowsOf = memoizeLast(toSetRows);
// Where a tap on a number tile goes: the chart of that number.
const TILE_TARGETS = {
  workouts: 'chart-workouts',
  sets: 'chart-groups',
  volume: 'chart-volume',
  streak: 'card-streak',
};

function showCard(key) {
  const target = document.getElementById(TILE_TARGETS[key]);
  if (!target?.scrollIntoView) return;
  const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  target.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
  target.focus({ preventScroll: true });
}

const dashboardOf = memoizeLast((plans, workouts, search, today, allRows) =>
  dashboardData({ plans, workouts, filters: parseFilters(search), today, allRows })
);

// Analysis home, the standard dashboard (spec 4.1): filters in the URL, key numbers
// with comparison, streak and schedule adherence, workouts, volume and plan
// adherence per week, muscle groups, new records and the most trained exercises.
// `today` can be passed for tests; it defaults to the local date.
export default function AnalysisPage({ plans = [], workouts = [], today: todayProp }) {
  const { t } = useTranslation();
  const format = useFormat();
  const [searchParams, setSearchParams] = useSearchParams();
  const today = todayProp ?? toDateKey();
  const search = searchParams.toString();
  const filters = useMemo(() => parseFilters(search), [search]);

  // Cached across visits (memoizeLast): reopening the page does not recompute.
  // With a large diary the first visit works in steps (set rows, then the
  // dashboard), one per task, so the page answers at once and the phone does
  // not freeze (E142); small diaries are computed right away.
  const allPlans = migratePlans(plans);
  const sorted = sortWorkouts(workouts);
  const isLarge = sorted.length > LARGE_DIARY;
  const rowsReady = !isLarge || setRowsOf.isCached(sorted);
  const ready = rowsReady && (!isLarge || dashboardOf.isCached(allPlans, sorted, search, today, setRowsOf(sorted)));
  const [, setStep] = useState(0);
  useEffect(() => {
    if (ready) return undefined;
    const timer = setTimeout(() => {
      if (!setRowsOf.isCached(sorted)) setRowsOf(sorted);
      else dashboardOf(allPlans, sorted, search, today, setRowsOf(sorted));
      setStep(step => step + 1);
    }, 0);
    return () => clearTimeout(timer);
  });

  if (!ready) {
    return (
      <PageLayout isWide>
        <PageTitle>{t('analysis.title')}</PageTitle>
        <p role="status">{t('account.loading')}</p>
      </PageLayout>
    );
  }
  const allRows = setRowsOf(sorted);
  const data = dashboardOf(allPlans, sorted, search, today, allRows);

  const setFilters = next => setSearchParams(new URLSearchParams(filtersToSearch(next)));
  const reset = () => setFilters(resetFilters(filters));

  if (!data.hasAnyWorkout) {
    return (
      <PageLayout>
        <PageTitle>{t('analysis.title')}</PageTitle>
        <Message>
          <p>{t('analysis.empty.noWorkouts')}</p>
          <Button as={Link} to={paths.diary}>
            {t('analysis.empty.start')}
          </Button>
        </Message>
      </PageLayout>
    );
  }

  const noMatch = data.workoutCount === 0;
  const emptyText = noMatch ? t('analysis.empty.noMatch') : null;
  const enoughWeeks = data.fullWeeks >= MIN_WEEKS;
  const rangeText = t('analysis.rangeText', { from: format.date(data.range.from), to: format.date(data.range.to) });
  const weekly = data.workoutsSeries[0]?.unit === 'week';

  const topExercise = data.exercises[0]?.exerciseKey ?? null;

  return (
    <PageLayout isWide>
      <PageTitle>{t('analysis.title')}</PageTitle>
      <FilterBar
        filters={filters}
        choices={planChoices(allPlans, workouts, t)}
        onChange={setFilters}
        onReset={reset}
        count={data.workoutCount}
        rangeText={rangeText}
      />
      <KpiTiles
        kpis={data.kpis}
        compare={data.compare}
        streak={data.streak}
        emptyText={emptyText}
        onSelect={showCard}
      />

      {noMatch && (
        <Message>
          <p>{emptyText}</p>
          <Button $variant="secondary" onClick={reset}>
            {t('analysis.filter.reset')}
          </Button>
        </Message>
      )}

      <Cards>
        <StreakCard
          streak={data.streak}
          schedule={data.schedule}
          emptyText={emptyText}
        />
        <Anchor id="chart-workouts" tabIndex={-1}>
          <RenderWhenVisible>
            <SeriesCard
              title={t(
                weekly
                  ? 'analysis.workoutsChart.titleWeek'
                  : 'analysis.workoutsChart.titleMonth'
              )}
              valueName={t('analysis.kpi.workouts')}
              series={data.workoutsSeries}
              format={value => format.number(value)}
              reference={
                weekly
                  ? {
                      value: data.streak.weeklyTarget,
                      label: t('analysis.workoutsChart.target', {
                        count: data.streak.weeklyTarget,
                      }),
                    }
                  : null
              }
              enoughWeeks={enoughWeeks}
              emptyText={emptyText}
            />
          </RenderWhenVisible>
        </Anchor>
        <Anchor id="chart-volume" tabIndex={-1}>
          <RenderWhenVisible>
            <SeriesCard
              title={t(
                weekly
                  ? 'analysis.volumeChart.titleWeek'
                  : 'analysis.volumeChart.titleMonth'
              )}
              valueName={t('analysis.volumeChart.unit')}
              series={data.volumeSeries}
              format={value => format.number(value, 0)}
              showValues={data.volumeSeries.length <= 6}
              axisFormat={value =>
                Math.max(...data.volumeSeries.map(item => item.value ?? 0)) >= 2000
                  ? `${format.number(value / 1000, 1)} t`
                  : `${format.number(value, 0)} kg`
              }
              enoughWeeks={enoughWeeks}
              emptyText={emptyText}
            />
          </RenderWhenVisible>
        </Anchor>
        <MapSlot>
          <RenderWhenVisible minHeight="320px">
            <MuscleTableCard regionSets={data.regionSets} emptyText={emptyText} />
          </RenderWhenVisible>
        </MapSlot>
        <Anchor id="chart-groups" tabIndex={-1}>
          <RenderWhenVisible>
            <GroupSetsCard
              groupSets={data.groupSets}
              plannedSets={data.plannedGroupSets}
              groupExercises={data.groupExercises}
              enoughWeeks={enoughWeeks}
              emptyText={emptyText}
            />
          </RenderWhenVisible>
        </Anchor>
        <RenderWhenVisible>
          <RecordsCard records={data.records} emptyText={emptyText} />
        </RenderWhenVisible>
        <RenderWhenVisible>
          <SeriesCard
            title={t(weekly ? 'analysis.adherenceChart.titleWeek' : 'analysis.adherenceChart.titleMonth')}
            valueName={t('analysis.kpi.adherence')}
            series={data.adherenceSeries}
            format={value => format.percent(value)}
            reference={percentReference(format)}
            max={1}
            showValues={data.adherenceSeries.length <= 8}
            enoughWeeks={enoughWeeks}
            emptyText={emptyText || (data.adherenceSeries.every(item => item.value === null) ? t('analysis.adherenceChart.noPlan') : null)}
          >
            <SkippedList skipped={data.skipped} />
          </SeriesCard>
        </RenderWhenVisible>
        <RenderWhenVisible>
          <ExercisesCard exercises={data.exercises} emptyText={emptyText} />
        </RenderWhenVisible>
      </Cards>
      <BottomActions>
        <ListRow to={paths.muscleMap} title={t('analysis.muscleOverview')} description={t('analysis.muscleOverviewText')} />
        {topExercise && (
          <ListRow
            to={paths.exercise(topExercise)}
            title={t('analysis.exerciseHistory')}
            description={t('analysis.exerciseHistoryText')}
          />
        )}
      </BottomActions>
    </PageLayout>
  );
}

// One column on phones; on wide screens two, with the muscle map on the right
// (Figma desktop analysis).
const Cards = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: ${space.md};
  min-width: 0;
  @media (min-width: 960px) {
    grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr);
    align-items: start;
    & > * {
      grid-column: 1;
    }
  }
`;

const Anchor = styled.div`
  min-width: 0;
  scroll-margin-top: ${space.lg};
  &:focus {
    outline: none;
  }
`;

const MapSlot = styled.div`
  min-width: 0;
  @media (min-width: 960px) {
    position: sticky;
    top: ${space.lg};
    grid-column: 2 !important;
    grid-row: 1 / span 8;
  }
`;
