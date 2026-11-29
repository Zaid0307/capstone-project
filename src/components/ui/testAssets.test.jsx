import { screen } from '@testing-library/react';
import AppIcon from './AppIcon';
import ExerciseMedia from './ExerciseMedia';
import { exerciseMediaOf, loadTestAssets, resetTestAssets } from '../../assets/testAssets';
import { renderWithProviders } from '../../test-utils';

const ASSETS = {
  icons: { 'navigation/today': '/test-assets/icons/navigation/today.svg' },
  figures: {},
  exercises: {
    glute_bridge: {
      male: { loop: '/test-assets/exercises/glute_bridge/male.mp4', still: '/test-assets/exercises/glute_bridge/male.png' },
    },
  },
};

describe('test graphics', () => {
  afterEach(() => resetTestAssets());

  it('falls back to the placeholders when the test assets are missing', async () => {
    resetTestAssets();
    const loaded = await loadTestAssets(() => Promise.resolve({ ok: false }));
    expect(loaded).toMatchObject({ icons: {}, exercises: {} });
    renderWithProviders(
      <>
        <AppIcon id="navigation/today" fallback={<span>old icon</span>} />
        <ExerciseMedia exerciseId="glute_bridge" name="Glute bridge" fallback={<span>placeholder</span>} />
      </>
    );
    expect(screen.getByText('old icon')).toBeInTheDocument();
    expect(screen.getByText('placeholder')).toBeInTheDocument();
  });

  it('shows the icon and the exercise clip of the chosen figure when they exist', () => {
    resetTestAssets(ASSETS);
    const { container } = renderWithProviders(
      <>
        <AppIcon id="navigation/today" fallback={<span>old icon</span>} />
        <ExerciseMedia exerciseId="glute_bridge" name="Glute bridge" fallback={<span>placeholder</span>} />
      </>
    );
    expect(screen.queryByText('old icon')).not.toBeInTheDocument();
    expect(container.querySelector('span[aria-hidden="true"]')).toBeInTheDocument();
    expect(screen.getByLabelText('Animation: Glute bridge')).toHaveAttribute('src', ASSETS.exercises.glute_bridge.male.loop);
    expect(screen.getByText('Test graphic')).toBeInTheDocument();
  });

  it('uses the other figure when the chosen one has no clip yet', () => {
    expect(exerciseMediaOf(ASSETS, 'glute_bridge', 'female')).toEqual(ASSETS.exercises.glute_bridge.male);
    expect(exerciseMediaOf(ASSETS, 'barbell_squat', 'male')).toBeNull();
  });
});
