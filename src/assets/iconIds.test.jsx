import { render, screen } from '@testing-library/react';
import AppIcon from '../components/ui/AppIcon';
import ExerciseTypeTiles from '../components/exercises/ExerciseTypeTiles';
import ExerciseRowMeta from '../components/exercises/ExerciseRowMeta';
import { EQUIPMENT } from '../data/equipment';
import { EXERCISES } from '../data/exerciseLibrary';
import { MUSCLE_GROUP_NAMES } from '../data/muscleGroups';
import { EQUIPMENT_FILTERS, KIND_FILTERS } from '../utils/exerciseFilters';
import { equipmentIconId, muscleIconId, typeIconId } from './iconIds';
import { resetTestAssets } from './testAssets';
import { renderWithProviders } from '../test-utils';

const EQUIPMENT_IDS = ['bodyweight', 'dumbbells', 'barbell', 'kettlebell', 'bands', 'cable', 'machines', 'suspension', 'other'].map(n => `equipment/${n}`);
const TYPE_IDS = ['strength', 'yoga', 'pilates', 'mobility', 'stretch', 'cardio', 'plyometrics', 'isometric', 'boxing'].map(n => `type/${n}`);

describe('icon ids', () => {
  afterEach(() => resetTestAssets());

  it('maps every equipment key, category and muscle group to an id of the set', () => {
    for (const key of [...Object.keys(EQUIPMENT), ...EQUIPMENT_FILTERS]) expect(EQUIPMENT_IDS).toContain(equipmentIconId(key));
    for (const kind of KIND_FILTERS) expect(TYPE_IDS).toContain(typeIconId(kind));
    for (const exercise of EXERCISES) if (exercise.category) expect(TYPE_IDS).toContain(typeIconId(exercise.category));
    for (const group of [...MUSCLE_GROUP_NAMES, 'glutes']) expect(muscleIconId(group)).toBe(`muscle/${group}`);
    expect(muscleIconId('unknown')).toBeNull();
  });

  it('draws multicolor icons as a decorative img and one-colour icons as a mask', () => {
    resetTestAssets({ icons: { 'muscle/chest': '/m.svg', 'type/yoga': '/y.svg' }, figures: {}, exercises: {} });
    const { container } = render(
      <>
        <AppIcon id="muscle/chest" />
        <AppIcon id="type/yoga" />
      </>
    );
    const img = container.querySelector('img');
    expect(img).toHaveAttribute('src', '/m.svg');
    expect(img).toHaveAttribute('alt', '');
    expect(img).toHaveAttribute('aria-hidden', 'true');
    expect(container.querySelectorAll('img')).toHaveLength(1);
    expect(container.querySelector('span[aria-hidden="true"]')).toBeInTheDocument();
  });

  it('draws raster illustrations (PNG/WebP) as an img for every kind of icon', () => {
    resetTestAssets({ icons: { 'type/yoga': '/yoga.png', 'equipment/dumbbells': '/db.webp' }, figures: {}, exercises: {} });
    const { container } = render(
      <>
        <AppIcon id="type/yoga" />
        <AppIcon id="equipment/dumbbells" />
      </>
    );
    expect([...container.querySelectorAll('img')].map(img => img.getAttribute('src'))).toEqual(['/yoga.png', '/db.webp']);
  });

  it('keeps the placeholders without the package', () => {
    resetTestAssets({ icons: {}, figures: {}, exercises: {} });
    const { container } = renderWithProviders(<ExerciseTypeTiles counts={{}} onChoose={() => {}} />);
    expect(container.querySelectorAll('svg').length).toBeGreaterThan(0);
    expect(container.querySelector('img')).toBeNull();
    renderWithProviders(<ExerciseRowMeta exercise={{ equipment: ['dumbbells'] }} />);
    expect(screen.getAllByText(/./).length).toBeGreaterThan(0);
  });

  it('uses the set in the type tiles when the package exists', () => {
    resetTestAssets({ icons: { 'type/yoga': '/y.svg' }, figures: {}, exercises: {} });
    const { container } = renderWithProviders(<ExerciseTypeTiles counts={{}} onChoose={() => {}} />);
    expect(container.querySelectorAll('span[aria-hidden="true"]').length).toBe(1);
  });
});
