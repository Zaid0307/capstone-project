import { useState } from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { MdExpandMore } from 'react-icons/md';
import {
  colors,
  fontSizes,
  fontWeights,
  radii,
  sizes,
  space,
} from '../../styles/tokens';
import { glassSurface, pressable } from '../ui/glass';
import { useTranslation } from '../../i18n/LanguageContext';
import { paths } from './format';

// One horizontal bar per muscle group with the guide zone (e.g. 10-20 sets) drawn
// as a hatched band behind it, the target of the plans as a vertical tick and the
// number at the end. A tap opens the exercises of the group.
// items: [{ key, label, value, valueLabel, target, exercises: [{ key, name, sets }] }]
export default function BulletBars({ items, band, titleId, descriptionId }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(null);
  const top =
    Math.max(
      band ? band[1] * 1.25 : 0,
      ...items.flatMap(item => [item.value, item.target ?? 0])
    ) || 1;
  const percent = value => `${Math.min(100, (value / top) * 100)}%`;
  return (
    <List
      role="group"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
    >
      {items.map(item => {
        const isOpen = open === item.key;
        const inZone = band && item.value >= band[0];
        return (
          <li key={item.key}>
            <Row
              type="button"
              aria-expanded={isOpen}
              aria-controls={isOpen ? `${item.key}-exercises` : undefined}
              onClick={() => setOpen(isOpen ? null : item.key)}
            >
              <Label>{item.label}</Label>
              <Track aria-hidden="true">
                {band && (
                  <Band
                    style={{
                      left: percent(band[0]),
                      width: `calc(${percent(band[1])} - ${percent(band[0])})`,
                    }}
                  />
                )}
                <Fill $inZone={inZone} style={{ width: percent(item.value) }} />
                {item.target > 0 && (
                  <Target style={{ left: percent(item.target) }} />
                )}
              </Track>
              <Value>{item.valueLabel}</Value>
              <Chevron $open={isOpen} aria-hidden="true" />
            </Row>
            {isOpen && (
              <Exercises id={`${item.key}-exercises`}>
                {item.exercises?.length ? (
                  item.exercises.map(exercise => (
                    <li key={exercise.key}>
                      <Link to={paths.exercise(exercise.key)}>
                        {exercise.name}
                      </Link>
                      <span>{exercise.sets}</span>
                    </li>
                  ))
                ) : (
                  <li>{t('analysis.groupSets.noExercises')}</li>
                )}
              </Exercises>
            )}
          </li>
        );
      })}
    </List>
  );
}

const List = styled.ul`
  display: grid;
  gap: ${space.xs};
  min-width: 0;
  list-style: none;
`;

const Row = styled.button`
  display: grid;
  grid-template-columns: minmax(4rem, 5.5rem) minmax(0, 1fr) 2.75rem 1.25rem;
  align-items: center;
  gap: ${space.sm};
  width: 100%;
  min-height: ${sizes.touchTarget};
  padding: 0 ${space.sm};
  border: 0;
  border-radius: ${radii.small};
  background: transparent;
  color: ${colors.text};
  font: inherit;
  text-align: left;
  ${pressable}
  &:hover {
    background-color: ${colors.surfaceMuted};
  }
`;

const Label = styled.span`
  min-width: 0;
  overflow: hidden;
  font-size: ${fontSizes.caption};
  font-weight: ${fontWeights.medium};
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const Track = styled.span`
  position: relative;
  display: block;
  height: 22px;
`;

// The guide zone: diagonal hatching between two edge lines.
const Band = styled.span`
  position: absolute;
  top: 0;
  bottom: 0;
  border-radius: 6px;
  border-left: 1.5px solid ${colors.accentLine};
  border-right: 1.5px solid ${colors.accentLine};
  background: repeating-linear-gradient(
    135deg,
    ${colors.accentSoft} 0 3px,
    transparent 3px 7px
  );
`;

const Fill = styled.span`
  position: absolute;
  top: 5px;
  bottom: 5px;
  left: 0;
  min-width: 2px;
  border-radius: 0 8px 8px 0;
  background: ${props => (props.$inZone ? `linear-gradient(90deg, ${colors.accentLine}, ${colors.accent})` : colors.textMuted)};
  box-shadow: ${props => (props.$inZone ? `0 0 12px ${colors.accentGlow}` : 'none')};
`;

const Target = styled.span`
  position: absolute;
  top: -3px;
  bottom: -3px;
  width: 0;
  border-left: 3px solid ${colors.text};
`;

const Value = styled.span`
  font-size: ${fontSizes.lead};
  font-weight: ${fontWeights.bold};
  font-variant-numeric: tabular-nums;
  text-align: right;
`;

const Chevron = styled(MdExpandMore)`
  color: ${colors.textMuted};
  transform: ${props => (props.$open ? 'rotate(180deg)' : 'none')};
  @media (prefers-reduced-motion: no-preference) {
    transition: transform 180ms;
  }
`;

const Exercises = styled.ul`
  display: grid;
  gap: ${space.xs};
  margin: ${space.xs} 0 ${space.sm};
  padding: ${space.sm} ${space.md};
  border-radius: ${radii.small};
  list-style: none;
  font-size: ${fontSizes.caption};
  ${glassSurface}
  li {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: ${space.sm};
    min-height: ${sizes.touchTarget};
  }
  a {
    min-width: 0;
    color: ${colors.text};
    font-weight: ${fontWeights.medium};
    overflow-wrap: anywhere;
  }
  span {
    color: ${colors.textMuted};
    font-variant-numeric: tabular-nums;
  }
`;
