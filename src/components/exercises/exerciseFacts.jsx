import styled from 'styled-components';
import { BiDumbbell, BiTimer } from 'react-icons/bi';
import { EQUIPMENT } from '../../data/equipment';
import { colors } from '../../styles/tokens';

const LEVELS = { beginner: 1, intermediate: 2, advanced: 3 };

export const levelCount = exercise => LEVELS[exercise.level] ?? 0;

// "2:30" from seconds.
export const formatRest = seconds => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

// "5–10" (repetitions) or "30–60 s" (seconds); one number when min equals max.
export function doseRange(dose) {
  if (!dose) return '';
  if (dose.unit === 'seconds' && dose.value !== undefined) return `${dose.value} s`;
  const range = dose.min === dose.max ? `${dose.min}` : `${dose.min}–${dose.max}`;
  return dose.unit === 'seconds' ? `${range} s` : range;
}

// The four facts of an exercise as plain data, so row strip and tiles agree:
// equipment (name), level (1-3 bars + word), dose (sets, range), rest.
export function exerciseFacts(exercise, t, language) {
  const equipmentName = item => EQUIPMENT[item]?.[language] ?? EQUIPMENT[item]?.en ?? item;
  const equipment = exercise.equipment?.length ? equipmentName(exercise.equipment[0]) : t('exercisesPage.bodyweight');
  const level = exercise.level ? t(`exercisesPage.levelNames.${exercise.level}`) : null;
  const dose = exercise.dose ?? null;
  return {
    equipment,
    equipmentLabel: t('exercisesPage.equipmentAria', {
      name: exercise.equipment?.length ? exercise.equipment.map(equipmentName).join(', ') : t('exercisesPage.bodyweight'),
    }),
    level,
    levelLabel: level ? t('exercisesPage.levelAria', { name: level }) : null,
    bars: levelCount(exercise),
    sets: dose?.sets ?? null,
    range: doseRange(dose),
    doseLabel: dose ? t('exercisesPage.doseAria', { sets: dose.sets, range: doseRange(dose) }) : null,
    rest: dose?.restSeconds ? formatRest(dose.restSeconds) : null,
    restLabel: dose?.restSeconds ? t('exercisesPage.restAria', { time: formatRest(dose.restSeconds) }) : null,
  };
}

export { BiDumbbell as EquipmentGlyph, BiTimer as TimerGlyph };

// Three rising bars, `count` of them filled (level 1-3).
export function LevelBars({ count, large = false, label, decorative = false }) {
  return (
    <Bars $large={large} {...(decorative ? { 'aria-hidden': true } : { role: 'img', 'aria-label': label })}>
      {[1, 2, 3].map(index => (
        <i key={index} data-on={index <= count ? '' : undefined} style={{ height: `${(4 + index * 4) * (large ? 1.75 : 1)}px` }} />
      ))}
    </Bars>
  );
}

const Bars = styled.span`
  display: inline-flex;
  align-items: flex-end;
  gap: ${props => (props.$large ? '3px' : '2px')};
  height: ${props => (props.$large ? '28px' : '16px')};
  i {
    width: ${props => (props.$large ? '7px' : '4px')};
    border-radius: 2px;
    background: ${colors.plateRing};
  }
  i[data-on] {
    background: ${colors.accent};
  }
`;
