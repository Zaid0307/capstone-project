import { useId, useState } from 'react';
import styled from 'styled-components';
import { BiSearch } from 'react-icons/bi';
import ListRow from '../ui/ListRow';
import { EQUIPMENT } from '../../data/equipment';
import { EXERCISES, exerciseGroups } from '../../data/exerciseLibrary';
import useTrainingEquipment, { availableFromSetting } from './useTrainingEquipment';
import { exerciseFitsEquipment } from '../../utils/workoutPlan';
import { MUSCLE_GROUP_NAMES } from '../../data/muscleGroups';
import ExerciseFilterBar from './ExerciseFilterBar';
import ExerciseThumb from './ExerciseThumb';
import { colors, fontSizes, fontWeights, sizes, space } from '../../styles/tokens';
import { useTranslation } from '../../i18n/LanguageContext';
import { NO_FILTERS, applyExerciseFilters, filterCounts, hasActiveFilters } from '../../utils/exerciseFilters';
import { routes } from '../../routes';

const MAX_RESULTS = 40;

// Search and filters over the whole exercise library (Figma V7 "Übungen", 18-223:
// "Übung oder Gerät"; user feedback 27.11.: filter by bodyweight, bands, yoga …):
// text (names, aliases, equipment names), muscle group, equipment and kind.
// Hits are list rows with a thumbnail, equipment and muscle group that open the
// exercise. `idle({ counts, chooseKind })` renders what shows instead of the hits
// while nothing is searched or filtered (the overview's cards).
export default function ExerciseSearch({ idle }) {
  const { t, language } = useTranslation();
  const id = useId();
  const [filters, setFilters] = useState(NO_FILTERS);
  const [setting] = useTrainingEquipment();
  const myEquipment = availableFromSetting(setting);
  const [onlyMine, setOnlyMine] = useState(true);
  const library =
    myEquipment && onlyMine ? EXERCISES.filter(exercise => exerciseFitsEquipment(exercise, myEquipment)) : EXERCISES;
  const query = filters.query.trim();
  const equipmentName = item => EQUIPMENT[item]?.[language] ?? EQUIPMENT[item]?.en ?? item;
  const name = exercise => exercise.name[language] ?? exercise.name.en;
  // Exercises by name (and filters) plus, for a search text, those with matching equipment.
  const byFilters = applyExerciseFilters(filters, language, library);
  const byEquipment = query
    ? applyExerciseFilters({ ...filters, query: '' }, language, library).filter(
        exercise =>
          !byFilters.includes(exercise) &&
          exercise.equipment.some(item => equipmentName(item).toLowerCase().includes(query.toLowerCase()))
      )
    : [];
  const results = [...byFilters, ...byEquipment];
  const counts = filterCounts(filters, MUSCLE_GROUP_NAMES, language, library);
  const isFiltering = hasActiveFilters(filters);
  const chooseKind = kind => setFilters({ ...filters, kinds: [kind] });
  const describe = exercise =>
    [
      exercise.equipment.length ? equipmentName(exercise.equipment[0]) : t('exercisesPage.bodyweight'),
      exerciseGroups(exercise)[0] ? t(`muscle.${exerciseGroups(exercise)[0]}`) : null,
    ]
      .filter(Boolean)
      .join(' · ');

  return (
    <Wrapper role="search">
      <Label htmlFor={`${id}-query`}>{t('exercisesPage.search')}</Label>
      <Field>
        <BiSearch aria-hidden="true" />
        <input
          id={`${id}-query`}
          type="search"
          value={filters.query}
          placeholder={t('exercisesPage.searchPlaceholder')}
          onChange={event => setFilters({ ...filters, query: event.target.value })}
        />
      </Field>
      {myEquipment && (
        <Switch>
          <input type="checkbox" checked={onlyMine} onChange={event => setOnlyMine(event.target.checked)} />
          <span>{t('trainingEquipment.onlyMine', { count: myEquipment.length })}</span>
        </Switch>
      )}
      <ExerciseFilterBar filters={filters} counts={counts} resultCount={results.length} onChange={setFilters} />
      {isFiltering && results.length > 0 && (
        <Results aria-label={t('exercisesPage.resultsLabel')}>
          {results.slice(0, MAX_RESULTS).map(exercise => (
            <li key={exercise.id}>
              <ListRow
                to={routes.exerciseDetail(exercise.id)}
                title={name(exercise)}
                description={describe(exercise)}
                leading={<ExerciseThumb exercise={exercise} />}
              />
            </li>
          ))}
        </Results>
      )}
      {isFiltering && results.length > MAX_RESULTS && (
        <Status>{t('exercisesPage.moreResults', { count: results.length - MAX_RESULTS })}</Status>
      )}
      {!isFiltering && idle?.({ counts, chooseKind })}
    </Wrapper>
  );
}

const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${space.sm};
`;

// The label stays for screen readers; the field shows the placeholder as in Figma.
const Label = styled.label`
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
`;

// Glass search pill: 60 high, radius 30, magnifier on the left.
const Field = styled.div`
  display: flex;
  align-items: center;
  gap: ${space.sm};
  min-height: 60px;
  padding: 0 ${space.lg};
  border: 1px solid ${colors.glassBorder};
  border-radius: 30px;
  background-color: ${colors.glass};
  svg {
    flex-shrink: 0;
    color: ${colors.textMuted};
    font-size: 1.5rem;
  }
  input {
    flex: 1 1 auto;
    min-width: 0;
    min-height: ${sizes.touchTarget};
    border: none;
    background: none;
    color: ${colors.text};
    font-size: 1rem;
  }
  &:focus-within {
    outline: 3px solid ${colors.focus};
    outline-offset: 2px;
  }
`;

// A checkbox with its text; the whole row is the touch target.
const Switch = styled.label`
  display: flex;
  align-items: center;
  gap: ${space.sm};
  min-height: ${sizes.touchTarget};
  cursor: pointer;
  input {
    flex-shrink: 0;
    width: 1.25rem;
    height: 1.25rem;
  }
`;

const Status = styled.p`
  color: ${colors.textMuted};
  font-size: ${fontSizes.caption};
  font-weight: ${fontWeights.regular};
`;

const Results = styled.ul`
  display: grid;
  gap: ${space.md};
  list-style: none;
`;
