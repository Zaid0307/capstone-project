import { EQUIPMENT } from '../../data/equipment';
import { useTranslation } from '../../i18n/LanguageContext';

// Meta line of an exercise row: equipment and type of training. Own component so
// it can later be swapped for an icon strip (equipment glyph, level, sets, rest).
export default function ExerciseRowMeta({ exercise }) {
  const { t, language } = useTranslation();
  const equipmentName = item => EQUIPMENT[item]?.[language] ?? EQUIPMENT[item]?.en ?? item;
  const parts = [
    exercise.equipment?.length ? exercise.equipment.map(equipmentName).join(' · ') : t('exercisesPage.bodyweight'),
    exercise.category ? t(`exerciseFilters.kindNames.${exercise.category}`) : null,
  ];
  return <>{parts.filter(Boolean).join(' · ')}</>;
}
