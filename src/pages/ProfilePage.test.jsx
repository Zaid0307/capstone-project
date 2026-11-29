import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ProfilePage from './ProfilePage';
import { renderWithProviders } from '../test-utils';

describe('ProfilePage', () => {
  beforeEach(() => window.localStorage.clear());

  it('saves the display name and uses it for the initial', async () => {
    renderWithProviders(<ProfilePage />, { language: 'de' });
    expect(screen.getByRole('heading', { level: 1, name: 'Dein Profil' })).toBeInTheDocument();

    await userEvent.type(screen.getByLabelText('Dein Name'), '  Alex  {Enter}');
    expect(JSON.parse(window.localStorage.getItem('displayName'))).toBe('Alex');
    expect(screen.getByLabelText('Dein Name')).toHaveValue('Alex');
    expect(screen.getByText('Name gespeichert.')).toBeInTheDocument();
    // The profile button at the top right shows the initial of the name.
    expect(screen.getByRole('button', { name: 'Profil und Einstellungen' })).toHaveTextContent('A');
  });

  it('links to account and settings and removes the picture', async () => {
    window.localStorage.setItem('avatar', JSON.stringify('data:image/jpeg;base64,/9j/AAAA'));
    renderWithProviders(<ProfilePage />, { language: 'de' });
    expect(screen.getByRole('link', { name: /Konto/ })).toHaveAttribute('href', '/account');
    expect(screen.getByRole('link', { name: /Einstellungen/ })).toHaveAttribute('href', '/settings');
    await userEvent.click(screen.getByRole('button', { name: 'Bild entfernen' }));
    expect(screen.getByRole('button', { name: 'Profilbild auswählen' })).toBeInTheDocument();
  });
});
