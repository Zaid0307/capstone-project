import { Link } from 'react-router-dom';
import styled from 'styled-components';
import GlassCard from '../ui/GlassCard';
import ListRow from '../ui/ListRow';
import PrimaryAction from '../ui/PrimaryAction';
import { EQUIPMENT } from '../../data/equipment';
import { MUSCLES, resolveMuscleId } from '../../data/muscles';
import { colors, fontWeights, space } from '../../styles/tokens';
import { useTranslation } from '../../i18n/LanguageContext';
import { routes } from '../../routes';

// The whole muscle (e.g. gluteus maximus) of a head or part.
function wholeMuscleOf(id) {
  let current = id;
  while (MUSCLES[current]?.parent) current = MUSCLES[current].parent;
  return current;
}

// Exercises of one muscle group, one card per muscle (Figma V7 "Muskelgruppen" →
// group): each exercise is listed under the first primary muscle it has in this
// group, exercises without primary muscles (stretches) under "More exercises".
// `exercises` are the localized exercises of the group, sorted by name.
export function cardsByMuscle(exercises, group, language) {
  const cards = new Map();
  for (const exercise of exercises) {
    const primary = (exercise.muscles?.primary ?? []).flatMap(resolveMuscleId).map(wholeMuscleOf);
    const muscle = primary.find(id => MUSCLES[id]?.group === group) ?? null;
    if (!cards.has(muscle)) cards.set(muscle, []);
    cards.get(muscle).push(exercise);
  }
  const nameOf = id => (id ? MUSCLES[id]?.[language] ?? MUSCLES[id]?.en ?? id : null);
  return [...cards]
    .map(([muscle, items]) => ({ muscle, name: nameOf(muscle), exercises: items }))
    .sort((a, b) => (a.muscle === null) - (b.muscle === null) || (a.name ?? '').localeCompare(b.name ?? '', language));
}

export default function MuscleExerciseCards({ exercises, group }) {
  const { t, language } = useTranslation();
  const cards = cardsByMuscle(exercises, group, language);
  const equipmentName = item => EQUIPMENT[item]?.[language] ?? EQUIPMENT[item]?.en ?? item;
  const first = cards[0]?.exercises[0] ?? null;

  return (
    <>
      <Cards>
        {cards.map(card => (
          <GlassCard key={card.muscle ?? 'other'} aria-labelledby={`muscle-${card.muscle ?? 'other'}`}>
            <CardTitle id={`muscle-${card.muscle ?? 'other'}`}>{card.name ?? t('exercisesPage.otherExercises')}</CardTitle>
            <Rows aria-label={t('exercisesPage.exercisesFor', { name: card.name ?? t('exercisesPage.otherExercises') })}>
              {card.exercises.map(exercise => (
                <li key={exercise.id}>
                  <ListRow
                    to={routes.exerciseDetail(exercise.id)}
                    aria-label={exercise.name}
                    title={exercise.name}
                    description={
                      exercise.equipment?.length
                        ? exercise.equipment.map(equipmentName).join(' · ')
                        : t('exercisesPage.bodyweight')
                    }
                  />
                </li>
              ))}
            </Rows>
          </GlassCard>
        ))}
      </Cards>
      {first && (
        <PrimaryAction as={Link} to={routes.exerciseDetail(first.id)}>
          {t('exercisesPage.viewExercise')}
        </PrimaryAction>
      )}
    </>
  );
}

const Cards = styled.div`
  display: grid;
  gap: ${space.md};
`;

const CardTitle = styled.h2`
  color: ${colors.text};
  font-size: 1rem;
  font-weight: ${fontWeights.bold};
`;

const Rows = styled.ul`
  display: grid;
  gap: ${space.sm};
  list-style: none;
`;
