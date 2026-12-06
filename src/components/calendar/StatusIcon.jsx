import styled from 'styled-components';
import { useTranslation } from '../../i18n/LanguageContext';
import { colors, fontSizes, space } from '../../styles/tokens';
import { DAY_STATUSES } from '../../utils/analysis';
import { DUMBBELL } from '../progress/dumbbell';

// Day status glyphs in the visual language of the week card (V10): trained =
// filled dumbbell, planned = solid outline in the accent colour (still ahead), missed = muted dashed outline with
// an x, other training (e.g. from Health) = small dot in a second colour. Every
// symbol has a text: in the legend, in the cell's name and in the day details,
// so status never depends on colour or shape alone.
const ICON_STATUSES = ['onPlan', 'deviated', 'other', 'missed', 'planned'];

export default function StatusIcon({ status }) {
  if (!ICON_STATUSES.includes(status)) return null;
  return (
    <Glyph viewBox="0 0 24 24" aria-hidden="true" data-status={status} $status={status}>
      {(status === 'onPlan' || status === 'deviated') && <path d={DUMBBELL} fill="currentColor" />}
      {status === 'deviated' && <circle cx="20" cy="4" r="3" fill={colors.text} />}
      {status === 'other' && <circle cx="12" cy="12" r="5" fill="currentColor" />}
      {status === 'planned' && <path d={DUMBBELL} fill="none" stroke="currentColor" strokeWidth="1.8" />}
      {status === 'missed' && <path d={DUMBBELL} fill="none" stroke="currentColor" strokeWidth="1.4" strokeDasharray="2 2" />}
      {status === 'missed' && <path d="m8.5 8.5 7 7m0-7-7 7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />}
    </Glyph>
  );
}

const GLYPH_COLORS = {
  onPlan: colors.accent,
  deviated: colors.accent,
  other: colors.muscleHighlight,
  planned: colors.accent,
  missed: colors.textMuted,
};

const Glyph = styled.svg`
  flex-shrink: 0;
  width: 1em;
  height: 1em;
  color: ${props => GLYPH_COLORS[props.$status]};
`;

// Status symbol with its text, e.g. in the day details.
export function StatusText({ status }) {
  const { t } = useTranslation();
  return (
    <Labelled>
      <StatusIcon status={status} />
      {t(`calendar.status.${status}`)}
    </Labelled>
  );
}

// Legend, always visible below the month.
export function CalendarLegend() {
  const { t } = useTranslation();
  return (
    <Legend aria-label={t('calendar.legend')}>
      {DAY_STATUSES.filter(status => ICON_STATUSES.includes(status)).map(status => (
        <li key={status}>
          <StatusText status={status} />
        </li>
      ))}
      <li>
        <Labelled>
          <TodayMark aria-hidden="true">1</TodayMark>
          {t('calendar.today')}
        </Labelled>
      </li>
    </Legend>
  );
}

const Labelled = styled.span`
  display: inline-flex;
  align-items: center;
  gap: ${space.xs};
  svg {
    font-size: 1.25rem;
  }
`;

const Legend = styled.ul`
  display: flex;
  flex-wrap: wrap;
  gap: ${space.sm} ${space.lg};
  font-size: ${fontSizes.caption};
  list-style: none;
`;

const TodayMark = styled.span`
  display: inline-flex;
  justify-content: center;
  align-items: center;
  width: 1.25rem;
  height: 1.25rem;
  border: 2px solid ${colors.text};
  border-radius: 50%;
  font-size: ${fontSizes.caption};
  line-height: 1;
`;
