import Collapse from '../ui/Collapse';
import { useEffect, useId, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import {
  MdContentCopy,
  MdMoreVert,
  MdOutlineArchive,
  MdOutlineDeleteForever,
  MdOutlineEdit,
  MdOutlineUnarchive,
  MdShare,
  MdDownload,
} from 'react-icons/md';
import PlanDay from './PlanDay';
import PlanHints, { SafetyHint } from './PlanHints';
import { scheduleText } from './planSummary';
import SharePlanPanel from './SharePlanPanel';
import { planFileData, planFileName } from './planFile';
import { downloadJson } from '../../storage/accountExport';
import PlateButton from '../ui/PlateButton';
import { BiCalendar, BiHide, BiShow, BiDumbbell, BiPlay, BiTimeFive } from 'react-icons/bi';
import { estimateDayMinutes } from '../../utils/workoutLog';
import { dayWeekdays } from '../../utils/workoutPlan';
import { glassSurface as glassBlock, panelSurface, pressable, primaryGlassSurface, sheen } from '../ui/glass';
import { useUndo } from '../ui/UndoProvider';
import {
  colors,
  fontSizes,
  fontWeights,
  fonts,
  radii,
  sizes,
  space,
} from '../../styles/tokens';
import { floatingSurface } from '../planEditor/v5Styles';
import { useTranslation } from '../../i18n/LanguageContext';
import { copyPlan, setArchived } from '../../utils/planEditing';
import { isPlanActive, migratePlan, orderedDays } from '../../utils/workoutPlan';
import { toDateKey } from '../../utils/workoutLog';
import { routes } from '../../routes';
import { useIsGuest } from '../../auth/useAccess';
import { useAuth } from '../../auth/AuthContext';

function daysBetween(from, to) {
  const [a, b] = [from, to].map(key => {
    const [year, month, day] = key.split('-').map(Number);
    return Date.UTC(year, month - 1, day);
  });
  return Math.round((b - a) / 86400000);
}

// "today", "yesterday", "3 days ago" or a date; "never trained" without a workout.
function lastTrainedText(lastDate, today, t, language) {
  if (!lastDate) return t('plans.summary.never');
  const days = daysBetween(lastDate, today);
  if (days <= 0) return t('plans.summary.lastToday');
  if (days === 1) return t('plans.summary.lastYesterday');
  if (days < 7) return t('plans.summary.lastDaysAgo', { count: days });
  const [year, month, day] = lastDate.split('-').map(Number);
  const date = new Intl.DateTimeFormat(language, { day: 'numeric', month: 'numeric', year: '2-digit' }).format(
    new Date(year, month - 1, day)
  );
  return t('plans.summary.lastDate', { date });
}

// One plan in the list: name, a short summary, "Train" and further actions (⋮).
// Opening the card shows its days and exercises read-only; changes happen in the editor.
// The name links to the plan view (all days, muscle load and hints on one page).
export default function WorkoutPlanCard({
  plan: savedPlan,
  lastTrained = null,
  onDuplicatePlan,
  onDeletePlan,
  onRestorePlan,
  onUpdatePlan,
}) {
  const { t, language } = useTranslation();
  const isGuest = useIsGuest();
  const { isConfigured, user } = useAuth();
  // Sharing needs the backend and an account.
  const canShare = isConfigured && Boolean(user);
  const [isSharing, setIsSharing] = useState(false);
  const id = useId();
  const showUndo = useUndo();
  const navigate = useNavigate();
  const [isExpanded, setIsExpanded] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const menuButtonRef = useRef(null);
  const plan = migratePlan(savedPlan);
  const name = plan.nameOfWorkout;
  const isActive = isPlanActive(plan);
  const days = orderedDays(plan);
  const exerciseCount = plan.days.reduce((sum, day) => sum + day.entries.length, 0);

  const schedule = scheduleText(plan, t, language);

  // The menu closes with Escape (focus back to ⋮) and with a tap outside.
  useEffect(() => {
    if (!isMenuOpen) return undefined;
    function handleKey(event) {
      if (event.key === 'Escape') {
        setIsMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    }
    function handlePointer(event) {
      if (!menuRef.current?.contains(event.target) && !menuButtonRef.current?.contains(event.target)) {
        setIsMenuOpen(false);
      }
    }
    document.addEventListener('keydown', handleKey);
    document.addEventListener('pointerdown', handlePointer);
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.removeEventListener('pointerdown', handlePointer);
    };
  }, [isMenuOpen]);

  function run(action) {
    setIsMenuOpen(false);
    action();
  }

  function handleArchive(archived) {
    onUpdatePlan(setArchived(savedPlan, archived));
    showUndo(t(archived ? 'plans.archivedNotice' : 'plans.unarchivedNotice', { name }), () =>
      onUpdatePlan(savedPlan)
    );
  }

  function handleDeletePlan() {
    onDeletePlan(plan.id);
    showUndo(t('plans.deleted', { name }), () => onRestorePlan(savedPlan, 'add'));
  }

  const archiveLabel = t(isActive ? 'plans.archivePlan' : 'plans.unarchivePlan', { name });

  const trainingDays = plan.days.filter(day => day.entries.length > 0);
  const minuteList = trainingDays.map(estimateDayMinutes).filter(Boolean);
  const minutes = minuteList.length ? Math.round(minuteList.reduce((a, b) => a + b, 0) / minuteList.length / 5) * 5 || 5 : null;
  const perWeek =
    plan.schedule.type === 'rotation'
      ? plan.schedule.daysPerWeek ?? Math.max(1, Math.min(7, plan.days.length))
      : new Set(plan.days.flatMap(dayWeekdays)).size || plan.days.length;
  const facts = [
    { Icon: BiCalendar, text: t('plans.fact.perWeekShort', { n: perWeek }), label: t('plans.fact.perWeek', { n: perWeek }) },
    minutes ? { Icon: BiTimeFive, text: `${minutes}′`, label: t('plans.fact.minutes', { n: minutes }) } : null,
    { Icon: BiDumbbell, text: exerciseCount, label: t('plans.fact.exercises', { n: exerciseCount }) },
  ].filter(Boolean);
  const lastText = lastTrainedText(lastTrained, toDateKey(), t, language);

  return (
    <Card>
      <Cover>
        <Title>
          <TitleLink to={routes.planView(plan.id)}>{name}</TitleLink>
        </Title>
        <FactList>
          {facts.map(({ Icon, text, label }) => (
            <Fact key={label}>
              <VisuallyHidden>{label}</VisuallyHidden>
              <Icon aria-hidden="true" />
              <span aria-hidden="true">{text}</span>
            </Fact>
          ))}
        </FactList>
        <Summary>{[schedule, lastText].filter(Boolean).join(' · ')}</Summary>
      </Cover>
      <Head>
        <Actions>
          {isActive && !isGuest && (
            <TrainButton
              type="button"
              aria-label={t('plans.train', { name })}
              onClick={() => navigate(routes.diaryForPlan(plan.id))}
            >
              <BiPlay aria-hidden="true" />
              {t('plans.startShort')}
            </TrainButton>
          )}
          <PlateButton
            ref={menuButtonRef}
            aria-label={t('plans.more', { name })}
            title={t('plans.more', { name })}
            aria-expanded={isMenuOpen}
            aria-controls={`${id}-menu`}
            onClick={() => setIsMenuOpen(open => !open)}
          >
            <MdMoreVert aria-hidden="true" />
          </PlateButton>
          <PlateButton
            aria-label={t(isExpanded ? 'common.hide' : 'common.show', { name })}
            aria-expanded={isExpanded}
            onClick={() => setIsExpanded(!isExpanded)}
          >
            {isExpanded ? <BiHide aria-hidden="true" /> : <BiShow aria-hidden="true" />}
          </PlateButton>
        </Actions>
        {isMenuOpen && (
          <Menu id={`${id}-menu`} ref={menuRef}>
            <li>
              <MenuItem type="button" onClick={() => run(() => navigate(routes.editPlan(plan.id)))}>
                <MdOutlineEdit aria-hidden="true" />
                <span aria-hidden="true">{t('plans.menu.edit')}</span>
                <VisuallyHidden>{t('plans.edit', { name })}</VisuallyHidden>
              </MenuItem>
            </li>
            <li>
              <MenuItem
                type="button"
                onClick={() => run(() => onDuplicatePlan(copyPlan(plan, t('plans.copyName', { name }))))}
              >
                <MdContentCopy aria-hidden="true" />
                <span aria-hidden="true">{t('plans.menu.duplicate')}</span>
                <VisuallyHidden>{t('plans.duplicate', { name })}</VisuallyHidden>
              </MenuItem>
            </li>
            <li>
              <MenuItem type="button" onClick={() => run(() => downloadJson(planFileData(plan), planFileName(plan)))}>
                <MdDownload aria-hidden="true" />
                <span aria-hidden="true">{t('planFile.menu')}</span>
                <VisuallyHidden>{t('planFile.menuName', { name })}</VisuallyHidden>
              </MenuItem>
            </li>
            {canShare && (
              <li>
                <MenuItem type="button" onClick={() => run(() => setIsSharing(true))}>
                  <MdShare aria-hidden="true" />
                  <span aria-hidden="true">{t('planShare.menu')}</span>
                  <VisuallyHidden>{t('planShare.menuName', { name })}</VisuallyHidden>
                </MenuItem>
              </li>
            )}
            <li>
              <MenuItem type="button" onClick={() => run(() => handleArchive(isActive))}>
                {isActive ? <MdOutlineArchive aria-hidden="true" /> : <MdOutlineUnarchive aria-hidden="true" />}
                <span aria-hidden="true">{t(isActive ? 'plans.menu.archive' : 'plans.menu.unarchive')}</span>
                <VisuallyHidden>{archiveLabel}</VisuallyHidden>
              </MenuItem>
            </li>
            <Divider aria-hidden="true" />
            <li>
              <MenuItem type="button" $isDanger onClick={() => run(handleDeletePlan)}>
                <MdOutlineDeleteForever aria-hidden="true" />
                <span aria-hidden="true">{t('plans.menu.delete')}</span>
                <VisuallyHidden>{t('plans.delete', { name })}</VisuallyHidden>
              </MenuItem>
            </li>
          </Menu>
        )}
      </Head>
      {isSharing && (
        <SharePlanPanel
          plan={savedPlan}
          onClose={() => {
            setIsSharing(false);
            menuButtonRef.current?.focus();
          }}
        />
      )}
      {/* Safety hints stay visible, also when the plan is collapsed. */}
      <SafetyHint hints={plan.hints} />
      <Collapse open={isExpanded}>
        <>
          {plan.description && <Description>{plan.description}</Description>}
          <PlanHints hints={plan.hints} />
          <DayList>
            {days.map(day => (
              <PlanDay key={day.id} day={day} schedule={plan.schedule} />
            ))}
          </DayList>
        </>
      </Collapse>
    </Card>
  );
}

// A plan is a dark panel (V10): cover with name and fact chips, then actions.
const Card = styled.article`
  display: flex;
  flex-direction: column;
  gap: ${space.md};
  padding: ${space.md};
  border-radius: ${radii.large};
  ${panelSurface}
`;

const Cover = styled.div`
  display: grid;
  gap: ${space.sm};
  padding: ${space.md};
  border-radius: ${radii.small};
  background: linear-gradient(135deg, ${colors.glassEdge}, transparent 70%);
`;

const Head = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  gap: ${space.sm};
`;

const Title = styled.h2`
  font-family: ${fonts.heading};
  font-size: 1.75rem;
  font-weight: ${fontWeights.display};
  line-height: 1.05;
  text-transform: uppercase;
`;

// Long names: at most two lines. The link fills the touch height of the row.
const TitleLink = styled(Link)`
  display: -webkit-box;
  min-height: ${sizes.touchTarget};
  overflow: hidden;
  color: inherit;
  overflow-wrap: anywhere;
  text-decoration: none;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  &:focus-visible {
    outline: 3px solid ${colors.focus};
    outline-offset: 3px;
  }
`;

const Summary = styled.p`
  color: ${colors.textMuted};
  font-size: ${fontSizes.caption};
  font-variant-numeric: tabular-nums;
`;

const FactList = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${space.sm};
`;

const Fact = styled.span`
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 38px;
  padding: 0 12px;
  border-radius: 14px;
  color: ${colors.text};
  font-size: 0.9375rem;
  font-weight: ${fontWeights.bold};
  ${glassBlock}
  svg {
    width: 17px;
    height: 17px;
    color: ${colors.accent};
  }
`;

const Actions = styled.div`
  display: flex;
  flex: 1;
  align-items: center;
  gap: ${space.sm};
  min-width: 0;
`;

const TrainButton = styled.button`
  display: flex;
  flex: 1;
  justify-content: center;
  align-items: center;
  gap: ${space.xs};
  min-height: 52px;
  padding: 0 ${space.md};
  border-radius: ${radii.pill};
  font-weight: ${fontWeights.bold};
  ${primaryGlassSurface}
  ${sheen(true)}
  ${pressable}
  svg {
    position: relative;
    z-index: 1;
    font-size: 1.5rem;
  }
`;

const Menu = styled.ul`
  position: absolute;
  top: calc(${sizes.touchTarget} + ${space.xs});
  right: 0;
  z-index: 2;
  min-width: 12rem;
  padding: ${space.xs} 0;
  border-radius: ${radii.small};
  ${floatingSurface}
  list-style: none;
`;

const MenuItem = styled.button`
  display: flex;
  align-items: center;
  gap: ${space.sm};
  width: 100%;
  min-height: ${sizes.touchTarget};
  padding: 0 ${space.md};
  border: none;
  background: none;
  color: ${props => (props.$isDanger ? colors.error : colors.text)};
  font-weight: ${fontWeights.medium};
  text-align: left;
  svg {
    flex-shrink: 0;
    font-size: 1.25rem;
  }
  &:hover {
    background-color: ${colors.surfaceMuted};
  }
`;

const Divider = styled.li`
  margin: ${space.xs} 0;
  border-top: 1px solid ${colors.surfaceMuted};
`;

const VisuallyHidden = styled.span`
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
`;

const Description = styled.p`
  color: ${colors.textMuted};
`;

const DayList = styled.ul`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: ${space.md};
  list-style: none;
`;
