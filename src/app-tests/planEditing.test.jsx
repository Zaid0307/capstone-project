import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  pageLoad,
  planAction,
  preloadPages,
  readPlans,
  renderApp,
  savePlans,
  savedPlans,
} from './appTestUtils';

beforeAll(preloadPages, 60000);

describe('App', () => {
  beforeEach(() => {
    localStorage.clear();
    window.confirm = vi.fn(() => true);
  });

  afterEach(() => {
    delete window.confirm;
  });

  describe('editing a plan', () => {
    it('changes the weight of one set and saves the plan in place', async () => {
      savePlans(savedPlans);
      await renderApp('/plans');

      await planAction('Push', 'Edit workout plan Push');
      expect(await screen.findByRole('heading', { name: 'Edit workout plan' }, pageLoad)).toBeInTheDocument();
      await userEvent.click(screen.getByRole('button', { name: 'Details of Bench Press' }));
      const firstSet = within(screen.getByRole('group', { name: 'Set 1' }));
      await userEvent.clear(firstSet.getByLabelText('kg'));
      await userEvent.type(firstSet.getByLabelText('kg'), '65');
      await userEvent.click(screen.getByRole('button', { name: 'Save changes' }));

      expect(screen.getByRole('heading', { name: 'Push' })).toBeInTheDocument();
      const [push, legacy] = readPlans();
      expect(push.id).toBe('plan1');
      const [bench] = push.days[0].entries;
      expect(bench).toMatchObject({ id: 'e1', exercise: 'Bench Press' });
      expect(bench.sets.map(set => set.weight)).toEqual([65, 60, 60, 60]);
      expect(legacy.days.map(day => day.id)).toEqual(['p2-fri', 'p2-tue']);
    });

    it('names what is missing in a plan saved by an older version', async () => {
      savePlans(savedPlans);
      await renderApp('/plans/plan2/edit');

      await userEvent.click(screen.getByRole('button', { name: 'Save changes' }));

      expect(screen.getByRole('alert')).toHaveTextContent('Friday: Add at least one exercise.');
      expect(screen.getByRole('button', { name: /^Friday( .+)? \d+$/, pressed: true })).toBeInTheDocument();
      expect(readPlans()).toEqual(savedPlans);
    });

    it('shows a message for an unknown plan', async () => {
      await renderApp('/plans/missing/edit');

      expect(screen.getByRole('alert')).toHaveTextContent(
        /this workout plan does not exist/i
      );
      await userEvent.click(
        screen.getByRole('link', { name: /back to my workout plans/i })
      );
      expect(screen.getByRole('button', { name: 'New plan' })).toBeInTheDocument();
    });
  });

  describe('creating a plan', () => {
    it('creates an empty plan with a day and an exercise', async () => {
      await renderApp('/plans/new');

      await userEvent.click(screen.getByRole('button', { name: 'Empty plan' }));
      // The selection for day A is open right away.
      await userEvent.type(screen.getByLabelText('Search'), 'barbell back squat');
      await userEvent.click(screen.getByRole('button', { name: 'Select Barbell back squat' }));
      await userEvent.click(screen.getByRole('button', { name: '1 selected · Add' }));
      await userEvent.clear(screen.getByLabelText('Name of the plan'));
      await userEvent.type(screen.getByLabelText('Name of the plan'), 'Legs');
      await userEvent.click(screen.getByRole('button', { name: 'Create workout plan' }));

      // A finished plan goes straight into the training diary.
      expect(await screen.findByRole('heading', { level: 1, name: 'Diary' }, pageLoad)).toBeInTheDocument();
      expect(screen.getByLabelText('Plan')).toHaveDisplayValue('Legs');
      const [plan] = readPlans();
      expect(plan.schedule).toMatchObject({ type: 'rotation', daysPerWeek: 3 });
      expect(plan.days).toHaveLength(1);
      expect(plan.days[0]).toMatchObject({ name: 'Day A', weekdays: [] });
      expect(plan.days[0].entries[0]).toMatchObject({ exerciseId: 'barbell_squat', muscle: 'legs' });
      expect(plan.days[0].entries[0].sets).toHaveLength(3);
    }, 30000);

    it('groups the templates into categories, including anime-inspired fan plans', async () => {
      await renderApp('/plans/new');

      const chips = within(screen.getByRole('group', { name: 'Categories' }));
      await userEvent.click(chips.getByRole('button', { name: /^Anime-inspired \d+$/ }));
      expect(screen.getByRole('heading', { level: 3, name: 'Anime-inspired' })).toBeInTheDocument();
      expect(screen.queryByRole('heading', { level: 3, name: 'Boxing' })).not.toBeInTheDocument();
      expect(screen.getByRole('heading', { name: 'Hero 100 starter (inspired by One Punch Man)' })).toBeInTheDocument();

      await userEvent.click(screen.getByRole('button', { name: 'Use template Hero 100 starter (inspired by One Punch Man)' }));
      expect(screen.getByLabelText('Name of the plan')).toHaveValue('Hero 100 starter (inspired by One Punch Man)');
    });

    it('starts from a template', async () => {
      await renderApp('/plans/new');

      await userEvent.click(
        screen.getByRole('button', { name: 'Use template Muscle building full body, 3 days' })
      );
      expect(screen.getByLabelText('Name of the plan')).toHaveValue('Muscle building full body, 3 days');
      await userEvent.click(screen.getByRole('button', { name: 'Create workout plan' }));

      const [plan] = readPlans();
      expect(plan.template.id).toBe('hypertrophy_fullbody_3');
      expect(plan.days.map(day => day.weekdays)).toEqual([['monday'], ['wednesday'], ['friday']]);
    });

    it('starts an empty plan with a name, day A and the exercise selection', async () => {
      savePlans([{ ...savedPlans[0], nameOfWorkout: 'My plan 1' }]);
      await renderApp('/plans/new');

      await userEvent.click(screen.getByRole('button', { name: 'Empty plan' }));
      expect(screen.getByRole('dialog', { name: 'Exercises for Day A' })).toBeInTheDocument();
      await userEvent.click(screen.getByRole('button', { name: 'Close exercise selection' }));
      expect(screen.getByLabelText('Name of the plan')).toHaveValue('My plan 2');
      expect(screen.getByLabelText('Name of the day')).toHaveValue('Day A');

      await userEvent.clear(screen.getByLabelText('Name of the plan'));
      await userEvent.click(screen.getByRole('button', { name: 'Create workout plan' }));

      const alert = screen.getByRole('alert');
      expect(alert).toHaveTextContent('Give the plan a name.');
      expect(alert).toHaveTextContent('Day A: Add at least one exercise.');
      expect(screen.getByLabelText('Name of the plan')).toHaveAttribute('aria-invalid', 'true');
      expect(readPlans()).toHaveLength(1);
    });

    it('keeps an unsaved new plan as a draft until it is cancelled', async () => {
      await renderApp('/plans/new');

      await userEvent.click(screen.getByRole('button', { name: 'Empty plan' }));
      await userEvent.click(screen.getByRole('button', { name: 'Close exercise selection' }));
      await userEvent.clear(screen.getByLabelText('Name of the plan'));
      await userEvent.type(screen.getByLabelText('Name of the plan'), 'Unfinished');
      // The editor hides the navigation; leaving keeps the draft.
      await userEvent.click(screen.getByRole('button', { name: 'Back to plans' }));
      await userEvent.click(screen.getByRole('button', { name: 'Keep draft' }));
      // Pages load on demand, so wait for the plan list.
      await userEvent.click(await screen.findByRole('button', { name: 'New plan' }));

      expect(await screen.findByText('Your unsaved changes have been restored.')).toBeInTheDocument();
      expect(screen.getByLabelText('Name of the plan')).toHaveValue('Unfinished');

      await userEvent.click(screen.getByRole('button', { name: 'Back to plans' }));
      await userEvent.click(screen.getByRole('button', { name: 'Discard and leave' }));
      await userEvent.click(await screen.findByRole('button', { name: 'New plan' }));
      expect(await screen.findByRole('button', { name: 'Empty plan' })).toBeInTheDocument();
      // Many steps across lazily loaded pages: allow more time than the default.
    }, 40000);
  });
});
