import { staggerChildren } from '../../styles/motion';
import styled from 'styled-components';
import { useTranslation } from '../../i18n/LanguageContext';
import { colors, fontSizes, fontWeights, radii,  space } from '../../styles/tokens';
import { glassSurface, pressable } from '../ui/glass';
import { countsForWeek } from '../../utils/analysis/activity';
import { workoutTitle } from '../analysis/format';
import StatusIcon from './StatusIcon';

// One week as a list of seven days (Monday first): date, status with text and the
// trainings of the day. Choosing a day shows its details below, like in the month.
export default function WeekView({ week, selectedDate, onSelect, labelOf, format, titleId }) {
  const { t } = useTranslation();
  return (
    <Days aria-labelledby={titleId}>
      {week.days.map(day => {
        const trained = day.workouts.filter(countsForWeek);
        return (
          <li key={day.date}>
            <Day
              type="button"
              aria-label={labelOf(day)}
              aria-pressed={day.date === selectedDate}
              aria-current={day.isToday ? 'date' : undefined}
              onClick={() => onSelect(day.date)}
            >
              <Glyph aria-hidden="true">
                {day.status === 'rest' ? <RestDot /> : <StatusIcon status={day.status} />}
              </Glyph>
              <Text>
                <DateText $isToday={day.isToday}>{format.dateLong(day.date)}</DateText>
                {trained.length > 0 && (
                  <Small aria-hidden="true">{trained.map(workout => workoutTitle(workout, t)).join(', ')}</Small>
                )}
              </Text>
            </Day>
          </li>
        );
      })}
    </Days>
  );
}

const Days = styled.ol`
  display: grid;
  gap: ${space.xs};
  list-style: none;
  ${staggerChildren()}
`;

// One glass row per day: the state glyph first, then the date and what was trained.
const Day = styled.button`
  display: flex;
  align-items: center;
  gap: ${space.md};
  width: 100%;
  min-height: 56px;
  padding: ${space.sm} ${space.md};
  border: 2px solid transparent;
  border-radius: ${radii.small};
  color: ${colors.text};
  text-align: left;
  overflow-wrap: anywhere;
  ${glassSurface}
  ${pressable}
  &[aria-current='date'] {
    border-color: ${colors.text};
  }
  &[aria-pressed='true'] {
    border-color: ${colors.accent};
    background: ${colors.accentSoft};
  }
`;

const Glyph = styled.span`
  display: inline-grid;
  place-items: center;
  flex-shrink: 0;
  width: 2rem;
  font-size: 1.75rem;
`;

const RestDot = styled.i`
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: ${colors.surfaceStrong};
`;

const Text = styled.span`
  display: grid;
  gap: 2px;
  min-width: 0;
`;

const DateText = styled.span`
  font-weight: ${props => (props.$isToday ? fontWeights.bold : fontWeights.medium)};
`;

const Small = styled.span`
  color: ${colors.textMuted};
  font-size: ${fontSizes.caption};
`;
