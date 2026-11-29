import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import AvatarSettings from './AvatarSettings';
import { renderWithProviders } from '../test-utils';

describe('AvatarSettings', () => {
  beforeEach(() => window.localStorage.clear());

  it('refuses files that are not pictures', async () => {
    renderWithProviders(<AvatarSettings />);
    const input = screen.getByLabelText('Choose picture', { selector: 'input' });
    await userEvent.upload(input, new File(['hello'], 'notes.txt', { type: 'text/plain' }), { applyAccept: false });
    expect(await screen.findByRole('alert')).toHaveTextContent('This file is not a picture.');
  });

  it('removes the picture', async () => {
    window.localStorage.setItem('avatar', JSON.stringify('data:image/jpeg;base64,/9j/AAAA'));
    renderWithProviders(<AvatarSettings />);
    await userEvent.click(screen.getByRole('button', { name: 'Remove picture' }));
    expect(window.localStorage.getItem('avatar')).toBe('null');
    expect(screen.getByRole('button', { name: 'Choose picture' })).toBeInTheDocument();
  });
});
