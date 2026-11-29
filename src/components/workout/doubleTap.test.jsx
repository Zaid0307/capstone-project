import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import TrainingActionBar from './TrainingActionBar';
import useStartWorkout from './useStartWorkout';
import { renderWithProviders } from '../../test-utils';

// Double taps (E100): they must not create a second training or confirm the
// next set by accident.

function StartButton({ onAddWorkout, running = null }) {
  const start = useStartWorkout({ running, onAddWorkout });
  return (
    <button type="button" onClick={() => start(() => ({ id: `w${Math.random()}` }))}>
      Start training
    </button>
  );
}

describe('double taps', () => {
  it('start only one training', async () => {
    const onAddWorkout = vi.fn();
    renderWithProviders(
      <Routes>
        <Route path="/" element={<StartButton onAddWorkout={onAddWorkout} />} />
        <Route path="/diary/:id" element={<StartButton onAddWorkout={onAddWorkout} />} />
      </Routes>
    );
    await userEvent.dblClick(screen.getByRole('button', { name: 'Start training' }));
    expect(onAddWorkout).toHaveBeenCalledTimes(1);
  });

  it('open the running training instead of starting a second one', async () => {
    const onAddWorkout = vi.fn();
    renderWithProviders(
      <Routes>
        <Route path="/" element={<StartButton onAddWorkout={onAddWorkout} running={{ id: 'running' }} />} />
        <Route path="/diary/running" element={<h1>Running training</h1>} />
      </Routes>
    );
    await userEvent.click(screen.getByRole('button', { name: 'Start training' }));
    expect(onAddWorkout).not.toHaveBeenCalled();
    expect(screen.getByRole('heading', { name: 'Running training' })).toBeInTheDocument();
  });

  it('confirm one set, a tap a moment later confirms the next', async () => {
    const onConfirm = vi.fn();
    let time = 1000;
    renderWithProviders(<TrainingActionBar confirm={{ setLabel: 'Set 1', onConfirm }} now={() => time} />);
    const button = screen.getByRole('button', { name: /^Confirm set/ });
    await userEvent.dblClick(button);
    expect(onConfirm).toHaveBeenCalledTimes(1);
    time += 1000;
    await userEvent.click(button);
    expect(onConfirm).toHaveBeenCalledTimes(2);
  });
});
