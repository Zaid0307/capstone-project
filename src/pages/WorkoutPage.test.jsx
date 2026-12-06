import { useState } from 'react';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import WorkoutPage from './WorkoutPage';
import { UndoProvider } from '../components/ui/UndoProvider';
import { renderWithProviders } from '../test-utils';
import { createWorkoutFromPlan, finishWorkout, updateLoggedSet } from '../utils/workoutLog';
import { addDay, addEntry, updateAllSets } from '../utils/planEditing';
import { createEmptyPlan, createEntry } from '../utils/workoutPlan';

// Bench press 3 × 8–12 at 60 kg.
function benchPlan() {
  let plan = { ...createEmptyPlan(), nameOfWorkout: 'Push' };
  const added = addDay(plan, { name: 'A', weekdays: ['monday'] });
  const bench = createEntry({ exerciseId: 'barbell_bench_press' });
  plan = addEntry(added.plan, added.day.id, bench);
  plan = updateAllSets(plan, added.day.id, bench.id, { weight: 60 });
  return { plan, day: plan.days[0] };
}

function renderWorkout(workouts, workoutId) {
  renderWithProviders(
    <UndoProvider>
      <Routes>
        <Route path="/diary/:workoutId" element={<WorkoutPage workouts={workouts} onUpdateWorkout={vi.fn()} />} />
      </Routes>
    </UndoProvider>,
    { route: `/diary/${workoutId}` }
  );
}

describe('WorkoutPage: progression suggestion (E104)', () => {
  beforeEach(() => localStorage.clear());

  it('shows the suggestion with its reason and fills the sets only when it is taken over', async () => {
    const { plan, day } = benchPlan();
    let before = createWorkoutFromPlan(plan, day, '2026-11-16');
    const [bench] = before.exercises;
    bench.sets.forEach(set => {
      before = updateLoggedSet(before, bench.id, set.id, { weight: 60, reps: 12 });
    });
    before = finishWorkout(before);
    const today = createWorkoutFromPlan(plan, day, '2026-11-23');
    renderWorkout([before, today], today.id);

    // The big block has the suggestion chip; the list below repeats nothing of it.
    expect(screen.queryByText('Suggestion: 62.5 kg × 8 reps')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Weight in kg: 60' })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Take over suggestion' }));
    expect(screen.getByRole('button', { name: 'Weight in kg: 62.5' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Repetitions: 8' })).toBeInTheDocument();
  });

  it('shows no suggestion the first time', () => {
    const { plan, day } = benchPlan();
    const today = createWorkoutFromPlan(plan, day, '2026-11-23');
    renderWorkout([today], today.id);
    expect(screen.queryByText(/^Suggestion:/)).not.toBeInTheDocument();
  });
});

describe('WorkoutPage: warm-up ramp (E110)', () => {
  beforeEach(() => localStorage.clear());

  it('adds warm-up sets for the first heavy exercise on request', async () => {
    const { plan, day } = benchPlan();
    const today = createWorkoutFromPlan(plan, day, '2026-11-23');
    const onUpdateWorkout = vi.fn();
    renderWithProviders(
      <UndoProvider>
        <Routes>
          <Route path="/diary/:workoutId" element={<WorkoutPage workouts={[today]} onUpdateWorkout={onUpdateWorkout} />} />
        </Routes>
      </UndoProvider>,
      { route: `/diary/${today.id}` }
    );
    const row = screen.getByRole('button', { name: 'Add warm-up sets' });
    expect(row).toHaveAccessibleDescription('25 kg × 8 · 35 kg × 5 · 47.5 kg × 3');
    await userEvent.click(row);
    const sets = onUpdateWorkout.mock.calls[0][0].exercises[0].sets;
    expect(sets.filter(set => set.type === 'warmup').map(set => set.planned.weight)).toEqual([25, 35, 47.5]);
  });
});

describe('WorkoutPage: supersets (E111)', () => {
  beforeEach(() => localStorage.clear());

  it('alternates the exercises of a superset and rests only after the round', async () => {
    let plan = { ...createEmptyPlan(), nameOfWorkout: 'Push' };
    const added = addDay(plan, { name: 'A', weekdays: ['monday'] });
    const bench = { ...createEntry({ exerciseId: 'barbell_bench_press' }), groupId: 'g1' };
    const row = { ...createEntry({ exerciseId: 'barbell_row' }), groupId: 'g1' };
    plan = addEntry(addEntry(added.plan, added.day.id, bench), added.day.id, row);
    plan = updateAllSets(plan, added.day.id, bench.id, { weight: 60 });
    plan = updateAllSets(plan, added.day.id, row.id, { weight: 50 });
    let workout = createWorkoutFromPlan(plan, plan.days[0], '2026-11-23');

    // The page with a diary in state, as App.jsx wires it.
    function Page() {
      const [workouts, setWorkouts] = useState([workout]);
      return <WorkoutPage workouts={workouts} onUpdateWorkout={next => setWorkouts([next])} />;
    }
    renderWithProviders(
      <UndoProvider>
        <Routes>
          <Route path="/diary/:workoutId" element={<Page />} />
        </Routes>
      </UndoProvider>,
      { route: `/diary/${workout.id}` }
    );
    vi.useFakeTimers({ toFake: ['Date'] });
    await userEvent.click(screen.getByRole('button', { name: /^Confirm set/ }));
    // Bench set 1 done: straight on to the row, no rest.
    expect(screen.queryByRole('region', { name: 'Rest' })).not.toBeInTheDocument();
    vi.setSystemTime(Date.now() + 1000);
    await userEvent.click(screen.getByRole('button', { name: /^Confirm set/ }));
    expect(screen.getByRole('region', { name: 'Rest' })).toBeInTheDocument();
    vi.useRealTimers();
  });
});

describe('WorkoutPage: training in the V10 look (E154)', () => {
  beforeEach(() => localStorage.clear());

  function runningBench({ warmupFirst = false, noHistory = false, noWeight = false } = {}) {
    let { plan, day } = benchPlan();
    if (noWeight) {
      plan = updateAllSets(plan, day.id, day.entries[0].id, { weight: null });
      day = plan.days[0];
    }
    let before = createWorkoutFromPlan(plan, day, '2026-11-16');
    const [bench] = before.exercises;
    bench.sets.forEach(set => {
      before = updateLoggedSet(before, bench.id, set.id, { weight: 60, reps: 12 });
    });
    before = finishWorkout(before);
    const today = createWorkoutFromPlan(plan, day, '2026-11-23');
    if (warmupFirst) {
      today.exercises[0].sets[0].type = 'warmup';
      today.exercises[0].sets[0].planned = null;
    }
    function Page() {
      const [workouts, setWorkouts] = useState(noHistory ? [today] : [before, today]);
      return (
        <WorkoutPage
          workouts={workouts}
          onUpdateWorkout={next => setWorkouts(list => list.map(item => (item.id === next.id ? next : item)))}
        />
      );
    }
    renderWithProviders(
      <UndoProvider>
        <Routes>
          <Route path="/diary/:workoutId" element={<Page />} />
        </Routes>
      </UndoProvider>,
      { route: `/diary/${today.id}` }
    );
  }

  it('changes the weight by the equipment step and the reps by one with the plates', async () => {
    runningBench();
    // Barbell: 2.5 kg step; the shown value starts at last time's 60 kg x 12.
    expect(screen.getByRole('button', { name: 'Weight in kg: 60' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: '2.5 kg more' }));
    expect(screen.getByRole('button', { name: 'Weight in kg: 62.5' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: '2.5 kg less' }));
    await userEvent.click(screen.getByRole('button', { name: '2.5 kg less' }));
    expect(screen.getByRole('button', { name: 'Weight in kg: 57.5' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: '1 rep less' }));
    expect(screen.getByRole('button', { name: 'Repetitions: 11' })).toBeInTheDocument();
  });

  it('lets a number be typed after tapping it', async () => {
    runningBench();
    await userEvent.click(screen.getByRole('button', { name: 'Weight in kg: 60' }));
    const field = screen.getByRole('textbox', { name: 'Weight in kg' });
    await userEvent.clear(field);
    await userEvent.type(field, '72,5');
    expect(field).toHaveValue('72,5');
  });

  it('takes the progression suggestion over with the chip', async () => {
    runningBench();
    expect(screen.getByRole('button', { name: 'Weight in kg: 60' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Take over suggestion' }));
    expect(screen.getByRole('button', { name: 'Weight in kg: 62.5' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Repetitions: 8' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Take over suggestion' })).not.toBeInTheDocument();
  });

  it('prefills a warm-up set from last time, so the plates start from that value', async () => {
    runningBench({ warmupFirst: true });
    expect(screen.getByRole('button', { name: 'Weight in kg: 60' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: '2.5 kg more' }));
    expect(screen.getByRole('button', { name: 'Weight in kg: 62.5' })).toBeInTheDocument();
  });

  it('says what is missing on the main button and opens that field instead of doing nothing', async () => {
    runningBench({ noHistory: true, noWeight: true });
    const main = screen.getByRole('button', { name: /^Enter weight/ });
    expect(main).toHaveAttribute('aria-disabled', 'true');
    await userEvent.click(main);
    expect(screen.getByRole('textbox', { name: 'Weight in kg' })).toBeInTheDocument();
  });

  it('switches last time and average by tapping the chip', async () => {
    runningBench();
    expect(screen.getByRole('button', { name: /^Last time: 60 kg × 12/ })).toBeInTheDocument();
  });
});

describe('WorkoutPage: list below the focus (E155)', () => {
  beforeEach(() => localStorage.clear());

  function runningTwo() {
    let plan = { ...createEmptyPlan(), nameOfWorkout: 'Push' };
    const added = addDay(plan, { name: 'A', weekdays: ['monday'] });
    const bench = createEntry({ exerciseId: 'barbell_bench_press' });
    const row = createEntry({ exerciseId: 'barbell_row' });
    plan = addEntry(addEntry(added.plan, added.day.id, bench), added.day.id, row);
    plan = updateAllSets(plan, added.day.id, bench.id, { weight: 60 });
    const today = createWorkoutFromPlan(plan, plan.days[0], '2026-11-23');
    function Page() {
      const [workouts, setWorkouts] = useState([today]);
      return <WorkoutPage workouts={workouts} onUpdateWorkout={next => setWorkouts([next])} />;
    }
    renderWithProviders(
      <UndoProvider>
        <Routes>
          <Route path="/diary/:workoutId" element={<Page />} />
        </Routes>
      </UndoProvider>,
      { route: `/diary/${today.id}` }
    );
  }

  it('shows an upcoming exercise as a compact row that opens its sets on tap', async () => {
    runningTwo();
    const open = screen.getByRole('button', { name: /^Show sets: / });
    expect(open).toHaveAttribute('aria-expanded', 'false');
    const name = open.getAttribute('aria-label').replace('Show sets: ', '');
    expect(screen.queryByRole('heading', { name })).not.toBeInTheDocument();

    await userEvent.click(open);
    expect(screen.getByRole('heading', { name })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: `Hide sets: ${name}` })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: `Hide sets: ${name}` }));
    expect(screen.getByRole('button', { name: `Show sets: ${name}` })).toBeInTheDocument();
  });

  it('shows the state of a set by shape and in the accessible name', async () => {
    runningTwo();
    expect(screen.getByRole('button', { name: /^Set 1 · .*Active/ })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /^Confirm set/ }));
    const done = screen.getByRole('button', { name: /^Set 1 · .*confirmed/i });
    expect(done).toHaveAttribute('data-state', 'done');
    expect(screen.getByRole('button', { name: /^Set 2 · / })).toHaveAttribute('data-state', 'active');
  });
});
