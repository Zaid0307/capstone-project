import { screen, waitFor } from '@testing-library/react';
import App from './App';
import { AuthProvider, useAuth } from './auth/AuthContext';
import { renderWithProviders } from './test-utils';
import { routes } from './routes';

// Routes of the muscle map and the exercise page: the exercise page is open to
// everyone, the muscle map (an analysis) only with an account.

const pageLoad = { timeout: 10000 };

function fakeClient(session) {
  return {
    auth: {
      getSession: () => Promise.resolve({ data: { session } }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
    },
  };
}

// In the app, AuthGate shows the pages only once the session is known.
function WhenReady({ children }) {
  return useAuth().isReady ? children : null;
}

async function renderAs(session, route) {
  renderWithProviders(
    <AuthProvider client={fakeClient(session)}>
      <WhenReady>
        <App />
      </WhenReady>
    </AuthProvider>,
    { route }
  );
  await waitFor(() => expect(screen.queryByText('Loading …')).not.toBeInTheDocument(), pageLoad);
}

const signedIn = { user: { id: 'u1', email: 'a@example.com' } };

describe('routes of the muscle map and the exercise page', () => {
  beforeEach(() => localStorage.clear());

  it('shows a guest the exercise page', async () => {
    await renderAs(null, routes.exerciseDetail('barbell_squat'));
    expect(await screen.findByRole('heading', { level: 1, name: 'Barbell back squat' }, pageLoad)).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Execution' })).toBeInTheDocument();
  });

  it('sends a guest from the muscle map to the account page', async () => {
    await renderAs(null, routes.muscleMap);
    await waitFor(() => expect(screen.queryByRole('heading', { level: 1, name: 'Muscle map' })).not.toBeInTheDocument(), pageLoad);
    expect(screen.queryByRole('button', { name: 'Groups' })).not.toBeInTheDocument();
  });

  it('shows signed-in users the muscle map', async () => {
    await renderAs(signedIn, routes.muscleMap);
    expect(await screen.findByRole('heading', { level: 1, name: 'Muscle map' }, pageLoad)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Groups' })).toBeInTheDocument();
  });
});
