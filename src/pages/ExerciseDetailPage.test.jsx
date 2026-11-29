import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import ExerciseDetailPage from './ExerciseDetailPage';
import ExerciseSearch from '../components/exercises/ExerciseSearch';
import { renderWithProviders } from '../test-utils';
import { routes } from '../routes';

describe('ExerciseSearch', () => {
  it('finds exercises by name and links to them', async () => {
    renderWithProviders(<ExerciseSearch />);
    expect(screen.queryByRole('list', { name: 'Search results' })).not.toBeInTheDocument();

    await userEvent.type(screen.getByLabelText('Search'), 'barbell back squat');
    const results = within(screen.getByRole('list', { name: 'Search results' }));
    expect(results.getByRole('link', { name: 'Barbell back squat' })).toHaveAttribute(
      'href',
      routes.exerciseDetail('barbell_squat')
    );
    expect(screen.getByRole('status')).toHaveTextContent(/found/);
  });
});

describe('ExerciseSearch filters', () => {
  it('lists bodyweight yoga exercises from the filter chips alone and resets them', async () => {
    renderWithProviders(<ExerciseSearch />);
    const group = name => within(screen.getByRole('group', { name }));
    await userEvent.click(group('Equipment').getByRole('button', { name: /^Bodyweight \d+$/ }));
    await userEvent.click(group('Kind').getByRole('button', { name: /^Yoga \d+$/ }));
    const rows = within(screen.getByRole('list', { name: 'Search results' })).getAllByRole('link');
    expect(rows.length).toBeGreaterThan(3);
    expect(screen.getByRole('status')).toHaveTextContent(`${rows.length} exercises found`);

    await userEvent.click(screen.getByRole('button', { name: 'Reset filters' }));
    expect(screen.queryByRole('list', { name: 'Search results' })).not.toBeInTheDocument();
  });
});

describe('ExerciseDetailPage', () => {
  it('shows execution as numbered steps, muscle roles and equipment', async () => {
    renderWithProviders(
      <Routes>
        <Route path="/exercises/detail/:exerciseId" element={<ExerciseDetailPage />} />
      </Routes>,
      { route: routes.exerciseDetail('barbell_squat') }
    );

    expect(screen.getByRole('heading', { level: 1, name: 'Barbell back squat' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'No image available' })).toBeInTheDocument();
    const execution = within(screen.getByRole('region', { name: 'Execution' }));
    expect((await execution.findAllByRole('listitem')).length).toBeGreaterThan(2);
    expect(within(screen.getByRole('region', { name: 'Muscle roles' })).getByText('Primary (counts 1 set)')).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Equipment' })).toHaveTextContent(/Barbell/);
    expect(screen.getByRole('link', { name: 'Your progress' })).toHaveAttribute('href', routes.exerciseAnalysis('barbell_squat'));
    expect(screen.getByRole('link', { name: 'Back to the list' })).toHaveAttribute('href', routes.muscleGroup('legs'));
  });

  it('shows the longest exercise name in full in the heading', () => {
    renderWithProviders(
      <Routes>
        <Route path="/exercises/detail/:exerciseId" element={<ExerciseDetailPage />} />
      </Routes>,
      { route: routes.exerciseDetail('half_kneeling_hip_flexor_overhead_reach') }
    );
    const heading = screen.getByRole('heading', { level: 1 });
    expect(heading).toHaveTextContent('Half-kneeling hip flexor stretch with overhead reach');
  });

  it('says so for an unknown exercise', () => {
    renderWithProviders(<ExerciseDetailPage exerciseId="nope" />);
    expect(screen.getByRole('alert')).toHaveTextContent('This exercise does not exist.');
  });
});
