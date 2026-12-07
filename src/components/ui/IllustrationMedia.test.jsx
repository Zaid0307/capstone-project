import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import IllustrationMedia from './IllustrationMedia';
import { resetTestAssets } from '../../assets/testAssets';

const base = { 'muscle/chest': '/chest.png', 'type/yoga': '/yoga.png' };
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

describe('IllustrationMedia', () => {
  beforeEach(() => stubEnvironment());
  afterEach(() => {
    resetTestAssets(null);
    delete window.matchMedia;
    delete globalThis.IntersectionObserver;
  });

  it('shows the pulsing target layer only when the asset exists', () => {
    assets({ ...base, 'muscle/chest-target': '/chest-target.png' });
    const { rerender } = render(<IllustrationMedia id="muscle/chest" size="7rem" targetId="muscle/chest-target" />);
    expect(screen.getByTestId('target-pulse')).toHaveAttribute('src', '/chest-target.png');
    rerender(<IllustrationMedia id="muscle/chest" size="7rem" targetId="muscle/chest-target" pulse={false} />);
    expect(screen.queryByTestId('target-pulse')).toBeNull();
  });

  it('renders no target layer without the asset', () => {
    assets(base);
    render(<IllustrationMedia id="muscle/chest" size="7rem" targetId="muscle/chest-target" />);
    expect(screen.queryByTestId('target-pulse')).toBeNull();
    expect(document.querySelector('img')).toHaveAttribute('src', '/chest.png');
  });

  it('plays a muted looping video with the still as poster', () => {
    assets({ ...base, 'type/yoga-loop': '/yoga-loop.webm' });
    render(<IllustrationMedia id="type/yoga" size="6rem" loopId="type/yoga-loop" />);
    const video = screen.getByTestId('illustration-loop');
    expect(video.tagName).toBe('VIDEO');
    expect(video).toHaveAttribute('poster', '/yoga.png');
    expect(video.muted).toBe(true);
    expect(video.loop).toBe(true);
  });

  it('shows only the still with reduced motion', () => {
    stubEnvironment({ reduced: true });
    assets({ ...base, 'type/yoga-loop': '/yoga-loop.webm' });
    render(<IllustrationMedia id="type/yoga" size="6rem" loopId="type/yoga-loop" />);
    expect(screen.queryByTestId('illustration-loop')).toBeNull();
    expect(document.querySelector('img')).toHaveAttribute('src', '/yoga.png');
  });

  it('shows only the still without the loop asset', () => {
    assets(base);
    render(<IllustrationMedia id="type/yoga" size="6rem" loopId="type/yoga-loop" />);
    expect(screen.queryByTestId('illustration-loop')).toBeNull();
  });
});
