import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { BiCalendar, BiChevronDown, BiPlay } from 'react-icons/bi';
import { MdEventBusy } from 'react-icons/md';
import { useTranslation } from '../../i18n/LanguageContext';
import { routes } from '../../routes';
import { colors, fontSizes, fonts, fontWeights, radii, space } from '../../styles/tokens';
import { dayTitle } from '../../utils/workoutPlan';
import SkipDialog from '../diary/SkipDialog';
import Presence from '../ui/Presence';
import Collapse from '../ui/Collapse';
import PlateButton from '../ui/PlateButton';
import { glassSurface, panelSurface, pressable, sheen } from '../ui/glass';

// At most this many open trainings are listed at first; the rest sits behind "+n".
const VISIBLE = 3;

// Planned trainings of this week that were missed so far (E108): each can be
// caught up today (it then counts as moved and covers its planned day), done on
// another day (diary form with date) or marked as skipped. V10: a compact row
// per training (date block, name) and three plate buttons.
// sessions: from openSessionsOfWeek; plans: migrated active plans.
export default function MissedTrainings({ sessions, plans, onCatchUp, onSkip }) {
  const { t, language } = useTranslation();
  const headingRef = useRef(null);
  const [skipping, setSkipping] = useState(null);
  const [showAll, setShowAll] = useState(false);
  const items = sessions
    .map(session => {
      const plan = plans.find(item => item.id === session.planId);
      const day = plan?.days.find(item => item.id === session.dayId);
      return plan && day ? { session, plan, day } : null;
    })
    .filter(Boolean);
  if (items.length === 0) return null;

  const dateText = date => new Date(`${date}T12:00:00`).toLocaleDateString(language, { weekday: 'long', day: 'numeric', month: 'numeric' });
  const nameOf = ({ plan, day }) => [plans.length > 1 ? plan.nameOfWorkout : null, day.name || dayTitle(day, plan.schedule, t)].filter(Boolean).join(' · ');

  function confirmSkip(note) {
    const item = skipping;
    setSkipping(null);
    onSkip(item, note);
  }

  const renderItem = item => {
    const date = new Date(`${item.session.date}T12:00:00`);
    return (
      <Row key={`${item.session.planId}-${item.session.dayId}-${item.session.date}`}>
        <DateBlock aria-hidden="true">
          <b>{date.getDate()}</b>
          <small>{date.toLocaleDateString(language, { weekday: 'short' })}</small>
        </DateBlock>
        <Name>
          {plans.length > 1 && <Plan>{item.plan.nameOfWorkout}</Plan>}
          <span>{item.day.name || dayTitle(item.day, item.plan.schedule, t)}</span>
          <ScreenReaderDate>{t('missed.plannedFor', { date: dateText(item.session.date) })}</ScreenReaderDate>
        </Name>
        <Actions>
          <PlateButton $variant="volt" aria-label={t('missed.catchUp')} onClick={() => onCatchUp(item)}>
            <BiPlay aria-hidden="true" />
          </PlateButton>
          <PlateButton as={Link} to={routes.diaryForPlan(item.plan.id)} aria-label={t('missed.otherDay')}>
            <BiCalendar aria-hidden="true" />
          </PlateButton>
          <PlateButton aria-label={t('missed.skip')} aria-haspopup="dialog" onClick={() => setSkipping(item)}>
            <MdEventBusy aria-hidden="true" />
          </PlateButton>
        </Actions>
      </Row>
    );
  };

  const rest = items.slice(VISIBLE);

  return (
    <Card aria-labelledby="missedTitle">
      <Title id="missedTitle" ref={headingRef} tabIndex={-1}>
        {t('missed.title')}
      </Title>
      <List>
        {items.slice(0, VISIBLE).map(renderItem)}
      </List>
      {rest.length > 0 && (
        <>
          <MoreRow type="button" aria-expanded={showAll} onClick={() => setShowAll(!showAll)}>
            <b>{showAll ? t('missed.less') : t('missed.more', { n: rest.length })}</b>
            <BiChevronDown aria-hidden="true" data-open={showAll} />
          </MoreRow>
          <Collapse open={showAll}>
            <List>{rest.map(renderItem)}</List>
          </Collapse>
        </>
      )}
      <Presence show={Boolean(skipping)}>
        <SkipDialog
          subject={skipping ? `${nameOf(skipping)} · ${dateText(skipping.session.date)}` : ''}
          onConfirm={confirmSkip}
          onCancel={() => setSkipping(null)}
          fallbackFocusRef={headingRef}
        />
      </Presence>
    </Card>
  );
}

const Card = styled.section`
  display: grid;
  gap: ${space.md};
  padding: ${space.lg};
  border-radius: ${radii.large};
  ${panelSurface}
`;

const Title = styled.h2`
  font-size: ${fontSizes.section};
`;

const List = styled.ul`
  display: grid;
  gap: ${space.sm};
  list-style: none;
`;

const Row = styled.li`
  display: grid;
  grid-template-columns: 2.75rem minmax(0, 1fr);
  align-items: center;
  gap: ${space.xs} ${space.md};
  padding: ${space.sm} ${space.md};
  border-radius: ${radii.small};
  ${glassSurface}
`;

// Big day number with the weekday below, as in the diary.
const DateBlock = styled.span`
  display: grid;
  flex-shrink: 0;
  justify-items: center;
  width: 2.75rem;
  line-height: 1;
  b {
    font-family: ${fonts.heading};
    font-size: 1.75rem;
    font-weight: ${fontWeights.display};
    font-variant-numeric: tabular-nums;
  }
  small {
    margin-top: 2px;
    color: ${colors.textMuted};
    font-size: 0.75rem;
    text-transform: uppercase;
  }
`;

const Name = styled.p`
  display: grid;
  min-width: 0;
  font-weight: ${fontWeights.bold};
  line-height: 1.2;
  overflow-wrap: anywhere;
  & > span:last-of-type {
    display: -webkit-box;
    overflow: hidden;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
  }
`;

const Plan = styled.span`
  color: ${colors.textMuted};
  font-size: 0.75rem;
  font-weight: ${fontWeights.regular};
`;

const ScreenReaderDate = styled.span`
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
`;

// Three small plates side by side.
const Actions = styled.div`
  grid-column: 2;
  display: flex;
  justify-content: flex-end;
  gap: ${space.xs};
  button,
  a {
    width: 44px;
    height: 44px;
    min-width: 44px;
    min-height: 44px;
    font-size: 1.25rem;
    &::before {
      inset: 5px;
    }
  }
`;

const MoreRow = styled.button`
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 48px;
  padding: 0 ${space.lg};
  border-radius: ${radii.small};
  color: ${colors.text};
  font: inherit;
  ${glassSurface}
  ${sheen()}
  ${pressable}
  svg {
    position: relative;
    z-index: 1;
    color: ${colors.accent};
    font-size: 1.5rem;
    transition: transform 0.2s;
  }
  svg[data-open='true'] {
    transform: rotate(180deg);
  }
`;
