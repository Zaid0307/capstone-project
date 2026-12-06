import { cleanup, fireEvent, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { templateById, templateToPlan } from '../data/planTemplates';
import {
  pageLoad,
  preloadPages,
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

  describe('training diary', () => {
    const readWorkouts = () => JSON.parse(localStorage.getItem('workoutLog'));
    // Opens the dialog for a missed training and confirms it, optionally with a reason.
    async function recordMissed(reason) {
      await userEvent.click(screen.getByRole('button', { name: 'Record as missed' }));
      const dialog = within(screen.getByRole('dialog', { name: 'Record training as missed' }));
      if (reason) await userEvent.click(dialog.getByRole('button', { name: reason }));
      await userEvent.click(dialog.getByRole('button', { name: 'Record as missed' }));
    }

    it('starts a training from a plan, logs sets and keeps the entry', async () => {
      savePlans(savedPlans);
      await renderApp('/plans');

      await userEvent.click(screen.getByRole('button', { name: 'Train with Push' }));
      expect(await screen.findByLabelText('Plan', {}, pageLoad)).toHaveDisplayValue('Push');
      fireEvent.change(screen.getByLabelText('Date'), { target: { value: '2026-11-16' } });
      await userEvent.click(screen.getByRole('button', { name: 'Start training' }));

      expect(await screen.findByRole('heading', { level: 1, name: 'Training' }, pageLoad)).toBeInTheDocument();
      expect(screen.getByText(/^Push · Monday · Exercise 1 of \d+$/)).toBeInTheDocument();
      // The current set is a compact row; tapping it opens its fields.
      await userEvent.click(screen.getByRole('button', { name: /^Set 1 ·/ }));
      await userEvent.clear(screen.getByLabelText('Set 1: kg'));
      await userEvent.type(screen.getByLabelText('Set 1: kg'), '62.5');
      // A set counts as done as soon as its repetitions are entered; no extra button.
      await userEvent.type(screen.getByLabelText('Set 1: Reps'), '8');
      expect(screen.getByText('1 of 4 sets')).toBeInTheDocument();
      await userEvent.click(screen.getByRole('button', { name: 'Finish training' }));
      // Open planned sets: finishing asks first.
      await userEvent.click(
        within(screen.getByRole('alertdialog', { name: 'Finish the training?' })).getByRole('button', {
          name: 'Finish anyway',
        })
      );

      // The summary after finishing.
      expect(await screen.findByRole('heading', { level: 1, name: 'Well done' }, pageLoad)).toBeInTheDocument();
      expect(screen.getByText('Plan followed 25 %')).toBeInTheDocument();
      expect(screen.getByText('Bench Press: 3 sets fewer')).toBeInTheDocument();
      expect(readWorkouts()[0].finishedAt).toEqual(expect.any(String));
      await userEvent.click(screen.getByRole('button', { name: 'Done' }));
      expect(screen.getByRole('heading', { level: 1, name: 'Today' })).toBeInTheDocument();
      await userEvent.click(screen.getByRole('link', { name: 'All diary entries' }));

      expect(await screen.findByRole('link', { name: 'Push · Monday' }, pageLoad)).toBeInTheDocument();
      expect(screen.getByText(/Trained · 1 of 4 sets · 500 kg · Plan followed 25 %/)).toBeInTheDocument();
      const [workout] = readWorkouts();
      expect(workout).toMatchObject({ schemaVersion: 2, date: '2026-11-16', status: 'done', plan: { planId: 'plan1' } });
      expect(workout.exercises[0].sets[0]).toMatchObject({ weight: 62.5, reps: 8, completedAt: expect.any(String) });

      // Entries stay editable.
      await userEvent.click(screen.getByRole('link', { name: 'Push · Monday' }));
      expect(screen.getByLabelText('Set 1: Reps')).toHaveValue(8);
      // A long flow through five pages: more time when the whole suite runs in parallel.
    }, 30000);

    it('brings a running training back unchanged after reloading the page', async () => {
      savePlans(savedPlans);
      await renderApp('/diary?plan=plan1');
      fireEvent.change(screen.getByLabelText('Date'), { target: { value: '2026-11-16' } });
      await userEvent.click(screen.getByRole('button', { name: 'Start training' }));
      expect(await screen.findByText('0 of 4 sets', {}, pageLoad)).toBeInTheDocument();
      await userEvent.click(screen.getByRole('button', { name: /^Set 1 ·/ }));
      await userEvent.type(screen.getByLabelText('Set 1: kg'), '60');
      await userEvent.type(screen.getByLabelText('Set 1: Reps'), '8');
      const [workout] = readWorkouts();

      // Reload (or close the tab and open it again): everything comes from the storage.
      cleanup();
      await renderApp(`/diary/${workout.id}`);
      expect(await screen.findByText('1 of 4 sets', {}, pageLoad)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Set 1 · 8 reps · Confirmed · 60 kg' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /^Confirm set/ })).toBeInTheDocument();
      expect(readWorkouts()).toHaveLength(1);
      expect(readWorkouts()[0].finishedAt).toBeNull();
    });

    it('always starts with choosing the plan', async () => {
      savePlans(savedPlans);
      await renderApp('/diary');

      expect(screen.getByLabelText('Plan')).toHaveValue('');
      expect(screen.getByRole('button', { name: 'Start training' })).toBeDisabled();
      await userEvent.selectOptions(screen.getByLabelText('Plan'), 'plan2');
      expect(screen.getByRole('button', { name: 'Start training' })).toBeEnabled();
      expect(within(screen.getByLabelText('Training day')).getAllByRole('option').map(option => option.textContent)).toEqual([
        'Tuesday',
        'Friday',
      ]);
    });

    it('logs one-arm exercises per side and removes sets that were not done', async () => {
      const plan = templateToPlan(templateById('hypertrophy_fullbody_3'), 'en');
      savePlans([plan]);
      await renderApp(`/diary?plan=${plan.id}`);
      fireEvent.change(screen.getByLabelText('Date'), { target: { value: '2026-11-16' } });
      await userEvent.click(screen.getByRole('button', { name: 'Start training' }));

      const row = plan.days[0].entries.find(entry => entry.exerciseId === 'one_arm_dumbbell_row');
      expect(row).toBeDefined();
      // An upcoming exercise is a compact row; tapping it shows its sets, tapping a set its fields.
      await userEvent.click(await screen.findByRole('button', { name: 'Show sets: One-arm dumbbell row' }, pageLoad));
      const card = within(screen.getByRole('heading', { name: 'One-arm dumbbell row' }).closest('li'));
      await userEvent.click(card.getByRole('button', { name: /^Set 1 ·/ }));
      await userEvent.type(card.getByLabelText('Set 1 left: Reps'), '12');
      await userEvent.type(card.getByLabelText('Set 1 right: Reps'), '10');
      // Typing does not start the rest; "Confirm set" does (it confirms set 1 first).
      await userEvent.click(screen.getByRole('button', { name: /^Confirm set/ }));
      await userEvent.click(screen.getByRole('button', { name: 'Continue' }));
      const sets = within(screen.getByRole('heading', { name: 'One-arm dumbbell row' }).closest('li'));
      await userEvent.click(sets.getByRole('button', { name: /^Set 3 ·/ }));
      await userEvent.click(sets.getByRole('button', { name: 'Remove set 3' }));

      const logged = JSON.parse(localStorage.getItem('workoutLog'))[0].exercises.find(
        exercise => exercise.exerciseId === 'one_arm_dumbbell_row'
      );
      expect(logged.perSide).toBe(true);
      expect(logged.sets).toHaveLength(row.sets.length - 1);
      expect(logged.sets[0].sides.left.reps).toBe(12);
      expect(logged.sets[0].sides.right.reps).toBe(10);
    });

    it('filters entries and week numbers by plan', async () => {
      savePlans(savedPlans);
      await renderApp('/diary?plan=plan1');
      await recordMissed();
      await userEvent.selectOptions(screen.getByLabelText('Plan'), 'plan2');
      await recordMissed();

      expect(screen.getAllByRole('link', { name: /^(Push|Legacy) · / })).toHaveLength(2);
      const filter = within(screen.getByRole('group', { name: 'Show plans' }));
      await userEvent.click(filter.getByRole('button', { name: 'Legacy' }));
      expect(screen.getAllByRole('link', { name: /^(Push|Legacy) · / })).toHaveLength(1);
      expect(screen.getByRole('link', { name: /^Legacy · / })).toBeInTheDocument();
      await userEvent.click(filter.getByRole('button', { name: 'All plans' }));
      expect(screen.getAllByRole('link', { name: /^(Push|Legacy) · / })).toHaveLength(2);
    });

    it('records a missed day and a moved training', async () => {
      savePlans(savedPlans);
      await renderApp('/diary?plan=plan1');

      fireEvent.change(screen.getByLabelText('Date'), { target: { value: '2026-11-17' } });
      expect(screen.getByText(/it will be recorded as moved/)).toBeInTheDocument();
      await recordMissed('Ill');

      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      expect(screen.getByText(/ · Missed · Ill$/)).toBeInTheDocument();
      expect(readWorkouts()[0]).toMatchObject({ status: 'skipped', note: 'Ill', date: '2026-11-17' });

      await userEvent.click(screen.getByRole('button', { name: 'Start training' }));
      expect(screen.getByText('Moved (planned for Monday)')).toBeInTheDocument();
    });

    it('skips an exercise and adds another one during training', async () => {
      savePlans(savedPlans);
      await renderApp('/diary?plan=plan1');

      await userEvent.click(screen.getByRole('button', { name: 'Start training' }));
      await userEvent.click(screen.getByRole('button', { name: 'Skip Bench Press' }));
      await userEvent.click(screen.getByRole('button', { name: 'Add exercise' }));
      await userEvent.type(screen.getByLabelText('Search'), 'push-up');
      await userEvent.click(screen.getByRole('button', { name: 'Select Push-up' }));
      await userEvent.click(screen.getByRole('button', { name: '1 selected · Add' }));

      const [workout] = readWorkouts();
      expect(workout.exercises.map(exercise => [exercise.exercise || exercise.exerciseId, exercise.skipped])).toEqual([
        ['Bench Press', true],
        ['push_up', false],
      ]);
    });

    it('says so when a training cannot be saved', async () => {
      savePlans(savedPlans);
      await renderApp('/diary?plan=plan1');
      const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw new Error('QuotaExceededError');
      });

      await recordMissed();

      expect(await screen.findByRole('alert')).toHaveTextContent('Not saved.');
      setItem.mockRestore();
    });

    it('opens the running training instead of starting a second one and discards an empty one', async () => {
      savePlans(savedPlans);
      await renderApp('/diary?plan=plan1');
      await userEvent.click(screen.getByRole('button', { name: 'Start training' }));
      expect(await screen.findByText('0 of 4 sets', {}, pageLoad)).toBeInTheDocument();
      const title = 'Push · Monday';
      expect(screen.getByText(new RegExp(`^${title} · Exercise 1 of \\d+$`))).toBeInTheDocument();
      // The navigation is hidden while training; "Back" leads to the today page.
      const goToday = () => userEvent.click(screen.getByRole('link', { name: 'Back' }));
      await goToday();

      const banner = within(screen.getByRole('region', { name: 'Training in progress' }));
      expect(banner.getByText(new RegExp(`^${title} · for \\d+ min$`))).toBeInTheDocument();
      // An empty training does not count as a training of this week.
      expect(within(screen.getByRole('region', { name: 'Your week' })).getByText(/^\d+ workouts?$/)).toBeInTheDocument();
      expect(screen.getByRole('img', { name: /^0 of \d+ workouts$/ })).toBeInTheDocument();

      // Starting another plan opens the running training instead.
      await userEvent.click(screen.getByRole('link', { name: 'All diary entries' }));
      await userEvent.selectOptions(screen.getByLabelText('Plan'), 'plan2');
      await userEvent.click(screen.getByRole('button', { name: 'Start training' }));
      expect(await screen.findByText(new RegExp(`^${title} · Exercise 1 of \\d+$`), {}, pageLoad)).toBeInTheDocument();
      expect(readWorkouts()).toHaveLength(1);

      await goToday();
      await userEvent.click(screen.getByRole('link', { name: 'All diary entries' }));
      await userEvent.click(screen.getByRole('button', { name: 'Discard' }));
      expect(readWorkouts()).toEqual([]);
      expect(screen.queryByRole('region', { name: 'Training in progress' })).not.toBeInTheDocument();
    });

    it('deletes an entry and can undo it', async () => {
      savePlans(savedPlans);
      await renderApp('/diary?plan=plan1');

      await recordMissed();
      await userEvent.click(screen.getByRole('button', { name: /^Delete entry of/ }));
      expect(readWorkouts()).toEqual([]);

      await userEvent.click(screen.getByRole('button', { name: 'Undo' }));
      expect(readWorkouts()).toHaveLength(1);
    });
  });
});
