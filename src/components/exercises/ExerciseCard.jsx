import styled from 'styled-components';
import { BiDumbbell } from 'react-icons/bi';
import { Link } from 'react-router-dom';
import { colors, fontSizes, fontWeights, radii, sizes, space } from '../../styles/tokens';
import { useTranslation } from '../../i18n/LanguageContext';
import { routes } from '../../routes';

// `showDetails` adds a link to the exercise page (exercise overview).
export default function ExerciseCard({ exercise, description = exercise.description, showDetails = false }) {
  const { t } = useTranslation();

  return (
    <Card>
      <Header>
        {exercise.image ? (
          <Image src={exercise.image} alt={exercise.name} loading="lazy" />
        ) : (
          <Placeholder role="img" aria-label={t('exercises.noImage')}>
            <BiDumbbell />
          </Placeholder>
        )}
        <Title>{exercise.name}</Title>
      </Header>
      {description && <p>{description}</p>}
      {showDetails && exercise.id && (
        <DetailLink to={routes.exerciseDetail(exercise.id)} aria-label={t('exercisesPage.detailsOf', { name: exercise.name })}>
          {t('exercisesPage.details')}
        </DetailLink>
      )}
    </Card>
  );
}

const Card = styled.article`
  display: flex;
  flex-direction: column;
  gap: ${space.md};
  min-width: 0;
  padding: ${space.lg};
  border: 1px solid ${colors.line};
  border-radius: ${radii.large};
  background-color: ${colors.surface};
`;

const DetailLink = styled(Link)`
  display: inline-flex;
  align-self: flex-start;
  align-items: center;
  min-height: ${sizes.touchTarget};
  color: ${colors.link};
  font-weight: ${fontWeights.bold};
`;

const Header = styled.div`
  display: flex;
  align-items: center;
  gap: ${space.md};
`;

const Title = styled.h2`
  min-width: 0;
  font-size: ${fontSizes.lead};
`;

const Image = styled.img`
  flex-shrink: 0;
  width: 80px;
  height: 80px;
  border-radius: ${radii.small};
  object-fit: contain;
`;

// Without a real exercise image only a small symbol, not a large empty box.
const Placeholder = styled.span`
  display: inline-flex;
  flex-shrink: 0;
  justify-content: center;
  align-items: center;
  width: 40px;
  height: 40px;
  border-radius: ${radii.small};
  background-color: ${colors.surfaceMuted};
  color: ${colors.textMuted};
  font-size: 1.5rem;
`;
