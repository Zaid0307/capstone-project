import styled from 'styled-components';
import { exerciseMediaOf, useTestAssets } from '../../assets/testAssets';
import useFigure from '../../hooks/useFigure';
import { colors, radii } from '../../styles/tokens';
import { useTranslation } from '../../i18n/LanguageContext';

// The animation of an exercise for the chosen figure (man/woman), as a silent
// loop with a still as poster. Shows `fallback` when there is no clip yet.
// Motion is reduced to the still when the user prefers less motion.
export default function ExerciseMedia({ exerciseId, name, fallback = null }) {
  const { t } = useTranslation();
  const [figure] = useFigure();
  const assets = useTestAssets();
  const media = exerciseMediaOf(assets, exerciseId, figure);
  if (!media) return fallback;

  const prefersStill =
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  return (
    <Frame>
      {media.loop && !prefersStill ? (
        <video
          src={media.loop}
          poster={media.still}
          autoPlay
          loop
          muted
          playsInline
          aria-label={t('media.exerciseAnimation', { name })}
        />
      ) : (
        <img src={media.still} alt={t('media.exerciseAnimation', { name })} />
      )}
      <Badge>{t('media.testVersion')}</Badge>
    </Frame>
  );
}

const Frame = styled.figure`
  position: relative;
  overflow: hidden;
  border-radius: ${radii.large};
  background-color: ${colors.surfaceMuted};
  video,
  img {
    display: block;
    width: 100%;
    max-height: 280px;
    object-fit: contain;
  }
`;

const Badge = styled.figcaption`
  position: absolute;
  top: 8px;
  left: 8px;
  padding: 2px 8px;
  border-radius: ${radii.pill};
  background-color: ${colors.overlay};
  color: ${colors.onMedia};
  font-size: 0.75rem;
`;
