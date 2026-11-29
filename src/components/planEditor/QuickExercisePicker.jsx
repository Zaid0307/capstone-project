import { useState } from 'react';
import styled from 'styled-components';
import { MdAdd } from 'react-icons/md';
import { readRecentExercises } from './ExercisePicker';
import GlassCard from '../ui/GlassCard';
import IconButton from '../ui/IconButton';
import { EQUIPMENT } from '../../data/equipment';
import { exerciseById, exerciseGroups } from '../../data/exerciseLibrary';
import { colors, fontSizes, fontWeights, space } from '../../styles/tokens';
import { useTranslation } from '../../i18n/LanguageContext';
import { createEntry, exerciseFitsEquipment } from '../../utils/workoutPlan';

// Basic exercises offered while nothing was added yet: one per big pattern.
export const STARTER_EXERCISES = [
  'bodyweight_squat',
  'glute_bridge',
  'push_up',
  'plank',
  'barbell_squat',
  'dumbbell_bench_press',
  'one_arm_dumbbell_row',
  'romanian_deadlift',
];
const SHOWN = 6;

// "Choose exercises" next to the plan editor (mockup V7 #new-plan): the recently
// used exercises, else a few basics, each with "+" to add it to the chosen day
// right away. The full selection with search and filters stays in the day.
// Props: dayTitle (name of the chosen day, null without one), onAdd(entries),
// availableEquipment (the plan's equipment or null).
export default function QuickExercisePicker({ dayTitle, onAdd, availableEquipment = null }) {
  const { t, language } = useTranslation();
  const [added, setAdded] = useState('');
  const recent = readRecentExercises();
  const ids = [...new Set([...recent, ...STARTER_EXERCISES])];
  const exercises = ids
    .map(exerciseById)
    .filter(exercise => exercise && exerciseFitsEquipment(exercise, availableEquipment))
    .slice(0, SHOWN);
  const name = exercise => exercise.name[language] ?? exercise.name.en;
  const equipmentName = item => EQUIPMENT[item]?.[language] ?? EQUIPMENT[item]?.en ?? item;
  const subline = exercise =>
    [
      exercise.equipment.length ? equipmentName(exercise.equipment[0]) : t('exercisesPage.bodyweight'),
      exerciseGroups(exercise)[0] ? t(`muscle.${exerciseGroups(exercise)[0]}`) : null,
    ]
      .filter(Boolean)
      .join(' · ');

  function add(exercise) {
    onAdd([createEntry({ exerciseId: exercise.id })]);
    setAdded(t('planEditor.quick.added', { name: name(exercise), day: dayTitle }));
  }

  return (
    <GlassCard aria-labelledby="quickPickerTitle">
      <Title id="quickPickerTitle">{t('planEditor.quick.title')}</Title>
      <Muted>
        {dayTitle ? t(recent.length ? 'planEditor.quick.textRecent' : 'planEditor.quick.text', { day: dayTitle }) : t('planEditor.quick.noDay')}
      </Muted>
      <Rows aria-label={t('planEditor.quick.title')}>
        {exercises.map(exercise => (
          <Row key={exercise.id}>
            <Text>
              <strong>{name(exercise)}</strong>
              <span>{subline(exercise)}</span>
            </Text>
            <IconButton
              aria-label={t('planEditor.picker.addNow', { name: name(exercise) })}
              title={t('planEditor.picker.addNow', { name: name(exercise) })}
              disabled={!dayTitle}
              onClick={() => add(exercise)}
            >
              <MdAdd />
            </IconButton>
          </Row>
        ))}
      </Rows>
      <Status role="status">{added}</Status>
    </GlassCard>
  );
}

const Title = styled.h2`
  font-size: 1.25rem;
  font-weight: ${fontWeights.bold};
`;

const Muted = styled.p`
  color: ${colors.textMuted};
  font-size: ${fontSizes.caption};
`;

const Rows = styled.ul`
  display: grid;
  gap: ${space.sm};
  list-style: none;
`;

const Row = styled.li`
  display: flex;
  align-items: center;
  gap: ${space.md};
  min-height: 64px;
  padding: ${space.sm} ${space.sm} ${space.sm} ${space.lg};
  border: 1px solid ${colors.line};
  border-radius: 22px;
  background-color: ${colors.glass};
  button {
    flex-shrink: 0;
    color: ${colors.link};
  }
`;

const Text = styled.span`
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  min-width: 0;
  overflow-wrap: anywhere;
  span {
    color: ${colors.textMuted};
    font-size: 0.75rem;
  }
`;

const Status = styled.p`
  min-height: 1.25em;
  color: ${colors.textMuted};
  font-size: ${fontSizes.caption};
`;
