import { act, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Presence, { EXIT_MS } from './Presence';

describe('Presence', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('removes the overlay immediately without animation support (jsdom)', () => {
    const { rerender } = render(<Presence show><p>Dialog</p></Presence>);
    expect(screen.getByText('Dialog')).toBeInTheDocument();
    rerender(<Presence show={false}><p>Dialog</p></Presence>);
    expect(screen.queryByText('Dialog')).not.toBeInTheDocument();
  });

  it('removes the overlay immediately under prefers-reduced-motion', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener() {}, removeEventListener() {} }));
    vi.stubGlobal('requestAnimationFrame', cb => cb());
    const { rerender } = render(<Presence show><p>Dialog</p></Presence>);
    rerender(<Presence show={false}><p>Dialog</p></Presence>);
    expect(screen.queryByText('Dialog')).not.toBeInTheDocument();
  });

  it('keeps the picture briefly (inert) when animations are allowed', () => {
    vi.useFakeTimers();
    vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
    vi.stubGlobal('requestAnimationFrame', cb => cb());
    const { rerender } = render(<Presence show><p>Dialog</p></Presence>);
    rerender(<Presence show={false}><p>Dialog</p></Presence>);
    expect(screen.getByText('Dialog').parentElement).toHaveAttribute('data-closing');
    act(() => vi.advanceTimersByTime(EXIT_MS + 10));
    expect(screen.queryByText('Dialog')).not.toBeInTheDocument();
  });
});
