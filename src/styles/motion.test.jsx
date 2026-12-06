import { useState } from 'react';
import { render, renderHook, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import Collapse from '../components/ui/Collapse';
import Roll from '../components/ui/Roll';
import { staggerStyle, useCountUp } from './motion';

describe('useCountUp', () => {
  it('returns the final value at once without matchMedia / animation frames (jsdom)', () => {
    const { result, rerender } = renderHook(({ value }) => useCountUp(value), { initialProps: { value: 12 } });
    expect(result.current).toBe(12);
    rerender({ value: 3.5 });
    expect(result.current).toBe(3.5);
  });

  it('returns the final value under prefers-reduced-motion: reduce', () => {
    const original = window.matchMedia;
    window.matchMedia = query => ({ matches: query.includes('reduce'), media: query, addEventListener() {}, removeEventListener() {} });
    try {
      const { result } = renderHook(() => useCountUp(40));
      expect(result.current).toBe(40);
    } finally {
      window.matchMedia = original;
    }
  });
});

describe('staggerStyle', () => {
  it('caps the index at 10 items', () => {
    expect(staggerStyle(0)['--i']).toBe(0);
    expect(staggerStyle(25)['--i']).toBe(9);
  });
});

describe('Roll', () => {
  it('shows the new value at once when it changes', () => {
    const { rerender } = render(<Roll value={60}>60</Roll>);
    rerender(<Roll value={62.5}>62.5</Roll>);
    expect(screen.getByText('62.5')).toBeInTheDocument();
  });
});

function Demo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" aria-expanded={open} aria-controls="more" onClick={() => setOpen(value => !value)}>
        Toggle
      </button>
      <Collapse open={open}>
        <p id="more">Details</p>
      </Collapse>
    </>
  );
}

describe('Collapse', () => {
  it('keeps aria-expanded in step with the content', async () => {
    const user = userEvent.setup();
    render(<Demo />);
    const toggle = screen.getByRole('button', { name: 'Toggle' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByText('Details')).not.toBeInTheDocument();
    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('Details')).toBeInTheDocument();
    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByText('Details')).not.toBeInTheDocument();
  });
});
