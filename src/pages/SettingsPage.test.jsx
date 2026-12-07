import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SettingsPage from './SettingsPage';
import { renderWithProviders } from '../test-utils';

describe('SettingsPage, your data', () => {
  beforeEach(() => localStorage.clear());

  it('deletes the training data only after a second confirmation', async () => {
    localStorage.setItem('workoutPlans', JSON.stringify([{ id: 'p1' }]));
    localStorage.setItem('workoutLog', JSON.stringify([{ id: 'w1' }]));
    const onDataCleared = vi.fn();
    renderWithProviders(<SettingsPage onDataCleared={onDataCleared} />);

    await userEvent.click(screen.getByRole('button', { name: 'Your data' }));
    await userEvent.click(screen.getByRole('button', { name: 'Delete training data' }));
    await userEvent.click(screen.getByRole('button', { name: 'Keep my data' }));
    expect(localStorage.getItem('workoutLog')).not.toBeNull();

    await userEvent.click(screen.getByRole('button', { name: 'Delete training data' }));
    expect(screen.getByRole('alertdialog', { name: 'Really delete all plans and diary entries?' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Delete for good' }));

    expect(localStorage.getItem('workoutPlans')).toBeNull();
    expect(localStorage.getItem('workoutLog')).toBeNull();
    expect(onDataCleared).toHaveBeenCalled();
  });

  it('offers the export as a file', async () => {
    const createObjectURL = vi.fn(() => 'blob:export');
    URL.createObjectURL = createObjectURL;
    URL.revokeObjectURL = vi.fn();
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    renderWithProviders(<SettingsPage />);

    await userEvent.click(screen.getByRole('button', { name: 'Your data' }));
    await userEvent.click(screen.getByRole('button', { name: 'Export my data' }));
    expect(createObjectURL).toHaveBeenCalled();
    expect(click).toHaveBeenCalled();
    click.mockRestore();
  });
});

describe('SettingsPage, rows with choices (E162)', () => {
  beforeEach(() => localStorage.clear());

  it('shows each setting as a row with its value and opens the choice on tap', async () => {
    renderWithProviders(<SettingsPage />);
    const row = screen.getByRole('button', { name: /^Language/ });
    expect(row).toHaveAttribute('aria-expanded', 'false');
    expect(row).toHaveAccessibleName(/English/);
    expect(screen.queryByRole('radio', { name: 'Deutsch' })).not.toBeInTheDocument();

    await userEvent.click(row);
    expect(row).toHaveAttribute('aria-expanded', 'true');
    await userEvent.click(screen.getByRole('radio', { name: 'Deutsch' }));

    // The app switched; the row now names the language in German.
    expect(localStorage.getItem('language')).toBe('"de"');
    expect(screen.getByRole('button', { name: /^Sprache/ })).toHaveAccessibleName(/Deutsch/);
  });

  it('chooses the theme and an accent color from the rows', async () => {
    renderWithProviders(<SettingsPage />);
    await userEvent.click(screen.getByRole('button', { name: /^Theme/ }));
    await userEvent.click(screen.getByRole('radio', { name: 'Light' }));
    expect(screen.getByRole('button', { name: /^Theme/ })).toHaveAccessibleName(/Light/);

    await userEvent.click(screen.getByRole('button', { name: /^Accent/ }));
    await userEvent.click(screen.getByRole('radio', { name: 'Blue' }));
    expect(screen.getByRole('radio', { name: 'Blue' })).toBeChecked();
    // The long explanation is behind the info plate.
    expect(screen.queryByText(/adjusted automatically/)).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Explanation' }));
    expect(screen.getByText(/adjusted automatically/)).toBeInTheDocument();
  });

  it('chooses how the plan view shows the progress per exercise and remembers it', async () => {
    renderWithProviders(<SettingsPage />);
    await userEvent.click(screen.getByRole('button', { name: /Progress per exercise/ }));
    expect(screen.getByRole('radio', { name: 'Fill row' })).toBeChecked();

    await userEvent.click(screen.getByRole('radio', { name: 'Set bars' }));
    expect(screen.getByRole('radio', { name: 'Set bars' })).toBeChecked();
    expect(JSON.parse(localStorage.getItem('progressStyle'))).toBe('bars');
  });
});
