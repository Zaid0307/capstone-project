import { screen, waitFor } from '@testing-library/react';
import { expect } from 'vitest';
import userEvent from '@testing-library/user-event';
import App from '../App';
import { renderWithProviders } from '../test-utils';
import { STORAGE_KEY } from '../storage/localPlanStore';

// Shared helpers of the App click-through tests (split from App.test.jsx, E170).

export const savedPlans = [
  {
    id: 'plan1',
    nameOfWorkout: 'Push',
    description: 'Chest and arms',
    days: [
      {
        id: 'p1-mon',
        day: 'monday',
        muscles: [
          {
            id: 'm1',
            name: 'chest',
            exercises: [
              {
                id: 'e1',
                muscle: 'chest',
                exercise: 'Bench Press',
                weight: '60',
                repetitions: '8',
                sets: '4',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'plan2',
    nameOfWorkout: 'Legacy',
    description: '',
    // Saved by an older version: click order, no muscles on a day,
    // capitalised muscle names.
    days: [
      { id: 'p2-fri', day: 'friday' },
      {
        id: 'p2-tue',
        day: 'tuesday',
        muscles: [{ name: 'Stomach', exercises: [{ exercise: 'Crunch' }] }],
      },
    ],
  },
];

// The pages are loaded on demand in the app; load their code once up front so
// that switching pages in the tests does not wait for the module transform.
// Call this from a beforeAll in every test file that renders the app.
export async function preloadPages() {
  const pages = import.meta.glob('../pages/*Page.jsx');
  await Promise.all(Object.values(pages).map(load => load()));
}

// Opening a page that has not been shown yet waits for its code.
// Pages load on demand (lazy routes, German exercise details); under a parallel
// full run 5 s was too tight, so wait longer. The assertions stay the same.
export const pageLoad = { timeout: 12000 };

export async function renderApp(route) {
  renderWithProviders(<App />, { route });
  // Most pages are loaded on demand; wait until the page is there.
  await waitFor(() => expect(screen.queryByText('Loading …')).not.toBeInTheDocument(), pageLoad);
}

// Edit, duplicate, archive and delete sit in the ⋮ menu of a plan card.
export async function planAction(planName, action) {
  await userEvent.click(screen.getByRole('button', { name: `More actions for ${planName}` }));
  await userEvent.click(screen.getByRole('button', { name: action }));
}

export function savePlans(plans) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(plans));
}

export function readPlans() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY));
}
