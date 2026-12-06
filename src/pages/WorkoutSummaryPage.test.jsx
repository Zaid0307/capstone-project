import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import WorkoutSummaryPage from './WorkoutSummaryPage';
import { UndoProvider } from '../components/ui/UndoProvider';
import { renderWithProviders } from '../test-utils';

const planned = (weight = 60) => ({ dose: { unit: 'repetitions', min: 8, max: 12 }, weight, rirTarget: null });
const set = (id, values, target = planned()) => ({
  id,
  type: 'working',
  planned: target,
  weight: null,
  reps: null,
  seconds: null,
  completedAt: null,
  ...values,
});

function workout(id, date, exercises, values = {}) {
  return {
    id,
    schemaVersion: 2,
    date,
    status: 'done',
    plan: { planId: 'p1', planName: 'Push', dayId: 'd1', dayName: 'Upper', weekday: 'monday' },
    note: '',
    exercises,
    startedAt: `${date}T17:00:00.000Z`,
    finishedAt: `${date}T18:05:00.000Z`,
    createdAt: `${date}T17:00:00.000Z`,
    updatedAt: `${date}T18:05:00.000Z`,
    ...values,
  };
}

const exercise = (id, name, sets, values = {}) => ({
  id,
  exerciseId: null,
  exercise: name,
  muscle: 'chest',
  plannedEntryId: `entry-${id}`,
  plannedWorkingSets: sets.length,
  skipped: false,
  restSeconds: null,
  perSide: false,
  sets,
  ...values,
});

const earlier = workout('w0', '2026-11-09', [exercise('a0', 'Bench', [set('s0', { weight: 60, reps: 10 })])]);
const current = workout(
  'w1',
  '2026-11-16',
  [
    exercise('a1', 'Bench', [set('s1', { weight: 65, reps: 8 }), set('s2', {})]),
    exercise('b1', 'Rows', [set('s3', {})], { skipped: true }),
  ],
  { note: 'Felt strong' }
);

function renderSummary(workouts, { onDeleteWorkout = vi.fn(), onAddWorkout = vi.fn(), onUpdateWorkout, plans } = {}) {
  renderWithProviders(
    <UndoProvider>
      <Routes>
        <Route
          path="/diary/:workoutId/summary"
          element={
            <WorkoutSummaryPage
              plans={plans}
              workouts={workouts}
              onAddWorkout={onAddWorkout}
              onUpdateWorkout={onUpdateWorkout}
              onDeleteWorkout={onDeleteWorkout}
            />
          }
        />
        <Route path="/diary/:workoutId" element={<h1>Training page</h1>} />
        <Route path="/today" element={<h1>Today page</h1>} />
      </Routes>
    </UndoProvider>,
    { route: `/diary/${workouts[workouts.length - 1].id}/summary` }
  );
}

describe('WorkoutSummaryPage', () => {
  it('shows duration, sets, volume, adherence, records and deviations', () => {
    renderSummary([earlier, current]);

    expect(screen.getByRole('heading', { level: 1, name: 'Well done' })).toBeInTheDocument();
    expect(screen.getByText('Strong training.')).toBeInTheDocument();
    // Metrics: duration and confirmed sets.
    expect(screen.getByText('1 h 05 min')).toBeInTheDocument();
    expect(screen.getByText('Confirmed sets').previousSibling).toHaveTextContent('1');
    expect(screen.getByText('Volume (kg)').previousSibling).toHaveTextContent('520');
    expect(screen.getByText('Records').previousSibling).toHaveTextContent('2');
    // The key figures are not repeated as text; the plan statement comes from the adherence.
    expect(screen.queryByText('Key figures')).not.toBeInTheDocument();
    expect(screen.getByText('Plan followed 33 %')).toBeInTheDocument();
    expect(screen.getByText('Bench: Weight 65 kg (before 60 kg)')).toBeInTheDocument();
    expect(screen.getByText('Bench: Estimated 1RM 82.5 kg (before 80 kg)')).toBeInTheDocument();
    expect(screen.getByText('2 new personal bests!')).toHaveAttribute('role', 'status');
    expect(screen.getByText('Bench: 1 set fewer')).toBeInTheDocument();
    expect(screen.getByText('Rows: skipped')).toBeInTheDocument();
    expect(screen.getByText('Felt strong')).toBeInTheDocument();
  });

  it('does not say "as planned" when the adherence is low without a missing set (E169)', () => {
    const light = workout('w2', '2026-11-23', [exercise('a2', 'Bench', [set('s4', { weight: 30, reps: 10 })])]);
    renderSummary([earlier, light]);
    expect(screen.getByText('Plan followed 0 %')).toBeInTheDocument();
    expect(screen.getByText('Some sets differ from the plan (weight or reps).')).toBeInTheDocument();
    expect(screen.queryByText('Everything as planned.')).not.toBeInTheDocument();
  });

  it('says "as planned" when the plan was followed', () => {
    const exact = workout('w2', '2026-11-23', [exercise('a2', 'Bench', [set('s4', { weight: 60, reps: 10 })])]);
    renderSummary([earlier, exact]);
    expect(screen.getByText('Plan followed 100 %')).toBeInTheDocument();
    expect(screen.getByText('Everything as planned.')).toBeInTheDocument();
  });

  it('notices more reps at a weight lifted before (E107)', () => {
    const next = workout('w2', '2026-11-23', [exercise('a2', 'Bench', [set('s4', { weight: 60, reps: 11 })])]);
    renderSummary([earlier, next]);
    expect(screen.getByText('Bench: Reps at the same weight 11 reps at 60 kg (before 10 reps at 60 kg)')).toBeInTheDocument();
    expect(screen.getByText('Bench: Estimated 1RM 82 kg (before 80 kg)')).toBeInTheDocument();
    expect(screen.getByText('2 new personal bests!')).toHaveAttribute('role', 'status');
  });

  it('shows no notice without a new personal best', () => {
    const same = workout('w2', '2026-11-23', [exercise('a2', 'Bench', [set('s4', { weight: 60, reps: 10 })])]);
    renderSummary([earlier, same]);
    expect(screen.getByText('No new personal record this time.')).toBeInTheDocument();
    expect(screen.queryByText(/new personal best/)).not.toBeInTheDocument();
  });

  it('asks "How was it?" from 1 to 5 and saves the choice with the training', async () => {
    const onUpdateWorkout = vi.fn();
    renderSummary([earlier, { ...current, feeling: 2 }], { onUpdateWorkout });
    const group = screen.getByRole('radiogroup', { name: 'How was it?' });
    expect(group).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: '2 Meh' })).toHaveAttribute('aria-checked', 'true');
    await userEvent.click(screen.getByRole('radio', { name: '4 Good' }));
    expect(onUpdateWorkout).toHaveBeenLastCalledWith(expect.objectContaining({ id: 'w1', feeling: 4 }));
  });

  it('shows the weekly goal of the active plans', () => {
    const plan = {
      id: 'p1',
      schemaVersion: 4,
      nameOfWorkout: 'Push',
      description: '',
      schedule: { type: 'weekdays' },
      days: ['monday', 'thursday'].map(weekday => ({ id: weekday, name: '', weekday, weekdays: [weekday], entries: [] })),
    };
    renderSummary([earlier, current], { plans: [plan] });
    // Only the training of this week (16.11.) counts; the one of 9.11. was the week before.
    expect(screen.getByRole('heading', { name: 'Still to go 1 workout' })).toBeInTheDocument();
  });

  it('saves a free training as a plan and opens it in the editor (E105)', async () => {
    const onAddPlan = vi.fn();
    const free = workout('w9', '2026-11-16', [exercise('a9', 'Bench', [set('s9', { weight: 50, reps: 10 })], { plannedEntryId: null })], {
      plan: null,
    });
    renderWithProviders(
      <UndoProvider>
        <Routes>
          <Route
            path="/diary/:workoutId/summary"
            element={<WorkoutSummaryPage workouts={[free]} onAddWorkout={vi.fn()} onAddPlan={onAddPlan} onDeleteWorkout={vi.fn()} />}
          />
          <Route path="/plans/:planId/edit" element={<h1>Plan editor</h1>} />
        </Routes>
      </UndoProvider>,
      { route: '/diary/w9/summary' }
    );
    await userEvent.click(screen.getByRole('button', { name: /^Save as plan/ }));
    expect(onAddPlan).toHaveBeenCalledTimes(1);
    const plan = onAddPlan.mock.calls[0][0];
    expect(plan.nameOfWorkout).toMatch(/^Free training /);
    expect(plan.days[0].entries[0]).toMatchObject({ exercise: 'Bench' });
    expect(plan.days[0].entries[0].sets[0]).toMatchObject({ dose: { unit: 'repetitions', min: 10, max: 10 }, weight: 50 });
    expect(screen.getByRole('heading', { name: 'Plan editor' })).toBeInTheDocument();
  });

  it('offers no "Save as plan" for a training of a plan', () => {
    renderSummary([earlier, current]);
    expect(screen.queryByRole('button', { name: /^Save as plan/ })).not.toBeInTheDocument();
  });

  it('goes back into the training with Edit', async () => {
    renderSummary([earlier, current]);
    await userEvent.click(screen.getByRole('button', { name: /^Edit/ }));
    expect(screen.getByRole('heading', { name: 'Training page' })).toBeInTheDocument();
  });

  it('says that an empty training does not count and offers to discard it', async () => {
    const onDeleteWorkout = vi.fn();
    const empty = workout('w2', '2026-11-16', [exercise('a2', 'Bench', [set('s5', {})])]);
    renderSummary([empty], { onDeleteWorkout });

    expect(screen.getByText(/does not count as a training/)).toBeInTheDocument();
    expect(screen.queryByText('New personal records')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Discard training' }));
    expect(onDeleteWorkout).toHaveBeenCalledWith('w2');
    expect(screen.getByRole('heading', { name: 'Today page' })).toBeInTheDocument();
  });

  it('shows "not recorded" for entries without a start time', async () => {
    renderSummary([workout('w3', '2026-11-16', [exercise('a3', 'Bench', [set('s6', { weight: 50, reps: 10 })])], { startedAt: null })]);
    expect(screen.getByText('not recorded')).toBeInTheDocument();
    expect(screen.getByText('No new personal record this time.')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Done' }));
    expect(screen.getByRole('heading', { name: 'Today page' })).toBeInTheDocument();
  });
});
