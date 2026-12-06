import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import GoalsCard from './GoalsCard';
import { LanguageProvider } from '../../i18n/LanguageContext';
import { loggedExercise, makeWorkout, set } from '../../utils/analysis/testing';

const TODAY = '2026-11-27';
const workouts = ['2026-10-20', '2026-11-03', '2026-11-17'].map(date =>
  makeWorkout({ date, exercises: [loggedExercise({ exerciseId: 'barbell_squat', sets: [set({ weight: 100, reps: 5 })] })] })
);

function setup(props = {}) {
  const onSave = vi.fn();
  render(
    <LanguageProvider>
      <GoalsCard goals={[]} onSave={onSave} onRemove={vi.fn()} workouts={workouts} plans={[]} bodyEntries={[]} today={TODAY} {...props} />
    </LanguageProvider>
  );
  return { onSave };
}

describe('GoalsCard track', () => {
  it('exposes the progress of a goal as a progressbar with its value', () => {
    const goal = {
      id: 'g1',
      type: 'frequency',
      perWeek: 3,
      weeks: 8,
      startDate: '2026-11-01',
      deadline: null,
      reachedAt: null,
    };
    setup({ goals: [goal], workouts: [] });
    const bar = screen.getByRole('progressbar');
    expect(bar).toHaveAttribute('aria-valuemin', '0');
    expect(bar).toHaveAttribute('aria-valuemax', '100');
    expect(bar).toHaveAttribute('aria-valuenow');
    expect(bar).toHaveAccessibleName(/Progress of/);
  });
});

describe('GoalsCard suggestions (E147)', () => {
  it('takes over a suggestion with one tap', async () => {
    const { onSave } = setup();
    await userEvent.click(screen.getByRole('button', { name: /105/ }));
    expect(onSave).toHaveBeenCalledTimes(1);
    expect(onSave.mock.calls[0][0]).toMatchObject({ type: 'lift', exerciseId: 'barbell_squat', weight: 105, reps: 5, deadline: '2027-01-22', startDate: TODAY, reachedAt: null });
  });

  it('writes the numbers of a suggestion in a short line with the decimal comma in German', () => {
    const german = ['2026-10-20', '2026-11-03', '2026-11-17'].map(date =>
      makeWorkout({ date, exercises: [loggedExercise({ exerciseId: 'barbell_squat', sets: [set({ weight: 77.5, reps: 5 })] })] })
    );
    render(
      <LanguageProvider initialLanguage="de">
        <GoalsCard goals={[]} onSave={vi.fn()} onRemove={vi.fn()} workouts={german} plans={[]} bodyEntries={[]} today={TODAY} />
      </LanguageProvider>
    );
    expect(screen.getByText('Bestwert 77,5 kg × 5 · +6 %')).toBeInTheDocument();
    expect(screen.queryByText(/\d\.\d/)).not.toBeInTheDocument();
  });

  it('shows no suggestions without data', () => {
    setup({ workouts: [] });
    expect(screen.queryByRole('button', { name: /105/ })).not.toBeInTheDocument();
    expect(screen.queryByText(/suggestions from your training/i)).not.toBeInTheDocument();
  });
});
