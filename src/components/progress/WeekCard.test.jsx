import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import WeekCard, { dayStates } from './WeekCard';
import { calendarMonth } from '../../utils/analysis/calendar';
import { renderWithProviders } from '../../test-utils';

// Friday of week 46; the plan trains on Monday and Wednesday.
const TODAY = '2026-11-13';
const plan = {
  id: 'p1',
  schemaVersion: 4,
  nameOfWorkout: 'Push',
  description: '',
  schedule: { type: 'weekdays', startDate: '2026-11-01' },
  days: [
    { id: 'mon', name: 'Upper', weekday: 'monday', weekdays: ['monday'], entries: [] },
    { id: 'wed', name: 'Lower', weekday: 'wednesday', weekdays: ['wednesday'], entries: [] },
  ],
};
const training = (id, date, dayId = null) => ({
  id,
  schemaVersion: 2,
  date,
  status: 'done',
  plan: dayId ? { planId: 'p1', planName: 'Push', dayId, dayName: 'Day', weekday: 'monday', weekdays: ['monday'] } : null,
  note: '',
  exercises: [
    {
      id: `e-${id}`,
      exerciseId: null,
      exercise: 'Bench',
      muscle: 'chest',
      plannedEntryId: null,
      plannedWorkingSets: 0,
      skipped: false,
      restSeconds: null,
      perSide: false,
      sets: [
        { id: `s1-${id}`, type: 'working', planned: null, weight: 50, reps: 8, seconds: null, completedAt: `${date}T10:00:00.000Z` },
        { id: `s2-${id}`, type: 'working', planned: null, weight: 50, reps: 8, seconds: null, completedAt: `${date}T10:05:00.000Z` },
      ],
    },
  ],
  startedAt: `${date}T09:30:00.000Z`,
  finishedAt: `${date}T10:15:00.000Z`,
  createdAt: `${date}T09:30:00.000Z`,
  updatedAt: `${date}T10:15:00.000Z`,
});
const activity = { id: 'a1', date: '2026-11-10', kind: 'activity', status: 'done', exercises: [], createdAt: '2026-11-10T09:00:00.000Z' };

function renderCard(workouts, { plans = [plan], today = TODAY, language = 'en' } = {}) {
  renderWithProviders(<WeekCard plans={plans} workouts={workouts} today={today} />, { language });
  return screen.getByRole('region', { name: language === 'de' ? 'Deine Woche' : 'Your week' });
}

describe('WeekCard (E152)', () => {
  it('shows what is still to do and the stairs to the goal', () => {
    const card = renderCard([training('w1', '2026-11-09', 'mon')]);
    expect(within(card).getByText('1 workout')).toBeInTheDocument();
    expect(within(card).getByRole('img', { name: '1 of 2 workouts' })).toBeInTheDocument();
  });

  it('uses the plural for several open trainings', () => {
    const card = renderCard([]);
    expect(within(card).getByText('2 workouts')).toBeInTheDocument();
  });

  it('says the weekly goal is reached', () => {
    const card = renderCard([training('w1', '2026-11-09', 'mon'), training('w2', '2026-11-11', 'wed')]);
    expect(within(card).getByText('Weekly goal reached')).toBeInTheDocument();
    expect(within(card).queryByText(/to go/)).not.toBeInTheDocument();
  });

  it('shows the trainings of the week without a plan and without stairs', () => {
    const card = renderCard([training('w1', '2026-11-09')], { plans: [] });
    expect(within(card).getByText('This week')).toBeInTheDocument();
    expect(within(card).getByText('1 workout')).toBeInTheDocument();
    expect(within(card).queryByRole('img')).not.toBeInTheDocument();
  });

  it('marks each day as trained, missed, rest or planned, and today', () => {
    const card = renderCard([training('w1', '2026-11-09', 'mon'), activity]);
    const days = within(card).getAllByRole('button');
    expect(days).toHaveLength(7);
    expect(days[0]).toHaveAccessibleName('Monday: trained');
    // Health activities count as trained.
    expect(days[1]).toHaveAccessibleName('Tuesday: trained');
    // Planned Wednesday is past and not trained.
    expect(days[2]).toHaveAccessibleName('Wednesday: missed');
    expect(days[3]).toHaveAccessibleName('Thursday: rest day');
    expect(days[4]).toHaveAccessibleName('Friday: rest day, today');
  });

  it('marks a planned day that is still ahead', () => {
    const card = renderCard([], { today: '2026-11-10' });
    const days = within(card).getAllByRole('button');
    expect(days[0]).toHaveAccessibleName('Monday: missed');
    expect(days[2]).toHaveAccessibleName('Wednesday: planned');
    expect(days[1]).toHaveAccessibleName('Tuesday: rest day, today');
  });

  it('agrees with the calendar on every day of the running week', () => {
    const workouts = [training('w1', '2026-11-09', 'mon')];
    const states = dayStates([plan], workouts, TODAY);
    const calendarDays = calendarMonth([plan], workouts, '2026-11', TODAY).flatMap(week => week.days);
    for (const day of states) {
      const status = calendarDays.find(item => item.date === day.date).status;
      const expected = { onPlan: 'done', deviated: 'done', other: 'done', missed: 'missed', planned: 'planned', rest: 'rest' }[status];
      expect(day.state).toBe(expected);
    }
    expect(states[2].state).toBe('missed');
  });

  it('shows the info of the tapped day, today first', async () => {
    const card = renderCard([training('w1', '2026-11-09', 'mon')]);
    const info = within(card).getByText('Rest day').closest('p');
    expect(info).toHaveAttribute('aria-live', 'polite');
    const days = within(card).getAllByRole('button');
    expect(days[4]).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(days[0]);
    expect(days[0]).toHaveAttribute('aria-pressed', 'true');
    expect(info).toHaveTextContent('Day · 2 sets');
    await userEvent.click(days[2]);
    expect(info).toHaveTextContent('Missed · Lower');
  });

  it('names a planned day that is still ahead', async () => {
    const card = renderCard([], { today: '2026-11-10' });
    await userEvent.click(within(card).getAllByRole('button')[2]);
    expect(within(card).getByText('Planned · Lower')).toBeInTheDocument();
  });

  it('counts sets and muscle groups of the week', async () => {
    const card = renderCard([training('w1', '2026-11-09', 'mon')]);
    // The group count appears once the catalog-based muscle load is loaded on demand.
    expect(await within(card).findByText('2 sets · 1 of 6 muscle groups')).toBeInTheDocument();
  });

  it('speaks German', () => {
    const card = renderCard([training('w1', '2026-11-09', 'mon')], { language: 'de' });
    expect(within(card).getByText('Noch')).toBeInTheDocument();
    expect(within(card).getByText('1 Training')).toBeInTheDocument();
    expect(within(card).getByRole('img', { name: '1 von 2 Trainings' })).toBeInTheDocument();
    expect(within(card).getAllByRole('button')[0]).toHaveAccessibleName('Montag: trainiert');
  });
});
