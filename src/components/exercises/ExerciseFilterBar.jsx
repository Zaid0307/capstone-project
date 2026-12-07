import { chipMotion } from '../../styles/motion';
import { useId, useState } from 'react';
import styled, { css } from 'styled-components';
import { MdClose, MdTune } from 'react-icons/md';
import Collapse from '../ui/Collapse';
import AppIcon, { isRasterUrl } from '../ui/AppIcon';
import IllustrationMedia from '../ui/IllustrationMedia';
import PlateButton from '../ui/PlateButton';
import { glassSurface, pressable, primaryGlassSurface } from '../ui/glass';
import { MUSCLE_GROUP_NAMES } from '../../data/muscleGroups';
import { colors, fontSizes, fontWeights, radii, sizes, space } from '../../styles/tokens';
import { useTranslation } from '../../i18n/LanguageContext';
import { useTestAssets } from '../../assets/testAssets';
import { iconIdOf, muscleTargetId } from '../../assets/iconIds';
import { ALL, EQUIPMENT_FILTERS, KIND_FILTERS, NO_FILTERS, hasActiveFilters, toggleFilterValue } from '../../utils/exerciseFilters';

// Slim filters of the exercise library and the plan editor (E164): a top row
// with the search field (`search`, optional) and a round Filter button with the
// number of active filters, one row of six muscle group chips, the active
// filters as removable pills, and a panel (opened by the Filter button) with
// the grids for equipment and kind of training. Chips show how many exercises
// they would give with the other filters; a chip without hits is disabled.
// Icons come from the graphics team's set (`muscle/chest`, `equipment/dumbbells`,
// `type/yoga`, `action/filter`) when the package exists; without it only words
// and the react-icon are shown. `icon(slot, value)` can override them.
// Props: filters ({ query, muscle, equipment, kinds }), counts (filterCounts),
// resultCount, onChange(filters), search (node), icon (function).
export default function ExerciseFilterBar({ filters, counts, resultCount, onChange, search = null, icon = null }) {
  const { t } = useTranslation();
  const { icons } = useTestAssets();
  // Detail illustrations (raster, E174) are never drawn below 48 px: they get
  // `bigSize` (56 px chips of the muscle row, 48 px tiles of the filter field);
  // one-colour SVG icons stay small. Without a file for the id: nothing.
  const slotIcon = (slot, value, bigSize = '3rem', pulse = false) => {
    if (icon) return icon(slot, value);
    const id = iconIdOf(slot, value);
    const url = id && icons?.[id];
    if (!url) return null;
    if (!isRasterUrl(url)) return <AppIcon id={id} size="1.25rem" />;
    return <IllustrationMedia id={id} size={bigSize} targetId={slot === 'muscle' ? muscleTargetId(value) : null} pulse={pulse} />;
  };
  const imageRow = MUSCLE_GROUP_NAMES.some(value => {
    const url = icons?.[iconIdOf('muscle', value)];
    return url && isRasterUrl(url);
  });
  const id = useId();
  const [open, setOpen] = useState(false);

  const muscleActive = filters.muscle !== ALL;
  const activeCount = (muscleActive ? 1 : 0) + filters.equipment.length + filters.kinds.length;
  const nameOf = {
    muscle: value => t(`muscle.${value}`),
    equipment: value => t(`exerciseFilters.equipmentNames.${value}`),
    kinds: value => t(`exerciseFilters.kindNames.${value}`),
  };
  const pills = [
    ...(muscleActive ? [{ key: 'muscle', value: filters.muscle, remove: () => onChange({ ...filters, muscle: ALL }) }] : []),
    ...filters.equipment.map(value => ({ key: 'equipment', value, remove: () => onChange(toggleFilterValue(filters, 'equipment', value)) })),
    ...filters.kinds.map(value => ({ key: 'kinds', value, remove: () => onChange(toggleFilterValue(filters, 'kinds', value)) })),
  ];
  const resetPanel = () => onChange({ ...filters, equipment: [], kinds: [] });
  const resetAll = () => onChange({ ...NO_FILTERS, query: '' });

  const grid = (key, label, values, isChosen, choose, slot) => (
    <PanelGroup>
      <RowLabel id={`${id}-${key}`}>{label}</RowLabel>
      <Grid role="group" aria-labelledby={`${id}-${key}`}>
        {values.map(value => {
          const count = counts[key][value] ?? 0;
          const chosen = isChosen(value);
          return (
            <GridChip
              key={value}
              type="button"
              aria-pressed={chosen}
              disabled={count === 0 && !chosen}
              onClick={() => choose(value)}
            >
              {slotIcon(slot, value) && <IconSlot aria-hidden="true">{slotIcon(slot, value)}</IconSlot>}
              <ChipName>{nameOf[key](value)}</ChipName>{' '}
              <Count>{count}</Count>
            </GridChip>
          );
        })}
      </Grid>
    </PanelGroup>
  );

  return (
    <Bar>
      <TopRow>
        {search && <SearchSlot>{search}</SearchSlot>}
        <FilterButtonWrap>
          <PlateButton
            aria-label={t('exerciseFilters.button', { count: activeCount })}
            aria-expanded={open}
            aria-controls={`${id}-panel`}
            $variant={open ? 'volt' : undefined}
            onClick={() => setOpen(!open)}
          >
            <AppIcon id="action/filter" size="1.375rem" fallback={<MdTune aria-hidden="true" />} />
          </PlateButton>
          {activeCount > 0 && <Badge aria-hidden="true">{activeCount}</Badge>}
        </FilterButtonWrap>
      </TopRow>

      <MuscleRow role="group" aria-label={t('exerciseFilters.muscle')} $images={imageRow}>
        {MUSCLE_GROUP_NAMES.map(value => {
          const chosen = filters.muscle === value;
          return (
            <MuscleChip
              key={value}
              type="button"
              aria-pressed={chosen}
              aria-label={`${t(`muscle.${value}`)} ${counts.muscle[value] ?? 0}`}
              $isEmpty={(counts.muscle[value] ?? 0) === 0 && !chosen}
              $image={imageRow}
              onClick={() => onChange({ ...filters, muscle: chosen ? ALL : value })}
            >
              {slotIcon('muscle', value, '3.5rem', chosen) && <IconSlot aria-hidden="true">{slotIcon('muscle', value, '3.5rem', chosen)}</IconSlot>}
              {t(`muscle.${value}`)}
            </MuscleChip>
          );
        })}
      </MuscleRow>

      {pills.length > 0 && (
        <Pills>
          {pills.map(pill => (
            <Pill
              key={`${pill.key}-${pill.value}`}
              type="button"
              aria-label={t('exerciseFilters.remove', { name: nameOf[pill.key](pill.value) })}
              onClick={pill.remove}
            >
              {nameOf[pill.key](pill.value)}
              <MdClose aria-hidden="true" />
            </Pill>
          ))}
          {pills.length >= 2 && (
            <TextButton type="button" onClick={resetAll}>
              {t('exerciseFilters.resetAll')}
            </TextButton>
          )}
        </Pills>
      )}

      <Collapse open={open} id={`${id}-panel`}>
        <Panel>
          {grid(
            'equipment',
            t('exerciseFilters.equipment'),
            EQUIPMENT_FILTERS,
            value => filters.equipment.includes(value),
            value => onChange(toggleFilterValue(filters, 'equipment', value)),
            'equipment'
          )}
          {grid(
            'kinds',
            t('exerciseFilters.kind'),
            KIND_FILTERS,
            value => filters.kinds.includes(value),
            value => onChange(toggleFilterValue(filters, 'kinds', value)),
            'type'
          )}
          <PanelActions>
            <TextButton type="button" onClick={resetPanel} disabled={filters.equipment.length + filters.kinds.length === 0}>
              {t('exerciseFilters.panelReset')}
            </TextButton>
            <Done type="button" onClick={() => setOpen(false)}>
              {t('exerciseFilters.done')}
            </Done>
          </PanelActions>
        </Panel>
      </Collapse>

      <Summary>
        <p role="status">
          {resultCount === 1 ? t('exercisesPage.resultOne') : t('exercisesPage.results', { count: resultCount })}
        </p>
        {hasActiveFilters(filters) && pills.length < 2 && (
          <TextButton type="button" onClick={resetAll}>
            {t('exerciseFilters.reset')}
          </TextButton>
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

const TopRow = styled.div`
  display: flex;
  align-items: center;
  gap: ${space.sm};
  min-width: 0;
`;

const SearchSlot = styled.div`
  flex: 1 1 auto;
  min-width: 0;
`;

const FilterButtonWrap = styled.div`
  position: relative;
  flex-shrink: 0;
  margin-left: auto;
`;

const Badge = styled.span`
  position: absolute;
  top: -4px;
  right: -4px;
  display: grid;
  place-items: center;
  min-width: 20px;
  height: 20px;
  padding: 0 ${space.xs};
  border-radius: ${radii.pill};
  background: ${colors.primary};
  color: ${colors.onPrimary};
  font-size: 0.6875rem;
  font-weight: ${fontWeights.bold};
  font-variant-numeric: tabular-nums;
  pointer-events: none;
`;

const RowLabel = styled.p`
  color: ${colors.textMuted};
  font-size: ${fontSizes.caption};
  font-weight: ${fontWeights.bold};
`;

// With detail illustrations: a horizontally scrollable row of image chips; the
// padding keeps the focus ring and the selected edge from being clipped.
const MuscleRow = styled.div`
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: ${space.xs};
  ${props =>
    props.$images &&
    css`
      display: flex;
      gap: ${space.sm};
      padding: 4px;
      margin: -4px;
      overflow-x: auto;
      /* Swipe row: no visible scrollbar (the cut-off last chip shows there is more). */
      scrollbar-width: none;
      &::-webkit-scrollbar {
        display: none;
      }
    `}
`;

const MuscleChip = styled.button`
  ${chipMotion}
  ${glassSurface}
  ${pressable}
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 2px;
  min-width: 0;
  min-height: ${sizes.touchTarget};
  padding: 0 2px;
  border-radius: ${radii.pill};
  color: ${colors.text};
  font-size: 0.6875rem;
  font-weight: ${fontWeights.medium};
  opacity: ${props => (props.$isEmpty ? 0.55 : 1)};
  ${props =>
    props.$image &&
    css`
      flex: 0 0 4.75rem;
      padding: ${space.xs} 2px;
      border-radius: ${radii.small};
    `}
  &[aria-pressed='true'] {
    border-color: ${colors.primary};
    box-shadow: inset 0 0 0 1px ${colors.primary};
    font-weight: ${fontWeights.bold};
  }
`;

const IconSlot = styled.span`
  display: inline-grid;
  place-items: center;
  flex-shrink: 0;
  font-size: 1.25rem;
`;

const Pills = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${space.sm};
`;

// Small pill; the transparent padding of ::before brings the touch target to 44px.
const Pill = styled.button`
  ${chipMotion}
  ${glassSurface}
  ${pressable}
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: ${space.xs};
  min-height: 32px;
  padding: 0 ${space.sm} 0 ${space.md};
  border-radius: ${radii.pill};
  color: ${colors.text};
  font-size: ${fontSizes.caption};
  font-weight: ${fontWeights.medium};
  &::before {
    content: '';
    position: absolute;
    inset: -6px 0;
  }
  svg {
    font-size: 1rem;
    color: ${colors.textMuted};
  }
`;

const TextButton = styled.button`
  min-height: ${sizes.touchTarget};
  padding: 0 ${space.sm};
  border: none;
  background: none;
  color: ${colors.link};
  font-size: ${fontSizes.caption};
  font-weight: ${fontWeights.bold};
  &:disabled {
    color: ${colors.disabledText};
  }
  &:focus-visible {
    outline: 3px solid ${colors.focus};
    outline-offset: 2px;
  }
`;

const Panel = styled.div`
  display: grid;
  gap: ${space.md};
  padding: ${space.md};
  border: 1px solid ${colors.line};
  border-radius: ${radii.small};
  background-color: ${colors.panel};
`;

const PanelGroup = styled.div`
  display: grid;
  gap: ${space.sm};
  min-width: 0;
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: ${space.sm};
  @media (min-width: 560px) {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
`;

const GridChip = styled.button`
  ${chipMotion}
  ${glassSurface}
  ${pressable}
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 2px;
  min-width: 0;
  min-height: ${sizes.touchTarget};
  padding: ${space.xs};
  border-radius: ${radii.small};
  color: ${colors.text};
  font-size: ${fontSizes.caption};
  font-weight: ${fontWeights.medium};
  text-align: center;
  &[aria-pressed='true'] {
    ${primaryGlassSurface}
    font-weight: ${fontWeights.bold};
  }
  /* Zero hits: clearly "off" through a dashed edge, but text and edge keep their contrast. */
  &:disabled {
    outline: 1px dashed ${colors.textMuted};
    outline-offset: -2px;
    color: ${colors.textMuted};
    cursor: not-allowed;
  }
`;

const ChipName = styled.span`
  max-width: 100%;
  font-size: 0.75rem;
  line-height: 1.15;
`;

const Count = styled.span`
  color: inherit;
  font-size: 0.6875rem;
  font-variant-numeric: tabular-nums;
  opacity: 0.8;
`;

const PanelActions = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: ${space.sm};
`;

const Done = styled.button`
  ${primaryGlassSurface}
  ${pressable}
  min-height: ${sizes.touchTarget};
  padding: 0 ${space.xl};
  border-radius: ${radii.pill};
  font-weight: ${fontWeights.bold};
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
