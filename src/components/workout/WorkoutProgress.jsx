import styled from 'styled-components';
import { colors, effects, fontSizes, fontWeights, radii, space } from '../../styles/tokens';
import { useTranslation } from '../../i18n/LanguageContext';
import { isSetDone, isWorkoutRunning, workoutDuration, workoutProgress } from '../../utils/workoutLog';
import useNow from './useNow';
import { formatDuration } from './workoutText';

// Head line of the training: "3 of 12 sets", the time since the start and, as in
// mockup V5, one segment per exercise filled by its done working sets (the
// segments only repeat the text). Sticks to the top while scrolling.
export default function WorkoutProgress({ workout }) {
  const { t } = useTranslation();
  const isRunning = isWorkoutRunning(workout);
  const now = useNow(isRunning);
  const { done, total } = workoutProgress(workout);
  const duration = formatDuration(workoutDuration(workout, now), t);
  const segments = workout.exercises
    .filter(exercise => !exercise.skipped)
    .map(exercise => {
      const working = exercise.sets.filter(set => set.type !== 'warmup');
      return { id: exercise.id, share: working.length ? working.filter(isSetDone).length / working.length : 0 };
    });

  return (
    <Bar role="group" aria-label={t('workout.progressLabel')}>
      <Row>
        <Count>{t('workout.progress', { done, total })}</Count>
        {duration && <Time>{t('workout.duration', { duration })}</Time>}
      </Row>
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
  position: sticky;
  top: 0;
  z-index: 3;
  display: grid;
  gap: ${space.xs};
  padding: ${space.sm} ${space.md};
  border: 1px solid ${colors.glassBorder};
  border-radius: ${radii.large};
  background-color: ${colors.glassStrong};
  backdrop-filter: blur(${effects.glassBlur});
`;

const Row = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: ${space.xs} ${space.md};
  font-variant-numeric: tabular-nums;
`;

const Count = styled.p`
  font-weight: ${fontWeights.bold};
`;

const Time = styled.p`
  align-self: center;
  color: ${colors.textMuted};
  font-size: ${fontSizes.caption};
`;

const Steps = styled.div`
  display: flex;
  gap: 6px;
  i {
    flex: 1;
    height: 6px;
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
