import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import DiaryPage from './DiaryPage';
import { UndoProvider } from '../components/ui/UndoProvider';
import { renderWithProviders } from '../test-utils';

// A finished free training on a day of 2026 (day of the year 1–45).
function training(index) {
  const date = new Date(Date.UTC(2026, 0, index)).toISOString().slice(0, 10);
  return {
    id: `w${index}`,
    schemaVersion: 2,
    date,
    status: 'done',
    plan: null,
    note: '',
    exercises: [
      {
        id: `e${index}`,
        exerciseId: null,
        exercise: 'Push-up',
        muscle: 'chest',
        plannedEntryId: null,
        plannedWorkingSets: 0,
        skipped: false,
        restSeconds: null,
        perSide: false,
        sets: [{ id: `s${index}`, type: 'working', planned: null, weight: null, reps: 12, seconds: null, completedAt: `${date}T10:00:00.000Z` }],
      },
    ],
    startedAt: `${date}T09:30:00.000Z`,
    finishedAt: `${date}T10:15:00.000Z`,
    createdAt: `${date}T09:30:00.000Z`,
    updatedAt: `${date}T10:15:00.000Z`,
  };
}

describe('DiaryPage', () => {
  it('shows the latest 20 entries first and more on request', async () => {
    const workouts = Array.from({ length: 45 }, (_, index) => training(index + 1));
    renderWithProviders(
      <UndoProvider>
        <DiaryPage plans={[]} workouts={workouts} onAddWorkout={vi.fn()} onDeleteWorkout={vi.fn()} />
      </UndoProvider>
    );
    expect(screen.getByRole('heading', { level: 1, name: 'Diary' })).toBeInTheDocument();
    expect(screen.getByText('Your latest sessions')).toBeInTheDocument();
    const entries = () => within(screen.getByRole('region', { name: 'Entries' })).getAllByRole('link', { name: 'Free training' });
    expect(entries()).toHaveLength(20);
    // Newest first; the row says how long it took.
    expect(screen.getAllByText(/^.* · Trained · .* · 45 min$/)).toHaveLength(20);

    await userEvent.click(screen.getByRole('button', { name: 'Show 20 more' }));
    expect(entries()).toHaveLength(40);
    await userEvent.click(screen.getByRole('button', { name: 'Show 5 more' }));
    expect(entries()).toHaveLength(45);
    expect(screen.queryByRole('button', { name: /^Show \d+ more$/ })).not.toBeInTheDocument();
  });

  it('shows an imported Apple Health training with type, minutes and source, without sets (E112)', () => {
    const run = {
      ...training(5),
      id: 'health-1',
      kind: 'activity',
      exercises: [],
      activity: { type: 'cycling', minutes: 50, source: 'appleHealth', sourceName: 'Apple Watch' },
    };
    renderWithProviders(
      <UndoProvider>
        <DiaryPage plans={[]} workouts={[run]} onAddWorkout={vi.fn()} onDeleteWorkout={vi.fn()} />
      </UndoProvider>
    );
    const link = within(screen.getByRole('region', { name: 'Entries' })).getByRole('link', { name: 'Cycling' });
    expect(link).toHaveAttribute('href', '/calendar?day=2026-01-05');
    expect(link.closest('li')).toHaveTextContent('50 min · From Apple Health');
    expect(link.closest('li')).not.toHaveTextContent(/sets|kg/i);
  });

  it('does not show "0 min" when the length of a training is unknown (E163)', () => {
    const unknown = { ...training(7), startedAt: '2026-01-07T09:30:00.000Z', finishedAt: '2026-01-07T09:30:00.000Z' };
    renderWithProviders(
      <UndoProvider>
        <DiaryPage plans={[]} workouts={[unknown]} onAddWorkout={vi.fn()} onDeleteWorkout={vi.fn()} />
      </UndoProvider>
    );
    expect(screen.queryByText(/0 min/)).not.toBeInTheDocument();
  });

  it('marks entries with a new personal best (E107)', () => {
    const withReps = (index, reps) => {
      const item = training(index);
      return { ...item, exercises: [{ ...item.exercises[0], sets: [{ ...item.exercises[0].sets[0], reps }] }] };
    };
    renderWithProviders(
      <UndoProvider>
        <DiaryPage plans={[]} workouts={[withReps(1, 12), withReps(2, 15), withReps(3, 14)]} onAddWorkout={vi.fn()} onDeleteWorkout={vi.fn()} />
      </UndoProvider>
    );
    // Only the second training beat the earlier reps; the first only sets the start.
    expect(screen.getAllByText(/1 personal best$/)).toHaveLength(1);
    expect(screen.getByText(/ · Trained · .* · 45 min · 1 personal best$/)).toBeInTheDocument();
  });

  it('exposes the status of an entry as text, while the row shows icons (E162)', () => {
    const skipped = { ...training(3), id: 'miss', status: 'skipped', note: 'Sick', exercises: [], startedAt: null, finishedAt: null };
    renderWithProviders(
      <UndoProvider>
        <DiaryPage plans={[]} workouts={[training(2), skipped]} onAddWorkout={vi.fn()} onDeleteWorkout={vi.fn()} />
      </UndoProvider>
    );
    const done = screen.getAllByRole('link', { name: 'Free training' })[1];
    expect(done).toHaveAccessibleDescription(/Trained · 1 of 0 sets · 45 min/);
    const missed = screen.getAllByRole('link', { name: 'Free training' })[0];
    expect(missed).toHaveAccessibleDescription(/Missed · Sick/);
    // The date block shows the day number big.
    expect(within(done).getByText('2')).toBeInTheDocument();
  });
});
