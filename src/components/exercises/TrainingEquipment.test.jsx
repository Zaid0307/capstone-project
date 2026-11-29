import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ExerciseSearch from './ExerciseSearch';
import TrainingEquipmentSettings from './TrainingEquipmentSettings';
import {
  availableFromSetting,
  normalizeTrainingEquipment,
  resetTrainingEquipmentSync,
  withPlace,
  withToggled,
} from './useTrainingEquipment';
import { AuthProvider } from '../../auth/AuthContext';
import { renderWithProviders } from '../../test-utils';

describe('training equipment setting', () => {
  it('keeps only known equipment and knows what to filter by', () => {
    expect(normalizeTrainingEquipment({ place: 'home', equipment: ['dumbbells', 'unicorn'] })).toEqual({
      place: 'home',
      equipment: ['dumbbells'],
    });
    expect(normalizeTrainingEquipment({ place: 'moon' })).toBeNull();
    expect(availableFromSetting({ place: 'gym', equipment: [] })).toBeNull();
    expect(availableFromSetting(null)).toBeNull();
    expect(withPlace(null, 'home').equipment).toContain('dumbbells');
    expect(withToggled({ place: 'custom', equipment: [] }, 'kettlebell').equipment).toEqual(['kettlebell']);
  });
});

describe('TrainingEquipmentSettings and the exercise library', () => {
  beforeEach(() => {
    localStorage.clear();
    resetTrainingEquipmentSync();
  });

  it('preselects the own equipment in the library, which can be switched off', async () => {
    renderWithProviders(
      <>
        <TrainingEquipmentSettings />
        <ExerciseSearch />
      </>
    );
    expect(screen.queryByRole('checkbox', { name: /^Only exercises for my equipment/ })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('radio', { name: 'Home' }));
    const onlyMine = screen.getByRole('checkbox', { name: /^Only exercises for my equipment/ });
    expect(onlyMine).toBeChecked();
    await userEvent.type(screen.getByLabelText('Search'), 'barbell back squat');
    expect(screen.queryByRole('link', { name: 'Barbell back squat' })).not.toBeInTheDocument();
    await userEvent.click(onlyMine);
    expect(screen.getByRole('link', { name: 'Barbell back squat' })).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem('trainingEquipment')).place).toBe('home');

    await userEvent.click(screen.getByRole('button', { name: 'Do not use my equipment' }));
    expect(screen.queryByRole('checkbox', { name: /^Only exercises for my equipment/ })).not.toBeInTheDocument();
  });

  it('takes over the equipment stored in the account and saves changes there', async () => {
    const updates = [];
    const client = {
      auth: {
        getSession: () => Promise.resolve({ data: { session: { user: { id: 'u1', email: 'a@example.com' } } } }),
        onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
      },
      from: () => ({
        select: () => ({
          eq: () => ({
            single: () => Promise.resolve({ data: { training_equipment: { place: 'custom', equipment: ['kettlebell'] } }, error: null }),
          }),
        }),
        update: value => ({
          eq: () => {
            updates.push(value);
            return Promise.resolve({ error: null });
          },
        }),
      }),
    };
    renderWithProviders(
      <AuthProvider client={client}>
        <TrainingEquipmentSettings />
      </AuthProvider>
    );
    await waitFor(() => expect(screen.getByRole('radio', { name: 'Own list' })).toBeChecked());
    await userEvent.click(screen.getByText(/^Your equipment \(1 chosen\)/));
    const kettlebell = screen.getByRole('checkbox', { name: 'Kettlebell' });
    expect(kettlebell).toBeChecked();
    await userEvent.click(within(screen.getByRole('group', { name: 'Free weights' })).getByRole('checkbox', { name: 'Dumbbells' }));
    expect(updates.at(-1).training_equipment.equipment).toEqual(['kettlebell', 'dumbbells']);
  });
});
