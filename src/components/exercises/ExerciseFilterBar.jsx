import { chipMotion } from '../../styles/motion';
import { useId } from 'react';
import styled from 'styled-components';
import { chip } from '../planEditor/v5Styles';
import { MUSCLE_GROUP_NAMES } from '../../data/muscleGroups';
import { colors, fontSizes, fontWeights, space } from '../../styles/tokens';
import { useTranslation } from '../../i18n/LanguageContext';
import { ALL, EQUIPMENT_FILTERS, KIND_FILTERS, NO_FILTERS, hasActiveFilters, toggleFilterValue } from '../../utils/exerciseFilters';

// Chip rows of the exercise filters (library and plan editor): muscle group (one),
// equipment and kind of training (several each). Each row scrolls sideways on
// phones. Chips show how many exercises they would give with the other filters;
// a chip without hits stays visible but is dimmed. Below: result count and reset.
// Props: filters ({ query, muscle, equipment, kinds }), counts (filterCounts),
// resultCount, onChange(filters).
export default function ExerciseFilterBar({ filters, counts, resultCount, onChange }) {
  const { t } = useTranslation();
  const id = useId();

  const row = (key, label, values, isChosen, choose, nameOf) => (
    <Group>
      <RowLabel id={`${id}-${key}`}>{label}</RowLabel>
      <Chips role="group" aria-labelledby={`${id}-${key}`}>
        {values.map(value => {
          const count = counts[key][value] ?? 0;
          return (
            <Chip
              key={value}
              type="button"
              aria-pressed={isChosen(value)}
              $isEmpty={count === 0 && !isChosen(value)}
              onClick={() => choose(value)}
            >
              {nameOf(value)} <Count>{count}</Count>
            </Chip>
          );
        })}
      </Chips>
    </Group>
  );

  return (
    <Bar>
      {row(
        'muscle',
        t('exerciseFilters.muscle'),
        [ALL, ...MUSCLE_GROUP_NAMES],
        value => filters.muscle === value,
        value => onChange({ ...filters, muscle: value }),
        value => (value === ALL ? t('exerciseFilters.all') : t(`muscle.${value}`))
      )}
      {row(
        'equipment',
        t('exerciseFilters.equipment'),
        EQUIPMENT_FILTERS,
        value => filters.equipment.includes(value),
        value => onChange(toggleFilterValue(filters, 'equipment', value)),
        value => t(`exerciseFilters.equipmentNames.${value}`)
      )}
      {row(
        'kinds',
        t('exerciseFilters.kind'),
        KIND_FILTERS,
        value => filters.kinds.includes(value),
        value => onChange(toggleFilterValue(filters, 'kinds', value)),
        value => t(`exerciseFilters.kindNames.${value}`)
      )}
      <Summary>
        <p role="status">
          {resultCount === 1 ? t('exercisesPage.resultOne') : t('exercisesPage.results', { count: resultCount })}
        </p>
        {hasActiveFilters(filters) && (
          <Reset type="button" onClick={() => onChange({ ...NO_FILTERS, query: '' })}>
            {t('exerciseFilters.reset')}
          </Reset>
        )}
      </Summary>
    </Bar>
  );
}

const Bar = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${space.sm};
  min-width: 0;
`;

const Group = styled.div`
  min-width: 0;
`;

const RowLabel = styled.p`
  color: ${colors.textMuted};
  font-size: ${fontSizes.caption};
  font-weight: ${fontWeights.bold};
`;

// One row that scrolls sideways; the padding keeps focus rings and the glow of
// the selected chip visible (overflow-x clips the y axis as well).
const Chips = styled.div`
  display: flex;
  gap: ${space.sm};
  margin: -10px calc(-1 * ${space.xs});
  padding: 14px ${space.xs};
  overflow-x: auto;
  scrollbar-width: none;
  & > * {
    flex-shrink: 0;
  }
`;

const Chip = styled.button`
  ${chipMotion}
  ${chip}
  opacity: ${props => (props.$isEmpty ? 0.55 : 1)};
`;

const Count = styled.span`
  color: inherit;
  font-size: 0.75rem;
  font-variant-numeric: tabular-nums;
  opacity: 0.8;
`;

const Summary = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: ${space.sm};
  p {
    color: ${colors.textMuted};
    font-size: ${fontSizes.caption};
  }
`;

const Reset = styled.button`
  min-height: 44px;
  padding: 0 ${space.sm};
  border: none;
  background: none;
  color: ${colors.link};
  font-weight: ${fontWeights.bold};
`;
