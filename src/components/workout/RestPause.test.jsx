import { act, fireEvent, screen } from '@testing-library/react';
import RestPause from './RestPause';
import useRestTimer from '../../hooks/useRestTimer';
import { renderWithProviders } from '../../test-utils';

function Harness({ seconds = 120, onFinish = () => {} }) {
  const timer = useRestTimer();
  return (
    <>
      <button type="button" onClick={() => timer.start(seconds)}>
        Set done
      </button>
      {timer.isRunning && <RestPause timer={timer} next="Set 3 · 12 reps" onContinue={timer.stop} onFinish={onFinish} />}
    </>
  );
}

describe('RestPause', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('counts down in a ring, changes by 15 seconds and ends with "Keep training"', () => {
    renderWithProviders(<Harness />);
    expect(screen.queryByRole('region', { name: 'Rest' })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Set done' }));
    const rest = () => screen.getByRole('region', { name: 'Rest' });
    expect(rest()).toHaveTextContent('02:00');
    expect(rest()).toHaveTextContent('of 2 minutes');
    expect(screen.getByText('Up next')).toBeInTheDocument();
    expect(screen.getByText('Set 3 · 12 reps')).toBeInTheDocument();

    act(() => vi.advanceTimersByTime(30_000));
    expect(rest()).toHaveTextContent('01:30');
    fireEvent.click(screen.getByRole('button', { name: '15 seconds more rest' }));
    expect(rest()).toHaveTextContent('01:45');

    act(() => vi.advanceTimersByTime(105_000));
    expect(rest()).toHaveTextContent('Rest is over');

    fireEvent.click(screen.getByRole('button', { name: 'Keep training' }));
    expect(screen.queryByRole('region', { name: 'Rest' })).not.toBeInTheDocument();
  });

  it('keeps running after a reload and leads to the summary', () => {
    const onFinish = vi.fn();
    const { unmount } = renderWithProviders(<Harness seconds={90} />);
    fireEvent.click(screen.getByRole('button', { name: 'Set done' }));
    unmount();

    act(() => vi.advanceTimersByTime(60_000));
    renderWithProviders(<Harness seconds={90} onFinish={onFinish} />);
    expect(screen.getByRole('region', { name: 'Rest' })).toHaveTextContent('00:30');
    expect(screen.getByRole('region', { name: 'Rest' })).toHaveTextContent('of 90 seconds');
    fireEvent.click(screen.getByRole('button', { name: /Finish training/ }));
    expect(onFinish).toHaveBeenCalled();
  });
});
