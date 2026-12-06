import styled from 'styled-components';
import {
  MdFitnessCenter,
  MdLayers,
  MdLocalFireDepartment,
  MdRepeat,
} from 'react-icons/md';
import { useTranslation } from '../../i18n/LanguageContext';
import {
  colors,
  fonts,
  fontWeights,
  radii,
  sizes,
  space,
} from '../../styles/tokens';
import { compareValues } from '../../utils/analysis';
import { glassSurface, panelSurface, pressable, sheen } from '../ui/glass';
import CardHeader from './CardHeader';
import { useFormat } from './format';
import { Card } from './styles';

const ICONS = {
  workouts: MdFitnessCenter,
  sets: MdRepeat,
  volume: MdLayers,
  streak: MdLocalFireDepartment,
};

// The big numbers on top of the analysis (V10): four glass tiles with an icon, the
// number in the heading font and a tiny label; the change to the previous period
// is a small chip. A tap jumps to the chart of the number (onSelect(key)).
export default function KpiTiles({
  kpis,
  compare,
  streak,
  emptyText,
  onSelect,
}) {
  const { t } = useTranslation();
  const format = useFormat();
  const byKey = Object.fromEntries(kpis.map(kpi => [kpi.key, kpi]));

  function comparison(kpi) {
    const result = compareValues(kpi.value, kpi.previous);
    if (!result) return null;
    if (result.isNew) return { text: t('analysis.kpi.new'), direction: 1 };
    if (result.difference === 0 || result.percent === null)
      return { text: t('analysis.kpi.same'), direction: 0 };
    const up = result.difference > 0;
    const amount = `${format.number(Math.abs(result.percent) * 100, 0)} %`;
    return {
      text: t('analysis.kpi.vsPrevious', {
        arrow: up ? '▲' : '▼',
        percent: amount,
      }),
      direction: up ? 1 : -1,
    };
  }

  const tiles = [
    {
      key: 'workouts',
      value: format.number(byKey.workouts.value, 0),
      label: t('analysis.kpi.workouts'),
      kpi: byKey.workouts,
    },
    {
      key: 'sets',
      value: format.number(byKey.sets.value, 0),
      label: t('analysis.kpi.sets'),
      kpi: byKey.sets,
    },
    {
      key: 'volume',
      // Tonnes: a volume of 12 400 kg reads 12.4 t.
      value: `${format.number(byKey.volume.value / 1000, byKey.volume.value >= 10000 ? 1 : 2)} t`,
      label: t('analysis.kpi.volume'),
      kpi: byKey.volume,
    },
    {
      key: 'streak',
      value: format.number(streak.current, 0),
      label: t('analysis.streak.current'),
      kpi: null,
    },
  ];

  return (
    <Card aria-labelledby="kpiTitle">
      <CardHeader
        id="kpiTitle"
        title={t('analysis.kpi.title')}
        info={!emptyText && !compare ? t('analysis.kpi.comparisonHint') : null}
      />
      {emptyText ? (
        <p>{emptyText}</p>
      ) : (
        <Grid>
          {tiles.map(tile => {
            const Icon = ICONS[tile.key];
            const change = compare && tile.kpi ? comparison(tile.kpi) : null;
            return (
              <Tile key={tile.key} onClick={() => onSelect?.(tile.key)}>
                <Icon aria-hidden="true" />
                <Big>{tile.value}</Big>
                <Label>{tile.label}</Label>
                {change && (
                  <Change $direction={change.direction}>{change.text}</Change>
                )}
              </Tile>
            );
          })}
        </Grid>
      )}
    </Card>
  );
}

// A number on a calm panel (not tappable), e.g. the key numbers of an exercise.
// Value and label are read together.
export function StatTile({ value, unit }) {
  return (
    <Stat>
      <StatValue>{value}</StatValue>
      <StatLabel>{unit}</StatLabel>
    </Stat>
  );
}

export const StatGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(9rem, 100%), 1fr));
  gap: ${space.sm};
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: ${space.sm};
  @media (min-width: 720px) {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
`;

const Tile = styled.button.attrs({ type: 'button' })`
  display: grid;
  grid-template-columns: auto 1fr;
  align-items: center;
  align-content: start;
  gap: ${space.xs} ${space.sm};
  min-width: ${sizes.touchTarget};
  min-height: 112px;
  padding: ${space.md} ${space.lg};
  border-radius: ${radii.large};
  color: ${colors.text};
  font: inherit;
  text-align: left;
  ${glassSurface}
  ${sheen()}
  ${pressable}
  svg {
    position: relative;
    z-index: 1;
    grid-column: 1;
    color: ${colors.accent};
    font-size: 1.5rem;
  }
  & > * {
    position: relative;
    z-index: 1;
  }
`;

const Big = styled.span`
  grid-column: 1 / -1;
  grid-row: 2;
  overflow-wrap: anywhere;
  font-family: ${fonts.heading};
  font-size: 2.5rem;
  font-weight: ${fontWeights.display};
  font-variant-numeric: tabular-nums;
  line-height: 1;
`;

const Label = styled.span`
  grid-column: 1 / -1;
  grid-row: 3;
  color: ${colors.textMuted};
  font-size: 0.75rem;
  font-weight: ${fontWeights.medium};
  letter-spacing: 0.04em;
  text-transform: uppercase;
`;

const Change = styled.span`
  grid-column: 1 / -1;
  grid-row: 4;
  justify-self: start;
  padding: 2px ${space.sm};
  border-radius: ${radii.pill};
  background-color: ${colors.surfaceMuted};
  color: ${props => (props.$direction > 0 ? colors.accent : props.$direction < 0 ? colors.warn : colors.textMuted)};
  font-size: 0.75rem;
  font-weight: ${fontWeights.bold};
`;

const StatLabel = styled.span`
  color: ${colors.textMuted};
  font-size: 0.75rem;
  font-weight: ${fontWeights.medium};
  letter-spacing: 0.04em;
  text-transform: uppercase;
`;

const Stat = styled.p`
  display: flex;
  flex-direction: column;
  gap: ${space.xs};
  min-width: 0;
  padding: ${space.md} ${space.lg};
  border-radius: ${radii.large};
  ${panelSurface}
`;

const StatValue = styled.span`
  overflow-wrap: anywhere;
  font-family: ${fonts.heading};
  font-size: 2rem;
  font-weight: ${fontWeights.display};
  font-variant-numeric: tabular-nums;
  line-height: 1.05;
`;
