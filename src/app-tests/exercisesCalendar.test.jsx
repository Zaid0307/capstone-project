import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { templateById, templateToPlan } from '../data/planTemplates';
import {
  pageLoad,
  preloadPages,
  renderApp,
  savePlans,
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

  describe('exercise overview', () => {
    it('shows the exercises of a muscle group from the own library', async () => {
      await renderApp('/exercises');

      await userEvent.click(screen.getByRole('link', { name: 'Chest' }));
      // One card per muscle, each exercise a row that opens the exercise.
      expect(screen.getByRole('link', { name: 'Barbell bench press' })).toHaveAttribute(
        'href',
        '/exercises/detail/barbell_bench_press'
      );

      await userEvent.click(screen.getByRole('link', { name: 'Legs' }));
      expect(screen.getByRole('link', { name: 'Barbell back squat' })).toBeInTheDocument();
      expect(screen.queryByRole('link', { name: 'Barbell bench press' })).not.toBeInTheDocument();

      await userEvent.click(
        screen.getByRole('link', { name: /back to muscle groups/i })
      );
      expect(screen.getAllByRole('link', { name: 'Chest' })).toHaveLength(1);
    });

    it('opens the group list from a large group card and shows hits instead of cards while filtering', async () => {
      await renderApp('/exercises');

      expect(screen.getByRole('heading', { level: 1, name: 'Exercises' })).toBeInTheDocument();
      expect(screen.getByText(/exercises in the catalog$/)).toBeInTheDocument();
      expect(screen.getByRole('link', { name: 'Arms' })).toHaveAttribute('href', '/exercises/arms');

      // A type tile sets the type filter: the cards give way to the hits.
      await userEvent.click(screen.getAllByRole('button', { name: /^Yoga/ }).at(-1));
      expect(screen.queryByRole('link', { name: 'Arms' })).not.toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Remove Yoga' })).toBeInTheDocument();
      await userEvent.click(screen.getByRole('button', { name: 'Reset filters' }));
      expect(screen.getByRole('link', { name: 'Arms' })).toBeInTheDocument();

      await userEvent.click(screen.getByRole('link', { name: 'Arms' }));
      expect(screen.getByRole('heading', { level: 1, name: 'Arms' })).toBeInTheDocument();
    });

    it('sorts the exercises of a group by name', async () => {
      await renderApp('/exercises/arms');

      // Within each muscle card the exercises are sorted by name.
      const lists = screen.getAllByRole('list', { name: /^Exercises for / });
      expect(lists.length).toBeGreaterThan(1);
      for (const list of lists) {
        const names = within(list).getAllByRole('link').map(link => link.getAttribute('aria-label'));
        expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, 'en')));
      }
      expect(screen.getByRole('link', { name: 'Hammer curl' })).toBeInTheDocument();
    });
  });

  describe('calendar and analysis', () => {
    it('opens the calendar and the analysis from the navigation', async () => {
      await renderApp('/today');
      // Every page renders its own navigation, so it is looked up again after each move.
      const navigation = () => within(screen.getByRole('navigation', { name: 'Main navigation' }));

      await userEvent.click(navigation().getByRole('link', { name: 'Calendar' }));
      expect(await screen.findByRole('heading', { level: 1, name: 'Calendar' }, pageLoad)).toBeInTheDocument();
      expect(screen.getByRole('grid')).toBeInTheDocument();

      await userEvent.click(navigation().getByRole('link', { name: 'Analysis' }));
      expect(await screen.findByRole('heading', { level: 1, name: 'Analysis' }, pageLoad)).toBeInTheDocument();
    });

    it('opens the analysis of one exercise', async () => {
      await renderApp('/analysis/exercise/barbell_squat');
      expect(screen.getByRole('heading', { level: 1, name: /Barbell back squat/ })).toBeInTheDocument();
    });
  });

  describe('today and settings', () => {
    it('shows the navigation with five areas', async () => {
      await renderApp('/today');
      const navigation = within(screen.getByRole('navigation', { name: 'Main navigation' }));
      expect(navigation.getAllByRole('link').map(link => link.textContent)).toEqual([
        'Today',
        'Calendar',
        'Plans',
        'Analysis',
        'Exercises',
      ]);
    });

    it('starts the training of an active plan with one tap', async () => {
      const plan = templateToPlan(templateById('hypertrophy_fullbody_3'), 'en');
      // Every weekday has a training day, so today is never a rest day in this test.
      plan.days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'].map(weekday => ({
        ...plan.days[0],
        id: `day-${weekday}`,
        weekday,
        weekdays: [weekday],
      }));
      savePlans([plan]);
      await renderApp('/today');

      await userEvent.click(screen.getByRole('button', { name: 'Start training' }));
      expect(JSON.parse(localStorage.getItem('workoutLog'))).toHaveLength(1);
      expect(await screen.findByText(/^Muscle building full body/, {}, pageLoad)).toBeInTheDocument();
    });

    it('chooses the figure in the settings', async () => {
      await renderApp('/settings');
      await userEvent.click(screen.getByRole('button', { name: /^Figure/ }));
      await userEvent.click(screen.getByRole('radio', { name: 'Woman' }));
      expect(localStorage.getItem('figure')).toBe('"female"');
    });
  });
});
