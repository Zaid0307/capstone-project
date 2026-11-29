import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import MuscleMapCard from './MuscleMapCard';
import { MAP_COLORS } from '../figure/MuscleMap';
import { MUSCLE_REGIONS, PLACEHOLDER_SHAPES, regionById, regionRole } from '../figure/muscleRegions';
import { clearMuscleSvgCache, parseMuscleSvg } from '../figure/drawnMuscleMap';
import { renderWithProviders } from '../../test-utils';
import { exerciseById } from '../../data/exerciseLibrary';
import { MUSCLES } from '../../data/muscles';
import { topMuscles } from './MuscleTableCard';
import { resetTestAssets } from '../../assets/testAssets';

const groupSets = { chest: 12, back: 15, shoulders: 3, arms: 6, abs: 0, legs: 22 };
const regionSets = { pectoralis_major_sternocostal: 12, serratus_anterior: 2, gluteus_maximus: 22 };

// A tiny drawn map as the graphics team delivers it, with things that must not get through.
const TEST_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 200" onload="alert(1)">
  <script>alert(1)</script>
  <style>path { fill: red }</style>
  <path d="M10 10 L90 10 L90 190 Z" fill="#24344F"/>
  <g transform="translate(0,0)">
    <path data-region="pectoralis_major_sternocostal" d="M30 40 L70 40 L70 60 Z" onclick="alert(1)"/>
    <path data-region="serratus_anterior" d="M30 60 L40 60 L40 70 Z"/>
    <foreignObject><div>html</div></foreignObject>
    <image href="https://example.com/x.png"/>
  </g>
</svg>`;

const placeholderPath = (container, startsWith) =>
  [...container.querySelectorAll('[data-testid="placeholder-muscle-map"] path')].find(path =>
    path.querySelector('title')?.textContent.startsWith(startsWith)
  );

function renderCard(props = {}) {
  return renderWithProviders(
    <MuscleMapCard
      groupSets={groupSets}
      regionSets={regionSets}
      exercises={[{ exerciseKey: 'barbell_bench_press' }, { exerciseKey: 'barbell_squat' }]}
      {...props}
    />
  );
}

describe('muscle regions (E122)', () => {
  it('has unique ids, known muscles, names in three languages and a placeholder shape', () => {
    expect(new Set(MUSCLE_REGIONS.map(region => region.id)).size).toBe(MUSCLE_REGIONS.length);
    const shown = new Set(Object.values(PLACEHOLDER_SHAPES).flat().flatMap(shape => shape.regions));
    for (const region of MUSCLE_REGIONS) {
      expect(region.id, region.id).toMatch(/^[a-z][a-z0-9_]+$/);
      for (const muscle of region.muscles) expect(MUSCLES[muscle], muscle).toBeTruthy();
      expect(region.de && region.en && region.la, region.id).toBeTruthy();
      expect(region.views.length).toBeGreaterThan(0);
      expect(shown.has(region.id), region.id).toBe(true);
    }
  });

  it('takes the strongest role of a muscle the region shows, also via heads and parts', () => {
    const bench = exerciseById('barbell_bench_press');
    expect(regionRole(regionById('pectoralis_major_sternocostal'), bench)).toBe('primary');
    expect(regionRole(regionById('triceps_brachii'), bench)).toBe('secondary');
    expect(regionRole(regionById('serratus_anterior'), bench)).toBe('stabilizer');
    expect(regionRole(regionById('gastrocnemius'), bench)).toBe('inactive');
  });
});

describe('parseMuscleSvg (E123)', () => {
  it('keeps only paths and groups with geometry, colors and region ids', () => {
    const map = parseMuscleSvg(TEST_SVG);
    expect(map.viewBox).toBe('0 0 100 200');
    expect(map.regions).toEqual(['pectoralis_major_sternocostal', 'serratus_anterior']);
    const text = JSON.stringify(map);
    for (const forbidden of ['script', 'alert', 'style', 'foreignObject', 'image', 'onclick', 'onload', 'example.com']) {
      expect(text).not.toContain(forbidden);
    }
  });

  it('refuses files that are no drawing with regions', () => {
    expect(parseMuscleSvg('<html></html>')).toBeNull();
    expect(parseMuscleSvg('<svg viewBox="0 0 10 10"><path d="M0 0 L1 1"/></svg>')).toBeNull();
    expect(parseMuscleSvg('<svg viewBox="0 0 10 10"><path data-region="x1" d="javascript:alert(1)"/></svg>')).toBeNull();
  });
});

describe('MuscleMapCard', () => {
  afterEach(() => {
    resetTestAssets();
    clearMuscleSvgCache();
    vi.unstubAllGlobals();
  });

  it('shows the neutral placeholder figure with the values in titles and in the list', async () => {
    const { container } = renderCard();
    expect(screen.getByRole('button', { name: 'Week', pressed: true })).toBeInTheDocument();
    // The placeholder carries no load colors (D76).
    expect(placeholderPath(container, 'Upper chest')).toHaveAttribute('fill', MAP_COLORS.neutral);
    expect(placeholderPath(container, 'Serratus anterior').querySelector('title')).toHaveTextContent('2 sets per week');
    expect(screen.getByRole('region', { name: 'Effective sets' })).toHaveTextContent('Middle and lower chest 12');
    await userEvent.click(screen.getByRole('button', { name: 'Back view' }));
    expect(screen.getByRole('region', { name: 'Effective sets' })).toHaveTextContent('Gluteus maximus 22');
    expect(screen.getByRole('button', { name: 'Front view' })).toBeInTheDocument();
    expect(screen.getByText(/Placeholder figure, not released/)).toBeInTheDocument();
    expect(screen.getAllByRole('definition').map(item => item.textContent)).toContain('22 high');
  });

  it('colors the drawn map of the graphics team region by region', async () => {
    resetTestAssets({ icons: {}, figures: {}, exercises: {}, muscleMaps: { male: { front: '/test-assets/map-male-front.svg' } } });
    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve({ ok: true, text: () => Promise.resolve(TEST_SVG) })));
    const { container } = renderCard();
    await waitFor(() => expect(container.querySelector('[data-testid="drawn-muscle-map"]')).toBeInTheDocument());
    const region = id => container.querySelector(`[data-region="${id}"]`);
    expect(region('pectoralis_major_sternocostal')).toHaveAttribute('fill', MAP_COLORS.load[3]);
    expect(region('serratus_anterior')).toHaveAttribute('fill', MAP_COLORS.load[1]);
    expect(container.querySelector('script, foreignObject, image')).toBeNull();
    expect(screen.getByText(/Test graphic of the graphics team/)).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Groups' }));
    expect(region('pectoralis_major_sternocostal')).toHaveAttribute('fill', MAP_COLORS.group.chest);
    await userEvent.click(screen.getByRole('button', { name: 'Exercise' }));
    expect(region('pectoralis_major_sternocostal')).toHaveAttribute('fill', MAP_COLORS.role.primary);
    // No back view delivered yet: the placeholder stays for it.
    await userEvent.click(screen.getByRole('button', { name: 'Back view' }));
    expect(container.querySelector('[data-testid="placeholder-muscle-map"]')).toBeInTheDocument();
  });

  it('uses the drawn map of the figure chosen in the settings (E124)', async () => {
    localStorage.setItem('figure', JSON.stringify('female'));
    resetTestAssets({
      icons: {},
      figures: {},
      exercises: {},
      muscleMaps: { male: { front: '/test-assets/map-male-front.svg' }, female: { front: '/test-assets/map-female-front.svg' } },
    });
    const fetchMock = vi.fn(() => Promise.resolve({ ok: true, text: () => Promise.resolve(TEST_SVG) }));
    vi.stubGlobal('fetch', fetchMock);
    const { container } = renderCard();
    await waitFor(() => expect(container.querySelector('[data-testid="drawn-muscle-map"]')).toBeInTheDocument());
    expect(fetchMock).toHaveBeenCalledWith('/test-assets/map-female-front.svg');
    localStorage.removeItem('figure');
  });

  it('shows the roles of a trained exercise', async () => {
    const { container } = renderCard();
    await userEvent.click(screen.getByRole('button', { name: 'Exercise' }));
    expect(screen.getByLabelText('Exercise')).toHaveValue('barbell_bench_press');
    expect(placeholderPath(container, 'Upper chest').querySelector('title')).toHaveTextContent('primary');
    expect(screen.getByText('Primary (counts 1 set)')).toBeInTheDocument();
    await userEvent.selectOptions(screen.getByLabelText('Exercise'), 'barbell_squat');
    expect(placeholderPath(container, 'Upper chest').querySelector('title')).toHaveTextContent('Inactive');
  });

  it('shows the six groups', async () => {
    renderCard();
    await userEvent.click(screen.getByRole('button', { name: 'Groups' }));
    expect(within(screen.getByRole('img')).getByText('Front')).toBeInTheDocument();
    expect(screen.getByText('The six muscle groups')).toBeInTheDocument();
    expect(screen.getByText('Trapezius, latissimus, spinal erectors')).toBeInTheDocument();
  });

  it('says so when no library exercise was trained', async () => {
    renderCard({ exercises: [] });
    await userEvent.click(screen.getByRole('button', { name: 'Exercise' }));
    expect(screen.getByText('No exercise from the library trained in this period.')).toBeInTheDocument();
  });
});

describe('topMuscles', () => {
  it('lists the regions with the most sets', () => {
    const rows = topMuscles({ pectoralis_major_sternocostal: 12, deltoid_lateral: 5, gluteus_maximus: 22 }, region => region.id, 3);
    expect(rows).toEqual([
      { name: 'gluteus_maximus', sets: 22 },
      { name: 'pectoralis_major_sternocostal', sets: 12 },
      { name: 'deltoid_lateral', sets: 5 },
    ]);
  });
});
