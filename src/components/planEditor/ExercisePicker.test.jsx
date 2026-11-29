import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ExercisePicker from './ExercisePicker';
import { renderWithProviders } from '../../test-utils';

const resultRows = () => within(screen.getByRole('list', { name: 'Exercises' })).getAllByRole('listitem');

describe('ExercisePicker', () => {
  beforeEach(() => window.localStorage.clear());

  it('shows the results in pages of 40 and starts again when the filters change', async () => {
    renderWithProviders(<ExercisePicker onAdd={() => {}} onClose={() => {}} />);
    expect(resultRows()).toHaveLength(40);

    await userEvent.click(screen.getByRole('button', { name: /^Show 40 more/ }));
    expect(resultRows()).toHaveLength(80);

    await userEvent.type(screen.getByLabelText('Search'), 'curl');
    expect(resultRows().length).toBeLessThanOrEqual(40);
    expect(screen.getByRole('button', { name: 'Select Hammer curl' })).toBeInTheDocument();
  });
});
