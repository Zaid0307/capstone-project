import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import PlanViewPage from './PlanViewPage';
import WorkoutPlanCard from '../components/workoutPlans/WorkoutPlanCard';
import { UndoProvider } from '../components/ui/UndoProvider';
import { renderWithProviders } from '../test-utils';
import { templateById, templateToPlan } from '../data/planTemplates';
import { routes } from '../routes';

const templatePlan = () => ({ ...templateToPlan(templateById('hypertrophy_fullbody_3'), 'en'), id: 'p1' });

describe('PlanViewPage', () => {
  beforeEach(() => localStorage.clear());

  it('shows the days with all exercises, the muscle load and the template hints', () => {
    renderWithProviders(<PlanViewPage plans={[templatePlan()]} planId="p1" />);

    expect(screen.getByRole('heading', { level: 1, name: 'Muscle building full body, 3 days' })).toBeInTheDocument();
    const days = within(screen.getByRole('region', { name: 'Training days' }));
    expect(days.getAllByRole('heading', { level: 3 }).map(heading => heading.textContent)).toEqual([
      'Monday · Full body A',
      'Wednesday · Full body B',
      'Friday · Full body A',
    ]);
    expect(days.getAllByText(/^\d+ exercises · \d+ sets$/)).toHaveLength(3);
    // Days are open from the start: the exercises are visible without a tap.
    expect(days.getByRole('list', { name: 'Exercises of Monday' })).toHaveTextContent(/Goblet squat/i);
    expect(screen.getByRole('heading', { name: 'Muscle monitor' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Notes from the template' })).toHaveTextContent(/Double progression/);
    // No editing on this page.
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
  });

  it('calls onTrain and onEdit with the plan', async () => {
    const onTrain = vi.fn();
    const onEdit = vi.fn();
    renderWithProviders(<PlanViewPage plans={[templatePlan()]} planId="p1" onTrain={onTrain} onEdit={onEdit} />);
    const name = 'Muscle building full body, 3 days';

    await userEvent.click(screen.getByRole('button', { name: `Train with ${name}` }));
    expect(onTrain).toHaveBeenCalledWith(expect.objectContaining({ id: 'p1' }));
    await userEvent.click(screen.getByRole('button', { name: `Edit workout plan ${name}` }));
    expect(onEdit).toHaveBeenCalledWith(expect.objectContaining({ id: 'p1' }));
  });

  it('reads the plan from the address and opens the editor by default', async () => {
    renderWithProviders(
      <Routes>
        <Route path="/plans/:planId" element={<PlanViewPage plans={[templatePlan()]} />} />
        <Route path="/plans/:planId/edit" element={<p>Editor open</p>} />
      </Routes>,
      { route: routes.planView('p1') }
    );

    await userEvent.click(screen.getByRole('button', { name: /^Edit workout plan/ }));
    expect(screen.getByText('Editor open')).toBeInTheDocument();
  });

  it('offers no training for an archived plan', () => {
    renderWithProviders(<PlanViewPage plans={[{ ...templatePlan(), archived: true }]} planId="p1" />);
    expect(screen.queryByRole('button', { name: /^Train with/ })).not.toBeInTheDocument();
    expect(screen.getByText(/This plan is archived/)).toBeInTheDocument();
  });

  it('says so when the plan does not exist', () => {
    renderWithProviders(<PlanViewPage plans={[]} planId="missing" />);
    expect(screen.getByRole('alert')).toHaveTextContent('This workout plan does not exist.');
    expect(screen.getByRole('link', { name: 'Back to my workout plans' })).toHaveAttribute('href', routes.plans);
  });

  it('is opened from the plan name in the plan list', async () => {
    renderWithProviders(
      <UndoProvider>
        <Routes>
          <Route path={routes.plans} element={<WorkoutPlanCard plan={templatePlan()} />} />
          <Route path="/plans/:planId" element={<PlanViewPage plans={[templatePlan()]} />} />
        </Routes>
      </UndoProvider>,
      { route: routes.plans }
    );

    const link = screen.getByRole('link', { name: 'Muscle building full body, 3 days' });
    expect(link).toHaveAttribute('href', routes.planView('p1'));
    await userEvent.click(link);
    expect(screen.getByRole('region', { name: 'Training days' })).toBeInTheDocument();
  });

  it('marks supersets', () => {
    const plan = templatePlan();
    const [first, second, ...rest] = plan.days[0].entries;
    plan.days[0].entries = [{ ...first, groupId: 'g', restSeconds: 0 }, { ...second, groupId: 'g' }, ...rest];
    renderWithProviders(<PlanViewPage plans={[plan]} planId="p1" />);
    const monday = within(screen.getByRole('list', { name: 'Exercises of Monday' }));
    expect(monday.getAllByLabelText('Superset A').map(tag => tag.textContent)).toEqual(['A1', 'A2']);
    expect(monday.getByText(/straight on, no rest/)).toBeInTheDocument();
  });

  it('shows plans saved by older versions', () => {
    const oldPlan = {
      id: 'old',
      nameOfWorkout: 'Old plan',
      days: [{ day: 'monday', muscles: [{ name: 'Chest', exercises: [{ exercise: 'Bench', sets: '3', repetitions: '10' }] }] }],
    };
    renderWithProviders(<PlanViewPage plans={[oldPlan]} planId="old" />);
    expect(screen.getByRole('heading', { level: 1, name: 'Old plan' })).toBeInTheDocument();
    expect(screen.getByRole('list', { name: 'Exercises of Monday' })).toHaveTextContent('Bench');
    expect(screen.queryByRole('region', { name: 'Notes from the template' })).not.toBeInTheDocument();
  });

  it('shows days per week and minutes of a plan card as chips with accessible text', () => {
    renderWithProviders(
      <UndoProvider>
        <WorkoutPlanCard plan={templatePlan()} />
      </UndoProvider>
    );

    expect(screen.getByText('3 trainings per week')).toBeInTheDocument();
    expect(screen.getByText(/^about \d+ minutes per training$/)).toBeInTheDocument();
    expect(screen.getByText(/^\d+ exercises$/)).toBeInTheDocument();
  });

  describe('progress per exercise (E175)', () => {
    const done = (entry, repsOf, weight = 20) => ({
      id: `w-${entry.id}`,
      status: 'done',
      date: '2026-11-20',
      updatedAt: '2026-11-20T10:00:00Z',
      exercises: [
        {
          exerciseId: entry.exerciseId,
          skipped: false,
          sets: entry.sets.map((set, index) => ({ type: 'working', weight, reps: repsOf(set, index), seconds: null })),
        },
      ],
    });
    const monday = () => within(screen.getByRole('list', { name: 'Exercises of Monday' }));

    function setup() {
      const plan = templatePlan();
      const [first, second] = plan.days[0].entries;
      const workouts = [
        done(first, set => set.dose.max),
        done(second, (set, index) => (index === 0 ? set.dose.max : null)),
      ];
      const second0 = Math.round(100 / second.sets.filter(set => set.type === 'working').length);
      return { plan, first, second, workouts, second0 };
    }

    it('shows the share per exercise, "new" when never trained, the average and the 100 % chip', async () => {
      const { plan, first, second, workouts, second0 } = setup();
      renderWithProviders(<PlanViewPage plans={[plan]} workouts={workouts} planId="p1" />);
      const rows = monday().getAllByRole('button', { expanded: false });

      // Accessible names carry the percentage; the row text keeps the plan facts.
      expect(rows[0]).toHaveAccessibleName(/: 100 percent of the goal reached$/);
      expect(rows[0]).toHaveTextContent(/100\s%/);
      expect(rows[1]).toHaveAccessibleName(new RegExp(`: ${second0} percent of the goal reached$`));
      expect(rows[2]).toHaveAccessibleName(/: not trained yet$/);
      expect(rows[2]).toHaveTextContent(/new/);
      // Only the 100 % exercise offers the next step.
      expect(monday().getAllByText(/^↑ next time/)).toHaveLength(1);
      expect(rows[0].parentElement).toHaveTextContent(/↑ next time/);
      expect(first.id).not.toBe(second.id);
      // Average of the trained exercises, shown at the plan and at the day.
      const average = Math.round((100 + second0) / 2);
      expect(screen.getAllByRole('group', { name: `Average ${average} percent of the goal reached` }).length).toBeGreaterThan(0);
      expect(screen.getAllByText('Avg. goal reached').length).toBeGreaterThan(0);

      // Opening a row shows the sets of the last time with their share, and the goal.
      await userEvent.click(rows[0]);
      expect(rows[0]).toHaveAttribute('aria-expanded', 'true');
      expect(monday().getByText(/Last time/)).toBeInTheDocument();
      expect(monday().getByText(/Goal: \d+ × \d+ reps/)).toBeInTheDocument();
      expect(monday().getAllByText(/set 1: 100 percent/)).not.toHaveLength(0);
      await userEvent.click(rows[2]);
      expect(monday().getByText('Not trained yet.')).toBeInTheDocument();
    });

    it('fills the row by default and shows one bar per set in the other display, same numbers', () => {
      const { plan, workouts, second0 } = setup();
      const { container, unmount } = renderWithProviders(<PlanViewPage plans={[plan]} workouts={workouts} planId="p1" />);
      expect(container.querySelectorAll('[data-part="fill"]').length).toBeGreaterThan(0);
      expect(container.querySelectorAll('[data-part="bars"]')).toHaveLength(0);
      unmount();

      localStorage.setItem('progressStyle', JSON.stringify('bars'));
      const other = renderWithProviders(<PlanViewPage plans={[plan]} workouts={workouts} planId="p1" />);
      expect(other.container.querySelectorAll('[data-part="fill"]')).toHaveLength(0);
      expect(other.container.querySelectorAll('[data-part="bars"]').length).toBeGreaterThan(0);
      expect(monday().getAllByRole('button', { expanded: false })[1]).toHaveAccessibleName(
        new RegExp(`: ${second0} percent of the goal reached$`)
      );
    });
  });
});
