import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import ProfileMenu from './ProfileMenu';
import { AuthProvider } from '../../auth/AuthContext';
import { renderWithProviders } from '../../test-utils';

function fakeClient(session) {
  const client = {
    signedOut: false,
    auth: {
      getSession: () => Promise.resolve({ data: { session } }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
      signOut: () => {
        client.signedOut = true;
        return Promise.resolve({ error: null });
      },
    },
  };
  return client;
}

function renderMenu(client) {
  return renderWithProviders(
    <AuthProvider client={client}>
      <ProfileMenu />
      <Routes>
        <Route path="/" element={<p>Start</p>} />
        <Route path="/settings" element={<p>Settings page</p>} />
        <Route path="/help" element={<p>Help page</p>} />
      </Routes>
    </AuthProvider>
  );
}

describe('ProfileMenu', () => {
  it('opens with the keyboard, moves with the arrows and closes with Escape', async () => {
    renderMenu(fakeClient({ user: { id: 'u1', email: 'tester@example.com' } }));
    const button = await screen.findByRole('button', { name: 'Profile and settings' });
    expect(button).toHaveAttribute('aria-expanded', 'false');

    button.focus();
    await userEvent.keyboard('{Enter}');
    expect(button).toHaveAttribute('aria-expanded', 'true');
    const items = screen.getAllByRole('menuitem');
    expect(items.map(item => item.textContent)).toEqual([
      'Edit profile',
      'Appearance & colours',
      'Training settings',
      'Progress',
      'Privacy notice',
      'Account',
      'Help for testers',
      'Sign out',
    ]);
    expect(items[0]).toHaveFocus();
    expect(screen.getByRole('menu')).toHaveTextContent('tester');
    expect(screen.getByRole('menu')).toHaveTextContent('Your GetFit profile');

    await userEvent.keyboard('{ArrowDown}');
    expect(items[1]).toHaveFocus();
    await userEvent.keyboard('{ArrowUp}{ArrowUp}');
    expect(items[7]).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('menu')).toBeNull();
    expect(button).toHaveFocus();
  });

  it('opens the settings and the help page', async () => {
    renderMenu(fakeClient(null));
    await userEvent.click(await screen.findByRole('button', { name: 'Profile and settings' }));
    expect(screen.getAllByRole('menuitem').map(item => item.textContent)).toEqual([
      'Sign in',
      'Appearance & colours',
      'Training settings',
      'Privacy notice',
      'Account',
      'Help for testers',
    ]);
    await userEvent.click(screen.getByRole('menuitem', { name: 'Help for testers' }));
    expect(screen.getByText('Help page')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Profile and settings' }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Training settings' }));
    expect(screen.getByText('Settings page')).toBeInTheDocument();
  });

  it('signs out from the menu', async () => {
    const client = fakeClient({ user: { id: 'u1', email: 'tester@example.com' } });
    renderMenu(client);
    await userEvent.click(await screen.findByRole('button', { name: 'Profile and settings' }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Sign out' }));
    expect(client.signedOut).toBe(true);
  });
});
