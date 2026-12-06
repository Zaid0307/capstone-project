import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ProgressPage from './ProgressPage';
import { renderWithProviders } from '../test-utils';
import { mergeEntries } from '../components/progress/useSyncedEntries';
import { toDateKey } from '../utils/workoutLog';
import { addDays } from '../utils/analysis/dates';
import SAMPLE from '../utils/health/testdata/export-sample.xml?raw';

const today = toDateKey();
const stored = kind => JSON.parse(localStorage.getItem(`entries.${kind}`) ?? '[]');

describe('ProgressPage (E136–E138)', () => {
  beforeEach(() => localStorage.clear());

  it('saves body values and shows the latest with its average', async () => {
    renderWithProviders(<ProgressPage />);
    await userEvent.click(screen.getByRole('button', { name: 'New entry' }));
    const form = screen
      .getByRole('button', { name: 'Save values' })
      .closest('form');
    await userEvent.type(within(form).getByLabelText('Weight (kg)'), '82,4');
    await userEvent.click(screen.getByRole('button', { name: 'Save values' }));
    expect(stored('body')).toMatchObject([{ id: `body-${today}`, values: { weight: 82.4 } }]);
    expect(screen.getByText(/82\.4 kg · 7-day average 82\.4 kg/)).toBeInTheDocument();
  }, 30000);

  it('adds a goal and shows its progress from the latest weight', async () => {
    localStorage.setItem('entries.body', JSON.stringify([
      { id: 'body-a', date: addDays(today, -10), values: { weight: 84 } },
      { id: 'body-b', date: addDays(today, -1), values: { weight: 82 } },
    ]));
    renderWithProviders(<ProgressPage />);
    await userEvent.click(screen.getByRole('button', { name: 'New goal' }));
    await userEvent.selectOptions(
      screen.getByLabelText('Kind of goal'),
      'bodyweight'
    );
    const form = screen
      .getByRole('button', { name: 'Add goal' })
      .closest('form');
    await userEvent.type(within(form).getByLabelText('Weight (kg)'), '80');
    await userEvent.click(screen.getByRole('button', { name: 'Add goal' }));
    expect(stored('goal')).toMatchObject([
      { type: 'bodyweight', weight: 80, startWeight: 82, reachedAt: null },
    ]);
    expect(
      screen.getByRole('progressbar', { name: 'Progress of Body weight 80 kg' })
    ).toHaveAttribute('aria-valuenow', '0');
  }, 30000);

  it('says once when a goal is reached and marks it', async () => {
    const goal = { id: 'goal-1', type: 'bodyweight', weight: 80, startWeight: 84, startDate: addDays(today, -30), deadline: null, reachedAt: null };
    localStorage.setItem('entries.goal', JSON.stringify([goal]));
    localStorage.setItem('entries.body', JSON.stringify([{ id: 'body-b', date: addDays(today, -1), values: { weight: 79.8 } }]));
    renderWithProviders(<ProgressPage />);
    expect(await screen.findByText('Goal reached: Body weight 80 kg. Well done!')).toBeInTheDocument();
    expect(stored('goal')).toMatchObject([{ id: 'goal-1', reachedAt: today }]);
    expect(
      screen.getByRole('progressbar', { name: 'Progress of Body weight 80 kg' })
    ).toHaveAttribute('aria-valuenow', '100');
  }, 30000);

  it('shows the latest body value big and keeps the form behind a row', async () => {
    localStorage.setItem(
      'entries.body',
      JSON.stringify([
        { id: 'body-a', date: addDays(today, -1), values: { weight: 82 } },
      ])
    );
    renderWithProviders(<ProgressPage />);
    expect(
      screen.queryByRole('button', { name: 'Save values' })
    ).not.toBeInTheDocument();
    const toggle = screen.getByRole('button', { name: 'New entry' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText(/82 kg · 7-day average 82 kg/)).toBeInTheDocument();
  }, 30000);

  it('expands the health import steps', async () => {
    renderWithProviders(<ProgressPage onAddWorkout={() => {}} />);
    const row = screen.getByRole('button', {
      name: 'Import from Apple Health',
    });
    expect(row).toHaveAttribute('aria-expanded', 'false');
    expect(
      screen.queryByText(/Export all health data/)
    ).not.toBeInTheDocument();
    await userEvent.click(row);
    expect(screen.getByText(/Export all health data/)).toBeInTheDocument();
  }, 30000);

  it('rejects an incomplete goal', async () => {
    renderWithProviders(<ProgressPage />);
    await userEvent.click(screen.getByRole('button', { name: 'New goal' }));
    await userEvent.click(screen.getByRole('button', { name: 'Add goal' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Choose an exercise.');
    expect(stored('goal')).toEqual([]);
  }, 30000);

  it('imports trainings and body weight from an Apple Health export, and nothing twice', async () => {
    const workouts = [];
    const onAddWorkout = vi.fn(workout => workouts.push(workout));
    const { container, unmount } = renderWithProviders(<ProgressPage workouts={workouts} onAddWorkout={onAddWorkout} />);
    const input = container.querySelector('input[type="file"]');
    await userEvent.upload(input, new File([SAMPLE], 'export.xml', { type: 'text/xml' }));
    expect(await screen.findByText('New: 2 trainings and 2 days of body data.')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Take over' }));
    expect(onAddWorkout).toHaveBeenCalledTimes(2);
    expect(onAddWorkout.mock.calls[0][0]).toMatchObject({ kind: 'activity', activity: { type: 'running' } });
    expect(stored('body').map(entry => entry.date)).toEqual(['2026-11-20', '2026-11-22']);

    unmount();
    const again = renderWithProviders(<ProgressPage workouts={[...workouts]} onAddWorkout={onAddWorkout} />);
    await userEvent.upload(again.container.querySelector('input[type="file"]'), new File([SAMPLE], 'export.xml', { type: 'text/xml' }));
    expect(await screen.findByText('Nothing new: everything in this export is already here.')).toBeInTheDocument();
  }, 30000);
});

describe('mergeEntries', () => {
  it('keeps the newer entry per id and lists what the account still needs', () => {
    const local = [{ id: 'a', updatedAt: '2026-11-02' }, { id: 'b', updatedAt: '2026-11-01' }, { id: 'c', updatedAt: '2026-11-01' }];
    const remote = [{ id: 'a', updatedAt: '2026-11-01' }, { id: 'b', updatedAt: '2026-11-03' }];
    const { merged, upload } = mergeEntries(local, remote);
    expect(merged.map(entry => [entry.id, entry.updatedAt])).toEqual([['a', '2026-11-02'], ['b', '2026-11-03'], ['c', '2026-11-01']]);
    expect(upload.map(entry => entry.id)).toEqual(['a', 'c']);
  });
});
