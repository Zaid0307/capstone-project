import { act, renderHook, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import useRestTimer from '../../hooks/useRestTimer';
import { renderWithProviders } from '../../test-utils';
import TrainingAlertSettings from './TrainingAlertSettings';
import { TRAINING_ALERTS_KEY, useWakeLock } from './trainingAlerts';

// E109: screen on during a training, vibration at the end of a rest.
describe('rest end alert', () => {
  let vibrate;
  beforeEach(() => {
    localStorage.clear();
    vibrate = vi.fn(() => true);
    navigator.vibrate = vibrate;
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
    delete navigator.vibrate;
  });

  it('vibrates once when the rest is over, by its end time', () => {
    const { result } = renderHook(() => useRestTimer());
    act(() => result.current.start(60));
    act(() => vi.advanceTimersByTime(59000));
    expect(vibrate).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1500));
    expect(vibrate).toHaveBeenCalledTimes(1);
    expect(result.current.isDone).toBe(true);
    act(() => vi.advanceTimersByTime(5000));
    expect(vibrate).toHaveBeenCalledTimes(1);
  });

  it('alerts when the page comes back after the rest ended in the background', () => {
    const { result } = renderHook(() => useRestTimer());
    act(() => result.current.start(30));
    // Timers in a hidden page may not run at all: only the clock moves on.
    vi.setSystemTime(Date.now() + 31000);
    act(() => document.dispatchEvent(new Event('visibilitychange')));
    expect(vibrate).toHaveBeenCalledTimes(1);
  });

  it('stays quiet when switched off, and for a rest found long over after a reload', () => {
    localStorage.setItem(TRAINING_ALERTS_KEY, JSON.stringify({ vibrate: false }));
    const { result, unmount } = renderHook(() => useRestTimer());
    act(() => result.current.start(10));
    act(() => vi.advanceTimersByTime(11000));
    expect(vibrate).not.toHaveBeenCalled();
    unmount();

    localStorage.clear();
    localStorage.setItem('restTimer', JSON.stringify({ endsAt: Date.now() - 60000, duration: 90 }));
    renderHook(() => useRestTimer());
    act(() => vi.advanceTimersByTime(1000));
    expect(vibrate).not.toHaveBeenCalled();
  });
});

describe('useWakeLock', () => {
  let request;
  let release;
  beforeEach(() => {
    release = vi.fn(() => Promise.resolve());
    request = vi.fn(() => Promise.resolve({ released: false, release }));
    navigator.wakeLock = { request };
  });
  afterEach(() => delete navigator.wakeLock);

  it('keeps the screen on only while active', async () => {
    const { rerender } = renderHook(({ active }) => useWakeLock(active), { initialProps: { active: false } });
    expect(request).not.toHaveBeenCalled();
    rerender({ active: true });
    await act(async () => {});
    expect(request).toHaveBeenCalledWith('screen');
    rerender({ active: false });
    expect(release).toHaveBeenCalled();
  });
});

describe('TrainingAlertSettings', () => {
  beforeEach(() => localStorage.clear());

  it('switches screen, vibration and sound on and off', async () => {
    renderWithProviders(<TrainingAlertSettings />);
    const keepAwake = screen.getByRole('checkbox', { name: /Keep the screen on/ });
    expect(keepAwake).toBeChecked();
    expect(screen.getByRole('checkbox', { name: /Play a sound/ })).not.toBeChecked();
    // jsdom has neither wake lock nor vibration: the settings say so.
    expect(screen.getByText(/cannot keep the screen on/)).toBeInTheDocument();
    await userEvent.click(keepAwake);
    expect(JSON.parse(localStorage.getItem(TRAINING_ALERTS_KEY))).toMatchObject({ keepAwake: false, vibrate: true });
  });
});
