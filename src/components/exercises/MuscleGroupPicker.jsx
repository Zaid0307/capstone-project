import { staggerChildren } from '../../styles/motion';
import { useMemo } from 'react';
import styled from 'styled-components';
import ExerciseSearch from './ExerciseSearch';
import ExerciseTypeTiles from './ExerciseTypeTiles';
import MuscleGroupCard from './MuscleGroupCard';
import PageTitle from '../ui/PageTitle';
import { EXERCISES, exercisesByGroup } from '../../data/exerciseLibrary';
import { MUSCLE_GROUP_NAMES } from '../../data/muscleGroups';
import { colors, desktopQuery, fonts, fontWeights, space } from '../../styles/tokens';
import { useTranslation } from '../../i18n/LanguageContext';

// Exercises overview in the V9 look (E151): big title with the catalog size,
// search and filters, large muscle group cards and tiles for the other types of
// training. While search or filters are active, ExerciseSearch shows the hits
// instead of the cards. `images` maps a group or kind to a render URL (slot for
// the graphics team).
export default function MuscleGroupPicker({ groupImages = {}, kindImages = {} }) {
  const { t, language } = useTranslation();
  const groups = useMemo(() => exercisesByGroup(language), [language]);

  return (
    <>
      <Header>
        <Eyebrow>{t('exercisesPage.catalogCount', { count: EXERCISES.length })}</Eyebrow>
        <Title>{t('exercises.title')}</Title>
      </Header>
      <ExerciseSearch
        idle={({ counts, chooseKind }) => (
          <>
            <GroupsTitle>{t('exercises.groups')}</GroupsTitle>
            <Cards>
              {MUSCLE_GROUP_NAMES.map(muscle => (
                <li key={muscle}>
                  <MuscleGroupCard group={muscle} count={groups[muscle]?.length ?? 0} image={groupImages[muscle]} />
                </li>
              ))}
            </Cards>
            <ExerciseTypeTiles counts={counts} onChoose={chooseKind} images={kindImages} />
          </>
        )}
      />
    </>
  );
}

const Header = styled.div`
  display: grid;
  gap: 6px;
`;

const Eyebrow = styled.p`
  color: ${colors.textMuted};
  font-size: 0.75rem;
  font-weight: ${fontWeights.bold};
  letter-spacing: 0.08em;
  text-transform: uppercase;
`;

const Title = styled(PageTitle)`
  font-family: ${fonts.heading};
  font-size: clamp(2.75rem, 14vw, 3.75rem);
  font-weight: ${fontWeights.display};
  letter-spacing: 0.005em;
  line-height: 0.98;
  text-transform: uppercase;
`;

const GroupsTitle = styled.h2`
  font-family: ${fonts.heading};
  font-size: 1.5rem;
  font-weight: ${fontWeights.display};
  text-transform: uppercase;
`;

const Cards = styled.ul`
  display: grid;
  gap: ${space.md};
  list-style: none;
  ${staggerChildren()}
  @media ${desktopQuery} {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
`;
