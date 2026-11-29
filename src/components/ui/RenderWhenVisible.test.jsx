import { act, render, screen } from '@testing-library/react';
import RenderWhenVisible from './RenderWhenVisible';

describe('RenderWhenVisible', () => {
  afterEach(() => {
    delete globalThis.IntersectionObserver;
  });

  it('renders right away without IntersectionObserver', () => {
    render(
      <RenderWhenVisible>
        <p>Card</p>
      </RenderWhenVisible>
    );
    expect(screen.getByText('Card')).toBeInTheDocument();
  });

  it('renders the children once they come near the screen', () => {
    let notify;
    globalThis.IntersectionObserver = class {
      constructor(callback) {
        notify = callback;
      }
      observe() {}
      disconnect() {}
    };
    render(
      <RenderWhenVisible>
        <p>Card</p>
      </RenderWhenVisible>
    );
    expect(screen.queryByText('Card')).toBeNull();
    act(() => notify([{ isIntersecting: true }]));
    expect(screen.getByText('Card')).toBeInTheDocument();
  });
});
