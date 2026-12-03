import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { panelSurface } from '../ui/glass';
import ListRow from '../ui/ListRow';
import { goalName } from './GoalsCard';
import useSyncedEntries from './useSyncedEntries';
import { useIsGuest } from '../../auth/useAccess';
import { evaluateGoal } from '../../utils/goals';
import { routes } from '../../routes';
import { colors, fontSizes, fontWeights, radii, sizes, space } from '../../styles/tokens';
import { useTranslation } from '../../i18n/LanguageContext';

const MAX_GOALS = 2;

// "Your goals" on the start page (E113): at most two active goals that are not
// reached yet, each with progress and forecast from utils/goals.js; a tap opens
// the progress page. Without active goals a quiet hint, for signed-in users
// only (guests see nothing).
export default function TodayGoals({ plans, workouts, today }) {
  const { t, language } = useTranslation();
  const isGuest = useIsGuest();
  const goals = useSyncedEntries('goal');
  const body = useSyncedEntries('body');
  const shown = useMemo(() => {
    const context = { workouts, plans, bodyEntries: body.entries, today };
    return goals.entries
      .filter(goal => !goal.reachedAt)
      .map(goal => ({ goal, result: evaluateGoal(goal, context) }))
      .filter(({ result }) => !result.reached)
      .slice(0, MAX_GOALS);
  }, [goals.entries, body.entries, workouts, plans, today]);

  if (isGuest) return null;
  const date = value => new Date(`${value}T12:00:00`).toLocaleDateString(language, { day: 'numeric', month: 'numeric' });

  if (shown.length === 0) {
    return goals.entries.length === 0 ? <Hint to={routes.progress}>{t('today.goals.set')}</Hint> : null;
  }
  return (
    <Card aria-labelledby="today-goals-title">
      <Heading id="today-goals-title">{t('today.goals.title')}</Heading>
      <List>
        {shown.map(({ goal, result }) => (
          <li key={goal.id}>
            <ListRow
              to={routes.progress}
              title={goalName(goal, t, language)}
              description={`${result.percent} % · ${t(`goals.status.${result.status}`, { date: result.forecast ? date(result.forecast) : '' })}`}
            />
          </li>
        ))}
      </List>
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

const Heading = styled.h2`
  font-size: ${fontSizes.section};
  font-weight: ${fontWeights.bold};
`;

const List = styled.ul`
  display: grid;
  gap: ${space.sm};
  padding: 0;
  list-style: none;
`;

const Hint = styled(Link)`
  display: inline-flex;
  align-items: center;
  min-height: ${sizes.touchTarget};
  color: ${colors.link};
  font-size: ${fontSizes.body};
  font-weight: ${fontWeights.medium};
`;
