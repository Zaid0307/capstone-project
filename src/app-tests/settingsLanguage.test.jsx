import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LEGACY_STORAGE_KEY } from '../storage/localPlanStore';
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

  describe('archive', () => {
    it('archives a plan, keeps it out of the diary and can use it again', async () => {
      savePlans(savedPlans);
      await renderApp('/plans');

      await planAction('Push', 'Archive Push');
      expect(readPlans()[0].archived).toBe(true);
      expect(within(screen.getByRole('list', { name: 'Archived plans' })).getByRole('heading', { name: 'Push' })).toBeInTheDocument();

      await planAction('Push', 'Use Push again');
      expect(readPlans()[0].archived).toBe(false);
    });
  });

  describe('language', () => {
    it('switches the app to German and loads German exercise names', async () => {
      await renderApp('/settings');

      await userEvent.click(screen.getByRole('button', { name: /^Language/ }));
      await userEvent.click(screen.getByRole('radio', { name: 'Deutsch' }));
      expect(localStorage.getItem('language')).toBe('"de"');

      await userEvent.click(screen.getByRole('link', { name: 'Übungen' }));
      // The exercise pages load on demand; wait for them instead of expecting them at once.
      await userEvent.click(await screen.findByRole('link', { name: 'Brust' }, pageLoad));
      await userEvent.click(await screen.findByRole('link', { name: 'Langhantel-Bankdrücken' }, pageLoad));
      // The exercise page loads the German execution on demand.
      expect(await screen.findByRole('heading', { level: 1, name: 'Langhantel-Bankdrücken' }, pageLoad)).toBeInTheDocument();
      // Steps show a short first clause; the full text opens on tap.
      const [firstStep] = await within(screen.getByRole('region', { name: 'Ausführung' })).findAllByRole('button');
      await userEvent.click(firstStep);
      expect(
        await screen.findByText(/Rücken auf der Bank, Füße fest am Boden/)
      ).toBeInTheDocument();

      expect(
        screen.getByRole('link', { name: 'Pläne' })
      ).toBeInTheDocument();
      expect(document.documentElement.lang).toBe('de');
    }, 30000);
  });

  describe('older versions', () => {
    it('takes over plans saved under the old storage key', async () => {
      localStorage.setItem(LEGACY_STORAGE_KEY, JSON.stringify(savedPlans));
      await renderApp('/plans');

      expect(screen.getByRole('heading', { name: 'Push' })).toBeInTheDocument();
      await planAction('Push', 'Delete workout plan Push');
      expect(readPlans().map(plan => plan.id)).toEqual(['plan2']);
    });

    it.each([
      ['/home', 'link', 'Chest'],
      ['/Workoutplans', 'button', /^new plan$/i],
      ['/Create_Plan', 'button', /empty plan/i],
    ])('redirects %s to the new page', async (path, role, name) => {
      await renderApp(path);
      // A redirect loads the target page afterwards, so wait for it.
      expect(await screen.findByRole(role, { name }, pageLoad)).toBeInTheDocument();
    });

    it('opens a muscle group directly by its address', async () => {
      await renderApp('/exercises/chest');
      expect(screen.getByRole('link', { name: 'Barbell bench press' })).toBeInTheDocument();
    });

    it('sends unknown addresses to a sensible page', async () => {
      await renderApp('/exercises/tail');
      expect(screen.getAllByRole('link', { name: 'Chest' })).toHaveLength(1);
    });
  });
});
