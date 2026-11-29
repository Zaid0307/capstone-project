import memoizeLast from './memoizeLast';

describe('memoizeLast', () => {
  it('computes again only when an argument changes', () => {
    const fn = vi.fn((list, factor) => list.map(value => value * factor));
    const cached = memoizeLast(fn);
    const list = [1, 2];
    expect(cached.isCached(list, 2)).toBe(false);
    const first = cached(list, 2);
    expect(cached.isCached(list, 2)).toBe(true);
    expect(cached(list, 2)).toBe(first);
    expect(fn).toHaveBeenCalledTimes(1);
    expect(cached(list, 3)).toEqual([3, 6]);
    expect(cached([1, 2], 3)).toEqual([3, 6]);
    expect(fn).toHaveBeenCalledTimes(3);
  });
});
