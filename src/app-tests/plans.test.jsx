import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { toDateKey } from '../utils/workoutLog';
import { templateById, templateToPlan } from '../data/planTemplates';
import {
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

  describe('workout plans page', () => {
    it('offers a new plan when there are no plans', async () => {
      await renderApp('/plans');
      expect(screen.getByRole('button', { name: 'New plan' })).toBeInTheDocument();
    });

    it('shows a plan with its days and exercises', async () => {
      savePlans(savedPlans);
      await renderApp('/plans');

      await userEvent.click(screen.getByRole('button', { name: 'Show Push' }));
      expect(screen.getByText('Chest and arms')).toBeInTheDocument();
      await userEvent.click(screen.getByRole('button', { name: 'Show Monday' }));
      const list = screen.getByRole('list', { name: 'Exercises of Monday' });
      expect(within(list).getByText('Bench Press')).toBeInTheDocument();
      expect(within(list).getByText('Chest · 4 × 8 · 60 kg')).toBeInTheDocument();
    });

    it('duplicates a plan', async () => {
      savePlans(savedPlans);
      await renderApp('/plans');

      await planAction('Push', 'Duplicate workout plan Push');

      expect(screen.getByRole('heading', { name: 'Push (copy)' })).toBeInTheDocument();
      const plans = readPlans();
      expect(plans.map(plan => plan.nameOfWorkout)).toEqual(['Push', 'Legacy', 'Push (copy)']);
      expect(plans[2].id).not.toBe('plan1');
      expect(plans[2].days[0].entries[0].exercise).toBe('Bench Press');
    });

    it('shows plans saved by older versions without crashing', async () => {
      savePlans(savedPlans);
      await renderApp('/plans');

      await userEvent.click(screen.getByRole('button', { name: 'Show Legacy' }));
      const dayButtons = screen.getAllByRole('button', { name: /^Show / });
      expect(dayButtons.map(button => button.getAttribute('aria-label'))).toEqual(
        ['Show Push', 'Show Tuesday', 'Show Friday']
      );

      await userEvent.click(screen.getByRole('button', { name: 'Show Friday' }));
      await userEvent.click(screen.getByRole('button', { name: 'Show Tuesday' }));
      expect(screen.getByText('Crunch')).toBeInTheDocument();
      expect(screen.getByText('Abs · 1 × 1')).toBeInTheDocument();
    });

    it('summarizes each plan and sorts the most recently trained first', async () => {
      savePlans(savedPlans);
      localStorage.setItem(
        'workoutLog',
        JSON.stringify([
          {
            id: 'w1',
            date: toDateKey(),
            status: 'done',
            plan: { planId: 'plan2', planName: 'Legacy', dayId: 'p2-tue', dayName: '', weekday: 'tuesday' },
            note: '',
            exercises: [],
          },
        ])
      );
      await renderApp('/plans');

      const cards = within(screen.getByRole('list', { name: 'Active plans' })).getAllByRole('article');
      expect(cards.map(card => within(card).getByRole('heading', { level: 2 }).textContent)).toEqual(['Legacy', 'Push']);
      expect(cards[0]).toHaveTextContent('Tue Fri · last: today');
      expect(cards[0]).toHaveTextContent('2 trainings per week');
      expect(cards[0]).toHaveTextContent('1 exercises');
      expect(cards[1]).toHaveTextContent('never trained');
    });

    it('changes days only in the editor, not in the list', async () => {
      savePlans(savedPlans);
      await renderApp('/plans');

      await userEvent.click(screen.getByRole('button', { name: 'Show Legacy' }));
      expect(screen.queryByRole('button', { name: /^Delete (Tuesday|Friday)$/ })).not.toBeInTheDocument();
    });

    it('closes the actions menu with Escape', async () => {
      savePlans(savedPlans);
      await renderApp('/plans');

      const more = screen.getByRole('button', { name: 'More actions for Push' });
      await userEvent.click(more);
      expect(more).toHaveAttribute('aria-expanded', 'true');
      await userEvent.keyboard('{Escape}');
      expect(more).toHaveAttribute('aria-expanded', 'false');
      expect(more).toHaveFocus();
    });

    it('deletes a whole plan and can undo it', async () => {
      savePlans(savedPlans);
      await renderApp('/plans');

      await planAction('Push', 'Delete workout plan Push');

      expect(readPlans().map(plan => plan.id)).toEqual(['plan2']);
      expect(screen.queryByRole('heading', { name: 'Push' })).not.toBeInTheDocument();
      expect(screen.getByText('Workout plan Push deleted')).toBeInTheDocument();

      await userEvent.click(screen.getByRole('button', { name: 'Undo' }));
      expect(screen.getByRole('heading', { name: 'Push' })).toBeInTheDocument();
      expect(readPlans().map(plan => plan.id).sort()).toEqual(['plan1', 'plan2']);
    });
  });

  describe('plans copied from a template', () => {
    it('shows cardio and boxing exercises under Other', async () => {
      const plan = templateToPlan(templateById('boxing_technical_3'), 'en');
      savePlans([plan]);
      await renderApp('/plans');

      await userEvent.click(screen.getByRole('button', { name: `Show ${plan.nameOfWorkout}` }));
      const day = plan.days.find(item => item.entries.some(entry => entry.muscle === 'other'));
      const dayName = day.weekdays[0][0].toUpperCase() + day.weekdays[0].slice(1);
      await userEvent.click(screen.getByRole('button', { name: `Show ${dayName}` }));

      const entry = day.entries.find(item => item.muscle === 'other');
      expect(screen.getAllByText(entry.exercise).length).toBeGreaterThan(0);
      expect(screen.getAllByText(/^Other · /).length).toBeGreaterThan(0);
    });

    it('shows a compact safety row that expands the full text on tap', async () => {
      const plan = templateToPlan(templateById('hypertrophy_fullbody_3'), 'en');
      savePlans([plan]);
      await renderApp('/plans');

      const row = screen.getByRole('button', { name: 'Safety' });
      expect(row).toHaveAttribute('aria-expanded', 'false');
      expect(screen.queryByText(plan.hints.safety)).not.toBeInTheDocument();
      await userEvent.click(row);
      expect(row).toHaveAttribute('aria-expanded', 'true');
      expect(screen.getByText(plan.hints.safety)).toBeInTheDocument();
      expect(screen.getByText(/check with a doctor/i)).toBeInTheDocument();
      expect(screen.queryByRole('heading', { name: 'Progression' })).not.toBeInTheDocument();
    });

    it('shows the template hints and day names of an expanded plan', async () => {
      const plan = templateToPlan(templateById('hypertrophy_fullbody_3'), 'en');
      savePlans([plan]);
      await renderApp('/plans');

      await userEvent.click(screen.getByRole('button', { name: `Show ${plan.nameOfWorkout}` }));

      expect(screen.getByRole('heading', { name: 'Progression' })).toBeInTheDocument();
      expect(screen.getByText(plan.hints.progression)).toBeInTheDocument();
      expect(screen.getByRole('heading', { name: 'Recovery' })).toBeInTheDocument();
      expect(screen.getAllByText(plan.days[0].name).length).toBeGreaterThan(0);
    });

    it('shows rest and repetitions in reserve of a template exercise', async () => {
      const plan = templateToPlan(templateById('hypertrophy_fullbody_3'), 'en');
      savePlans([plan]);
      await renderApp('/plans');

      await userEvent.click(screen.getByRole('button', { name: `Show ${plan.nameOfWorkout}` }));
      await userEvent.click(screen.getByRole('button', { name: 'Show Monday' }));
      expect(screen.getAllByText('Rest 120 s · Reps in reserve: 2').length).toBeGreaterThan(0);
    });
  });

  describe('plans without a template', () => {
    it('show no hint sections', async () => {
      savePlans(savedPlans);
      await renderApp('/plans');

      await userEvent.click(screen.getByRole('button', { name: 'Show Push' }));
      expect(screen.queryByRole('heading', { name: 'Safety' })).not.toBeInTheDocument();
      expect(screen.queryByRole('heading', { name: 'Progression' })).not.toBeInTheDocument();
    });
  });
});
