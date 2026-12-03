import styled from 'styled-components';
import { colors, radii } from '../../styles/tokens';
import { useTranslation } from '../../i18n/LanguageContext';
import { isSetDone, workoutProgress } from '../../utils/workoutLog';
import ScreenReaderOnly from '../ui/ScreenReaderOnly';

// Exercise progress of the training (V10): one thin segment per exercise. Done
// exercises are filled with the accent, the current one is half filled. The text
// ("3 of 12 sets") is only for screen readers.
export default function WorkoutProgress({ workout, currentId = null }) {
  const { t } = useTranslation();
  const { done, total } = workoutProgress(workout);
  const segments = workout.exercises
    .filter(exercise => !exercise.skipped)
    .map(exercise => {
      const working = exercise.sets.filter(set => set.type !== 'warmup');
      const share = working.length ? working.filter(isSetDone).length / working.length : 0;
      return { id: exercise.id, share: exercise.id === currentId ? Math.min(0.5, Math.max(share, 0.4)) : share };
    });

  return (
    <Bar role="group" aria-label={t('workout.progressLabel')} data-testid="workout-progress">
      <ScreenReaderOnly>{t('workout.progress', { done, total })}</ScreenReaderOnly>
      <Steps aria-hidden="true">
        {segments.map(segment => (
          <i key={segment.id}>
            <b style={{ transform: `scaleX(${segment.share})` }} />
          </i>
        ))}
      </Steps>
    </Bar>
  );
}

const Bar = styled.div`
  flex: 1;
  min-width: 0;
`;

const Steps = styled.div`
  display: flex;
  gap: 5px;
  i {
    flex: 1;
    height: 5px;
    overflow: hidden;
    border-radius: ${radii.pill};
    background-color: ${colors.line};
  }
  b {
    display: block;
    height: 100%;
    border-radius: ${radii.pill};
    background-color: ${colors.accent};
    transform-origin: left;
    transition: transform 0.3s ease;
  }
  @media (prefers-reduced-motion: reduce) {
    b {
      transition: none;
    }
  }
`;
