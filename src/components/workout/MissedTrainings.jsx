import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { MdEventBusy } from 'react-icons/md';
import { useTranslation } from '../../i18n/LanguageContext';
import { routes } from '../../routes';
import { colors, fontSizes, fontWeights, radii, sizes, space } from '../../styles/tokens';
import { dayTitle } from '../../utils/workoutPlan';
import SkipDialog from '../diary/SkipDialog';
import Button from '../ui/Button';
import { panelSurface } from '../ui/glass';

// Planned trainings of this week that were missed so far (E108): each can be
// caught up today (it then counts as moved and covers its planned day), done on
// another day (diary form with date) or marked as skipped. Plain look, V9 follows.
// sessions: from openSessionsOfWeek; plans: migrated active plans.
export default function MissedTrainings({ sessions, plans, onCatchUp, onSkip }) {
  const { t, language } = useTranslation();
  const headingRef = useRef(null);
  const [skipping, setSkipping] = useState(null);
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

  return (
    <Card aria-labelledby="missedTitle">
      <Title id="missedTitle" ref={headingRef} tabIndex={-1}>
        {t('missed.title')}
      </Title>
      <List>
        {items.map(item => (
          <li key={`${item.session.planId}-${item.session.dayId}-${item.session.date}`}>
            <Name>{nameOf(item)}</Name>
            <Hint>{t('missed.plannedFor', { date: dateText(item.session.date) })}</Hint>
            <Actions>
              <Button onClick={() => onCatchUp(item)}>{t('missed.catchUp')}</Button>
              <Button as={Link} to={routes.diaryForPlan(item.plan.id)} $variant="secondary">
                {t('missed.otherDay')}
              </Button>
              <Button $variant="secondary" aria-haspopup="dialog" onClick={() => setSkipping(item)}>
                <MdEventBusy aria-hidden="true" />
                {t('missed.skip')}
              </Button>
            </Actions>
          </li>
        ))}
      </List>
      {skipping && (
        <SkipDialog
          subject={`${nameOf(skipping)} · ${dateText(skipping.session.date)}`}
          onConfirm={confirmSkip}
          onCancel={() => setSkipping(null)}
          fallbackFocusRef={headingRef}
        />
      )}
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
  gap: ${space.md};
  list-style: none;
  li {
    display: grid;
    gap: ${space.xs};
  }
`;

const Name = styled.p`
  font-weight: ${fontWeights.bold};
`;

const Hint = styled.p`
  color: ${colors.textMuted};
  font-size: ${fontSizes.caption};
`;

const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${space.sm};
  & > * {
    min-height: ${sizes.touchTarget};
  }
`;
