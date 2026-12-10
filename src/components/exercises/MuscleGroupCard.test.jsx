import { act, fireEvent, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import MuscleGroupCard from './MuscleGroupCard';
import { VIEW_HOLD_MS } from './MuscleViewSwitcher';
import { resetTestAssets } from '../../assets/testAssets';
import { renderWithProviders } from '../../test-utils';

const front = { 'muscle/legs': '/legs.png', 'muscle/legs-target': '/legs-t.png' };
const withBack = { ...front, 'muscle/legs-back': '/legs-back.png', 'muscle/legs-back-target': '/legs-back-t.png' };
const assets = icons => resetTestAssets({ icons, figures: {}, exercises: {}, muscleMaps: {} });

function stubEnvironment({ reduced = false } = {}) {
  window.matchMedia = vi.fn(() => ({ matches: reduced, addEventListener() {}, removeEventListener() {} }));
  window.requestAnimationFrame = window.requestAnimationFrame ?? (callback => setTimeout(callback, 16));
  globalThis.IntersectionObserver = class {
    constructor(callback) {
      this.callback = callback;
    }
    observe() {
      this.callback([{ isIntersecting: true }]);
    }
    disconnect() {}
  };
}

const card = () => renderWithProviders(<MuscleGroupCard group="legs" count={4} />, { language: 'de' });

describe('MuscleGroupCard front and back view', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    stubEnvironment();
  });
  afterEach(() => {
    vi.useRealTimers();
    resetTestAssets(null);
    delete window.matchMedia;
    delete globalThis.IntersectionObserver;
  });

  it('is exactly the old card without the back asset', () => {
    assets(front);
    const { container } = card();
    expect(screen.queryByRole('button')).toBeNull();
    expect(container.querySelector('img')).toHaveAttribute('src', '/legs.png');
    expect(screen.getByRole('link', { name: 'Beine' })).toBeInTheDocument();
  });

  it('shows front and back with target layers and a named toggle button', () => {
    assets(withBack);
    const { container } = card();
    const srcs = [...container.querySelectorAll('img')].map(img => img.getAttribute('src'));
    expect(srcs).toEqual(expect.arrayContaining(['/legs.png', '/legs-back.png', '/legs-t.png']));
    const button = screen.getByRole('button', { name: 'Beine, Ansicht vorne' });
    expect(button).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByRole('link', { name: 'Beine' })).toBeInTheDocument();
  });

  it('a tap switches at once, does not navigate and stops the automatic switch', () => {
    assets(withBack);
    card();
    fireEvent.click(screen.getByRole('button', { name: 'Beine, Ansicht vorne' }));
    const button = screen.getByRole('button', { name: 'Beine, Ansicht hinten' });
    expect(button).toHaveAttribute('aria-pressed', 'true');
    act(() => vi.advanceTimersByTime(VIEW_HOLD_MS * 3));
    expect(screen.getByRole('button', { name: 'Beine, Ansicht hinten' })).toBeInTheDocument();
    fireEvent.click(button);
    expect(screen.getByRole('button', { name: 'Beine, Ansicht vorne' })).toBeInTheDocument();
  });

  it('switches by itself every 3.5 s while visible', () => {
    assets(withBack);
    card();
    act(() => vi.advanceTimersByTime(VIEW_HOLD_MS));
    expect(screen.getByRole('button', { name: 'Beine, Ansicht hinten' })).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(VIEW_HOLD_MS));
    expect(screen.getByRole('button', { name: 'Beine, Ansicht vorne' })).toBeInTheDocument();
  });

  it('does not switch while the card is off screen', () => {
    assets(withBack);
    globalThis.IntersectionObserver = class {
      constructor(callback) {
        this.callback = callback;
      }
      observe() {
        this.callback([{ isIntersecting: false }]);
      }
      disconnect() {}
    };
    card();
    act(() => vi.advanceTimersByTime(VIEW_HOLD_MS * 2));
    expect(screen.getByRole('button', { name: 'Beine, Ansicht vorne' })).toBeInTheDocument();
  });

  it('with reduced motion sets no timer, keeps the front and toggles manually', () => {
    stubEnvironment({ reduced: true });
    assets(withBack);
    const spy = vi.spyOn(globalThis, 'setTimeout');
    card();
    const before = spy.mock.calls.filter(call => call[1] === VIEW_HOLD_MS).length;
    act(() => vi.advanceTimersByTime(VIEW_HOLD_MS * 2));
    expect(before).toBe(0);
    expect(screen.getByText('Vorne')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Beine, Ansicht vorne' }));
    expect(screen.getByRole('button', { name: 'Beine, Ansicht hinten' })).toBeInTheDocument();
    expect(screen.getByText('Hinten')).toBeInTheDocument();
  });
});
