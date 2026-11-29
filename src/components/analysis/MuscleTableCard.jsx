import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { MUSCLE_REGIONS, regionName } from '../figure/muscleRegions';
import { useTranslation } from '../../i18n/LanguageContext';
import { colors, fontSizes, fontWeights, sizes, space } from '../../styles/tokens';
import { paths, useFormat } from './format';
import { Card, CardTitle, Muted } from './styles';

const SHOWN = 6;

// The muscles with the most effective sets per week, as a two-column table
// ("Muskeln im Blick", mockup V7 desktop analysis), with the way to the muscle
// map. Props: regionSets ({ regionId: sets per week }), emptyText.
export function topMuscles(regionSets, nameOf, count = SHOWN) {
  return MUSCLE_REGIONS.map(region => ({ name: nameOf(region), sets: regionSets[region.id] ?? 0 }))
    .sort((a, b) => b.sets - a.sets || a.name.localeCompare(b.name))
    .slice(0, count);
}

export default function MuscleTableCard({ regionSets = {}, emptyText }) {
  const { t, language } = useTranslation();
  const format = useFormat();
  const rows = topMuscles(regionSets, region => regionName(region, language));

  return (
    <Card aria-labelledby="muscleTableTitle">
      <CardTitle id="muscleTableTitle">{t('analysis.muscleTable.title')}</CardTitle>
      <Muted>{t('analysis.muscleTable.text')}</Muted>
      {emptyText ? (
        <p>{emptyText}</p>
      ) : (
        <Table>
          <caption>{t('analysis.muscleTable.caption')}</caption>
          <thead>
            <tr>
              <th scope="col">{t('analysis.muscleTable.muscle')}</th>
              <th scope="col">{t('analysis.muscleTable.sets')}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(row => (
              <tr key={row.name}>
                <th scope="row">{row.name}</th>
                <td>{format.number(row.sets)}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
      <MapLink to={paths.muscleMap}>{t('analysis.muscleOverviewOpen')}</MapLink>
      <Muted>{t('analysis.muscleTable.note')}</Muted>
    </Card>
  );
}

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  caption {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }
  th,
  td {
    padding: ${space.sm} ${space.xs};
    border-bottom: 1px solid ${colors.line};
    text-align: left;
  }
  thead th {
    color: ${colors.textMuted};
    font-size: ${fontSizes.caption};
    font-weight: ${fontWeights.bold};
  }
  tbody th {
    font-weight: ${fontWeights.regular};
  }
  td,
  thead th:last-child {
    font-variant-numeric: tabular-nums;
    text-align: right;
  }
  td {
    font-weight: ${fontWeights.bold};
  }
`;

const MapLink = styled(Link)`
  display: inline-flex;
  align-self: flex-start;
  align-items: center;
  min-height: ${sizes.touchTarget};
  color: ${colors.link};
  font-weight: ${fontWeights.bold};
`;
