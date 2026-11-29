import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import MuscleMapPage from './MuscleMapPage';
import { renderWithProviders } from '../test-utils';
import { TODAY, samplePlans, sampleWorkouts } from '../components/analysis/sampleData';

describe('MuscleMapPage', () => {
  it('shows the large figure with the values per muscle, front and back', async () => {
    renderWithProviders(<MuscleMapPage plans={samplePlans()} workouts={sampleWorkouts()} today={TODAY} />);

    expect(screen.getByRole('heading', { level: 1, name: 'Muscle map' })).toBeInTheDocument();
    expect(screen.getByText('Your week · individual muscles')).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Effective sets' })).toHaveTextContent(/Middle and lower chest \d/);
    await userEvent.click(screen.getByRole('button', { name: 'Back view' }));
    expect(screen.getByRole('region', { name: 'Effective sets' })).toHaveTextContent(/Latissimus \d/);
    expect(screen.getByRole('link', { name: /^To the analysis/ })).toHaveAttribute('href', '/analysis');
  });

  it('says so without workouts', () => {
    renderWithProviders(<MuscleMapPage plans={[]} workouts={[]} today={TODAY} />);
    expect(screen.getByRole('button', { name: 'Groups' })).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Effective sets' })).not.toBeInTheDocument();
  });
});
