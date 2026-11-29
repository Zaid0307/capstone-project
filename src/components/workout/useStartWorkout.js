import { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { routes } from '../../routes';

// Starts a training and opens it. Only one training runs at a time: while one
// runs, starting opens it instead. A second tap before the page has changed (a
// double tap) opens the training just created instead of creating another one.
export default function useStartWorkout({ running, onAddWorkout }) {
  const navigate = useNavigate();
  const started = useRef(null);

  return function start(createWorkout) {
    const existing = running ?? started.current;
    if (existing) {
      navigate(routes.workout(existing.id));
      return;
    }
    const workout = createWorkout();
    started.current = workout;
    onAddWorkout(workout);
    navigate(routes.workout(workout.id));
  };
}
