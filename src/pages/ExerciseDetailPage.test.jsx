import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import ExerciseDetailPage from './ExerciseDetailPage';
import ExerciseRowMeta from '../components/exercises/ExerciseRowMeta';
import { exerciseById } from '../data/exerciseLibrary';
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

describe('ExerciseRowMeta', () => {
  it('names the level as accessible text', () => {
    renderWithProviders(<ExerciseRowMeta exercise={exerciseById('barbell_squat')} />, { language: 'de' });
    // Row facts are spoken as visually hidden text (no role="img" in long lists).
    expect(screen.getByText('Niveau: mittel')).toBeInTheDocument();
    expect(screen.getByText('Pause 2:30')).toBeInTheDocument();
  });
});

describe('ExerciseSearch filters', () => {
  it('lists bodyweight yoga exercises from the filter chips alone and resets them', async () => {
    renderWithProviders(<ExerciseSearch />);
    const group = name => within(screen.getByRole('group', { name }));
    await userEvent.click(screen.getByRole('button', { name: 'Filter, 0 active' }));
    await userEvent.click(group('Equipment').getByRole('button', { name: /^Bodyweight \d+$/ }));
    await userEvent.click(group('Kind').getByRole('button', { name: /^Yoga \d+$/ }));
    const rows = within(screen.getByRole('list', { name: 'Search results' })).getAllByRole('link');
    expect(rows.length).toBeGreaterThan(3);
    expect(screen.getByRole('status')).toHaveTextContent(`${rows.length} exercises found`);

    await userEvent.click(screen.getByRole('button', { name: 'Reset all' }));
    expect(screen.queryByRole('list', { name: 'Search results' })).not.toBeInTheDocument();
  });

  it('shows the active count on the Filter button and removes a filter through its pill', async () => {
    renderWithProviders(<ExerciseSearch />);
    expect(screen.getByRole('button', { name: 'Filter, 0 active' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Filter, 0 active' }));
    await userEvent.click(within(screen.getByRole('group', { name: 'Equipment' })).getByRole('button', { name: /^Bands \d+$/ }));
    expect(screen.getByRole('button', { name: 'Filter, 1 active' })).toBeInTheDocument();
    const pill = screen.getByRole('button', { name: 'Remove Bands' });
    expect(screen.getByRole('list', { name: 'Search results' })).toBeInTheDocument();
    await userEvent.click(pill);
    expect(screen.queryByRole('button', { name: 'Remove Bands' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Filter, 0 active' })).toBeInTheDocument();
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
    const roles = within(screen.getByRole('group', { name: 'Muscle roles' }));
    expect(roles.getAllByRole('button', { name: /Gluteus maximus|Vastus/i }).length).toBeGreaterThan(0);
    expect(roles.getByRole('button', { name: /more muscles/ })).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByRole('group', { name: 'Equipment: Barbell, Rack' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'History' })).toHaveAttribute('href', routes.exerciseAnalysis('barbell_squat'));
    expect(screen.getByRole('link', { name: 'Back to the list' })).toHaveAttribute('href', routes.muscleGroup('legs'));
  });

  it('shows dose and rest of the catalog in the fact tiles', () => {
    renderWithProviders(
      <Routes>
        <Route path="/exercises/detail/:exerciseId" element={<ExerciseDetailPage />} />
      </Routes>,
      { route: routes.exerciseDetail('barbell_squat') }
    );
    const dose = within(screen.getByRole('group', { name: '4 sets of 5–10' }));
    expect(dose.getByText('4×')).toBeInTheDocument();
    expect(dose.getByText('5–10')).toBeInTheDocument();
    expect(within(screen.getByRole('group', { name: 'Rest 2:30' })).getByText('2:30')).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Level: Medium' })).toBeInTheDocument();
  });

  it('opens the full text of a step on tap', async () => {
    renderWithProviders(
      <Routes>
        <Route path="/exercises/detail/:exerciseId" element={<ExerciseDetailPage />} />
      </Routes>,
      { route: routes.exerciseDetail('barbell_squat') }
    );
    const execution = within(screen.getByRole('region', { name: 'Execution' }));
    const [first] = await execution.findAllByRole('button');
    expect(first).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(first);
    expect(first).toHaveAttribute('aria-expanded', 'true');
    expect(first.closest('li').querySelectorAll('p')).toHaveLength(1);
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
