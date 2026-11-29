import { screen, within } from '@testing-library/react';
import MuscleExerciseCards, { cardsByMuscle } from './MuscleExerciseCards';
import { renderWithProviders } from '../../test-utils';
import { exercisesByGroup } from '../../data/exerciseLibrary';

describe('MuscleExerciseCards', () => {
  const legs = exercisesByGroup('en').legs;

  it('puts every exercise of the group into exactly one muscle card', () => {
    const cards = cardsByMuscle(legs, 'legs', 'en');
    expect(cards.flatMap(card => card.exercises)).toHaveLength(legs.length);
    const squat = cards.find(card => card.exercises.some(exercise => exercise.id === 'barbell_squat'));
    expect(squat.muscle).toBe('quadriceps_femoris');
  });

  it('shows one card per muscle with links to the exercises and the main action', () => {
    renderWithProviders(<MuscleExerciseCards exercises={legs} group="legs" />);
    const quads = within(screen.getByRole('region', { name: 'Quadriceps femoris' }));
    expect(quads.getByRole('link', { name: 'Barbell back squat' })).toHaveAttribute('href', '/exercises/detail/barbell_squat');
    expect(screen.getByRole('link', { name: 'View exercise' })).toBeInTheDocument();
  });
});
