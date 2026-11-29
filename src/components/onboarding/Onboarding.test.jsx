import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import TodayPage from '../../pages/TodayPage';
import { UndoProvider } from '../ui/UndoProvider';
import { renderWithProviders } from '../../test-utils';

function renderToday({ plans = [], onAddPlan = vi.fn() } = {}) {
  return renderWithProviders(
    <UndoProvider>
      <Routes>
        <Route
          path="/today"
          element={<TodayPage plans={plans} workouts={[]} onAddWorkout={vi.fn()} onAddPlan={onAddPlan} onDeleteWorkout={vi.fn()} />}
        />
        <Route path="/plans/new" element={<h1>New plan</h1>} />
      </Routes>
    </UndoProvider>,
    { route: '/today' }
  );
}

describe('first start (E101)', () => {
  beforeEach(() => localStorage.clear());

  it('asks for goal, days and place and creates the suggested template with one tap', async () => {
    const onAddPlan = vi.fn();
    renderToday({ onAddPlan });
    // The guide loads on demand (with the templates), so it comes a moment later.
    expect(await screen.findByRole('heading', { name: 'Welcome to GetFit!' }, { timeout: 5000 })).toBeInTheDocument();
    expect(screen.getByText('Step 1 of 3')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: /^Build muscle/ }));
    await waitFor(() => expect(screen.getByRole('heading', { name: 'How many days a week do you want to train?' })).toHaveFocus());
    await userEvent.click(screen.getByRole('button', { name: /^3 days/ }));
    await userEvent.click(screen.getByRole('button', { name: /^In the gym/ }));

    expect(await screen.findByRole('heading', { name: 'Muscle building full body, 3 days' }, { timeout: 5000 })).toBeInTheDocument();
    expect(screen.getByText('3 days a week · In the gym')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Create plan' }));
    await waitFor(() => expect(onAddPlan).toHaveBeenCalledTimes(1));
    expect(onAddPlan.mock.calls[0][0]).toMatchObject({ nameOfWorkout: 'Muscle building full body, 3 days' });
    expect(localStorage.getItem('onboardingDone')).toBe('true');
  });

  it('goes back a step and can be skipped; it then does not come again', async () => {
    const { unmount } = renderToday();
    await userEvent.click(await screen.findByRole('button', { name: /^Stay fit/ }, { timeout: 5000 }));
    await userEvent.click(screen.getByRole('button', { name: 'Back' }));
    expect(screen.getByText('Step 1 of 3')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Skip' }));
    expect(screen.queryByRole('heading', { name: 'Welcome to GetFit!' })).not.toBeInTheDocument();
    expect(screen.getByText('You have no active workout plan yet.')).toBeInTheDocument();
    // Empty state (E102): no numbers yet, but the way to a plan.
    expect(screen.queryByText('Trainings this week')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'New workout plan' })).toBeInTheDocument();
    unmount();

    renderToday();
    expect(screen.queryByRole('heading', { name: 'Welcome to GetFit!' })).not.toBeInTheDocument();
  });

  it('leads to all templates instead', async () => {
    renderToday();
    await userEvent.click(await screen.findByRole('button', { name: /^Get stronger/ }, { timeout: 5000 }));
    await userEvent.click(screen.getByRole('button', { name: /^2 days/ }));
    await userEvent.click(screen.getByRole('button', { name: /^At home/ }));
    await userEvent.click(screen.getByRole('button', { name: /^Choose another template/ }));
    expect(screen.getByRole('heading', { name: 'New plan' })).toBeInTheDocument();
    expect(localStorage.getItem('onboardingDone')).toBe('true');
  });

  it('is not shown to someone who already has a plan', () => {
    renderToday({ plans: [{ id: 'p1', schemaVersion: 4, nameOfWorkout: 'Mine', description: '', schedule: { type: 'weekdays' }, days: [] }] });
    expect(screen.queryByRole('heading', { name: 'Welcome to GetFit!' })).not.toBeInTheDocument();
  });
});
