import styled from 'styled-components';
import ExerciseSearch from './ExerciseSearch';
import ListRow from '../ui/ListRow';
import PageTitle, { PageSubtitle } from '../ui/PageTitle';
import { MUSCLE_GROUP_NAMES } from '../../data/muscleGroups';
import { fontWeights, space } from '../../styles/tokens';
import { useTranslation } from '../../i18n/LanguageContext';
import { routes } from '../../routes';

export default function MuscleGroupPicker() {
  const { t } = useTranslation();

  return (
    <>
      <PageTitle>{t('exercises.title')}</PageTitle>
      <PageSubtitle>{t('exercisesPage.subtitle')}</PageSubtitle>
      <ExerciseSearch />
      <GroupsTitle>{t('exercises.groups')}</GroupsTitle>
      <Rows>
        {MUSCLE_GROUP_NAMES.map(muscle => (
          <li key={muscle}>
            <ListRow
              to={routes.muscleGroup(muscle)}
              aria-label={t(`muscle.${muscle}`)}
              title={t(`muscle.${muscle}`)}
              description={t('exercisesPage.groupText')}
            />
          </li>
        ))}
      </Rows>
    </>
  );
}


const GroupsTitle = styled.h2`
  font-size: 1rem;
  font-weight: ${fontWeights.bold};
`;

const Rows = styled.ul`
  display: grid;
  gap: ${space.md};
  list-style: none;
`;
