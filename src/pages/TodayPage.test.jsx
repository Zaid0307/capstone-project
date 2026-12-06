import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import TodayPage from './TodayPage';
import { UndoProvider } from '../components/ui/UndoProvider';
import { renderWithProviders } from '../test-utils';
import { useIsGuest } from '../auth/useAccess';

vi.mock('../auth/useAccess', () => ({ useIsGuest: vi.fn(() => false) }));

// Friday of week 46; the plan trains on Monday and Wednesday.
const NOW = new Date('2026-11-13T10:00:00');
const plan = {
  id: 'p1',
  schemaVersion: 4,
  nameOfWorkout: 'Push',
  description: '',
  schedule: { type: 'weekdays', startDate: '2026-11-01' },
  days: [
    {
      id: 'mon',
      name: 'Upper',
      weekday: 'monday',
      weekdays: ['monday'],
      entries: [
        {
          id: 'en1',
          exerciseId: 'barbell_squat',
          exercise: 'Barbell squat',
          muscle: 'quads',
          sets: [1, 2, 3, 4].map(n => ({ id: `s${n}`, type: 'working', dose: { unit: 'repetitions', min: 5, max: 10 }, weight: null })),
        },
      ],
    },
    { id: 'wed', name: 'Lower', weekday: 'wednesday', weekdays: ['wednesday'], entries: [] },
  ],
};
const monday = {
  id: 'w1',
  schemaVersion: 2,
  date: '2026-11-09',
  status: 'done',
  plan: { planId: 'p1', planName: 'Push', dayId: 'mon', dayName: 'Upper', weekday: 'monday', weekdays: ['monday'] },
  note: '',
  exercises: [
    {
      id: 'e1',
      exerciseId: null,
      exercise: 'Bench',
      muscle: 'chest',
      plannedEntryId: null,
      plannedWorkingSets: 0,
      skipped: false,
      restSeconds: null,
      perSide: false,
      sets: [{ id: 's1', type: 'working', planned: null, weight: 50, reps: 8, seconds: null, completedAt: '2026-11-09T10:00:00.000Z' }],
    },
  ],
  startedAt: '2026-11-09T09:30:00.000Z',
  finishedAt: '2026-11-09T10:15:00.000Z',
  createdAt: '2026-11-09T09:30:00.000Z',
  updatedAt: '2026-11-09T10:15:00.000Z',
};

function renderToday(workouts, onAddWorkout = vi.fn()) {
  renderWithProviders(
    <UndoProvider>
      <Routes>
        <Route path="/today" element={<TodayPage plans={[plan]} workouts={workouts} onAddWorkout={onAddWorkout} />} />
        <Route path="/diary/:workoutId" element={<h1>Training page</h1>} />
      </Routes>
    </UndoProvider>,
    { route: '/today' }
  );
  return onAddWorkout;
}

describe('TodayPage: missed trainings (E108)', () => {
  beforeEach(() => vi.useFakeTimers({ toFake: ['Date'], now: NOW }));
  afterEach(() => vi.useRealTimers());

  it('catches up a missed training today as a moved training', async () => {
    const onAddWorkout = renderToday([monday]);
    const card = screen.getByRole('region', { name: 'Still open this week' });
    expect(within(card).getByText('Lower')).toBeInTheDocument();
    expect(within(card).getByText(/Planned for Wednesday/)).toBeInTheDocument();

    await userEvent.click(within(card).getByRole('button', { name: 'Catch up today' }));
    const workout = onAddWorkout.mock.calls[0][0];
    expect(workout).toMatchObject({ date: '2026-11-13', status: 'done', plan: { planId: 'p1', dayId: 'wed', weekdays: ['wednesday'] } });
    expect(screen.getByRole('heading', { name: 'Training page' })).toBeInTheDocument();
  });

  it('marks a missed training as skipped on its planned day', async () => {
    const onAddWorkout = renderToday([monday]);
    const card = screen.getByRole('region', { name: 'Still open this week' });
    await userEvent.click(within(card).getByRole('button', { name: 'Skip' }));
    const dialog = screen.getByRole('dialog');
    await userEvent.click(within(dialog).getAllByRole('button')[0]);
    await userEvent.click(within(dialog).getByRole('button', { name: /skip|record|save/i }));
    expect(onAddWorkout).toHaveBeenCalledWith(expect.objectContaining({ date: '2026-11-11', status: 'skipped', plan: expect.objectContaining({ dayId: 'wed' }) }));
  });

  it('shows at most three open trainings and expands the rest behind "+n"', async () => {
    const manyDays = ['mon', 'tue', 'wed', 'thu', 'fri'].map((id, index) => ({
      id,
      name: `Day ${id}`,
      weekday: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'][index],
      weekdays: [['monday', 'tuesday', 'wednesday', 'thursday', 'friday'][index]],
      entries: [],
    }));
    vi.setSystemTime(new Date('2026-11-14T10:00:00'));
    renderWithProviders(
      <UndoProvider>
        <TodayPage plans={[{ ...plan, days: manyDays }]} workouts={[]} onAddWorkout={vi.fn()} />
      </UndoProvider>,
      { route: '/today' }
    );
    const card = screen.getByRole('region', { name: 'Still open this week' });
    expect(within(card).getAllByRole('button', { name: 'Catch up today' })).toHaveLength(3);
    const more = within(card).getByRole('button', { name: '+2 more' });
    expect(more).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(more);
    expect(within(card).getAllByRole('button', { name: 'Catch up today' })).toHaveLength(5);
    expect(within(card).getAllByRole('link', { name: 'Other day' })).toHaveLength(5);
  });

  it('shows nothing when every planned training is done or skipped', () => {
    const skipped = { ...monday, id: 'w2', date: '2026-11-11', status: 'skipped', exercises: [], plan: { ...monday.plan, dayId: 'wed' } };
    renderToday([monday, skipped]);
    expect(screen.queryByRole('region', { name: 'Still open this week' })).not.toBeInTheDocument();
  });
});

describe('TodayPage: goals (E113)', () => {
  const goal = (id, weight, extra = {}) => ({ id, type: 'bodyweight', weight, startWeight: 90, startDate: '2026-11-01', updatedAt: '2026-11-01T00:00:00Z', ...extra });
  const seed = goals => localStorage.setItem('entries.goal', JSON.stringify(goals));

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'], now: NOW });
    localStorage.clear();
    useIsGuest.mockReturnValue(false);
  });
  afterEach(() => vi.useRealTimers());

  it('hints at setting a goal without goals', () => {
    renderToday([monday]);
    expect(screen.getByRole('link', { name: 'Set yourself a goal' })).toHaveAttribute('href', '/progress');
  });

  it('shows one goal with progress and status, linking to the progress page', () => {
    seed([goal('g1', 80)]);
    renderToday([monday]);
    const card = screen.getByRole('region', { name: 'Your goals' });
    expect(within(card).getByRole('link', { name: /80/ })).toHaveAttribute('href', '/progress');
    expect(within(card).getByText(/0 % · No data yet/)).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Set yourself a goal' })).not.toBeInTheDocument();
  });

  it('shows at most two of three goals and hides reached ones', () => {
    seed([goal('g0', 70, { reachedAt: '2026-11-10' }), goal('g1', 80), goal('g2', 81), goal('g3', 82)]);
    renderToday([monday]);
    const card = screen.getByRole('region', { name: 'Your goals' });
    expect(within(card).getAllByRole('link')).toHaveLength(2);
    expect(within(card).queryByRole('link', { name: /70/ })).not.toBeInTheDocument();
  });

  it('shows nothing to guests', () => {
    seed([goal('g1', 80)]);
    useIsGuest.mockReturnValue(true);
    renderToday([monday]);
    expect(screen.queryByRole('region', { name: 'Your goals' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Set yourself a goal' })).not.toBeInTheDocument();
  });
});

describe('TodayPage: hero (E150)', () => {
  // Monday: the plan day "Upper" is due.
  beforeEach(() => vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-11-09T08:00:00') }));
  afterEach(() => vi.useRealTimers());

  it('shows the due training with a start button that opens the new training', async () => {
    const onAddWorkout = renderToday([]);
    const hero = screen.getByRole('region', { name: 'Your next training' });
    expect(within(hero).getByRole('heading', { name: 'Upper' })).toBeInTheDocument();
    expect(within(hero).getByText('DUE TODAY')).toBeInTheDocument();
    await userEvent.click(within(hero).getByRole('button', { name: /Start training/ }));
    expect(onAddWorkout).toHaveBeenCalledWith(expect.objectContaining({ date: '2026-11-09', plan: expect.objectContaining({ planId: 'p1', dayId: 'mon' }) }));
    expect(screen.getByRole('heading', { name: 'Training page' })).toBeInTheDocument();
  });

  it('shows the week card with the open trainings, the stairs and the weekday strip', () => {
    renderToday([]);
    const card = screen.getByRole('region', { name: 'Your week' });
    expect(within(card).getByText('2 workouts')).toBeInTheDocument();
    expect(within(card).getByRole('img', { name: '0 of 2 workouts' })).toBeInTheDocument();
    expect(within(card).getAllByRole('button')).toHaveLength(7);
  });

  it('shows the facts as numbers and a calendar button for another day', async () => {
    renderToday([]);
    const hero = screen.getByRole('region', { name: 'Your next training' });
    expect(within(hero).getByRole('img', { name: '1 exercises' })).toHaveTextContent('1');
    expect(within(hero).getByRole('img', { name: '4 sets' })).toHaveTextContent('4');
    expect(within(hero).queryByText('Other day')).not.toBeInTheDocument();
    expect(within(hero).getByRole('button', { name: 'Other day' })).toBeInTheDocument();
  });

  it('lists the exercises of today as chips linking to the detail', () => {
    renderToday([]);
    const section = screen.getByRole('region', { name: 'Today in your plan' });
    const chip = within(section).getByRole('link');
    expect(chip).toHaveAttribute('href', '/exercises/detail/barbell_squat');
    expect(chip).toHaveTextContent('4×5–10');
  });

  it('hides the chips on a day without a plan', () => {
    vi.setSystemTime(new Date('2026-11-10T08:00:00'));
    renderToday([]);
    expect(screen.queryByRole('region', { name: 'Today in your plan' })).not.toBeInTheDocument();
  });
});

describe('TodayPage: rest day (E163)', () => {
  // Tuesday: no training planned, the next one is Wednesday.
  beforeEach(() => vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-11-10T08:00:00') }));
  afterEach(() => vi.useRealTimers());

  it('shows the plan as a compact row with a rest day chip and a play button', () => {
    renderToday([monday]);
    const list = screen.getByRole('list', { name: 'Active plans' });
    expect(within(list).getByText(/Rest day · next/)).toBeInTheDocument();
    expect(within(list).getByRole('button', { name: /Train anyway/ })).toBeInTheDocument();
  });
});
