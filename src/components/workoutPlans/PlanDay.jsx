import Collapse from '../ui/Collapse';
import { useState } from 'react';
import styled from 'styled-components';
import ItemHeader from '../ui/ItemHeader';
import PlateButton from '../ui/PlateButton';
import { BiHide, BiShow } from 'react-icons/bi';
import { panelSurface } from '../ui/glass';
import { colors, fontSizes, fontWeights, radii, space } from '../../styles/tokens';
import PlanEntryProgress, { AverageProgress } from './PlanEntryProgress';
import { averageProgress, entryProgress } from '../../utils/planProgress';
import { lastLoggedExercise } from '../../utils/workoutLog';
import { cardHeading } from '../planEditor/v5Styles';
import { useTranslation } from '../../i18n/LanguageContext';
import { dayTitle, dayWeekdays, entryName, muscleLabel, summarizeSets, supersetLabels } from '../../utils/workoutPlan';

// One training day of a saved plan: title, name and, when opened, its exercises in order.
// `defaultExpanded` opens it from the start (plan view). With `workouts` (plan view) every
// exercise shows its progress (see PlanEntryProgress) in the chosen `display` ('fill' | 'bars')
// and the header the day's average.
export default function PlanDay({ day, schedule, defaultExpanded = false, workouts = null, display = 'fill' }) {
  const { t, language } = useTranslation();
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);
  const title = dayTitle(day, schedule, t);
  const subtitle = schedule.type !== 'rotation' && dayWeekdays(day).length ? day.name : '';
  const supersets = supersetLabels(day.entries);
  const logs = workouts ? day.entries.map(entry => lastLoggedExercise(workouts, entry)) : null;
  const average = logs ? averageProgress(day.entries.map((entry, index) => entryProgress(entry, logs[index]))) : null;
  const textTag = logs ? 'span' : undefined;
  const workingSets = day.entries.reduce(
    (sum, entry) => sum + entry.sets.filter(set => set.type === 'working').length,
    0
  );

  return (
    <Card>
      <ItemHeader
        title={
          <>
            <Title>
              {title}
              {subtitle && (
                <>
                  {' · '}
                  <span>{subtitle}</span>
                </>
              )}
            </Title>
            <Muted>
              {t('planDay.summary', {
                exercises: day.entries.length,
                sets: workingSets,
              })}
            </Muted>
          </>
        }
        actions={
          <>
            {average && <AverageProgress percent={average.percent} />}
            <PlateButton
              aria-label={t(isExpanded ? 'common.hide' : 'common.show', {
                name: title,
              })}
              aria-expanded={isExpanded}
              onClick={() => setIsExpanded(!isExpanded)}
            >
              {isExpanded ? <BiHide aria-hidden="true" /> : <BiShow aria-hidden="true" />}
            </PlateButton>
          </>
        }
      />
      <Collapse open={isExpanded}>
        <>
          {day.note && <Muted>{day.note}</Muted>}
          <EntryList aria-label={t('planEditor.day.exercisesOf', { name: title })}>
            {day.entries.map((entry, index) => {
              const rir = entry.sets.find(set => set.rirTarget !== null)?.rirTarget;
              const superset = supersets[index];
              const goesStraightOn = superset && superset.position < superset.size - 1;
              const text = (
                <>
                  <Name as={textTag}>
                    {superset && (
                      <SupersetTag
                        aria-label={t('planEditor.superset.label', {
                          group: superset.group,
                        })}
                      >
                        {superset.label}
                      </SupersetTag>
                    )}
                    {entryName(entry, language)}
                  </Name>
                  <Muted as={textTag}>
                    {muscleLabel(entry.muscle, t)} · {summarizeSets(entry.sets, language)}
                  </Muted>
                  {(entry.restSeconds !== null || rir !== undefined || goesStraightOn) && (
                    <Muted as={textTag}>
                      {[
                        goesStraightOn
                          ? t('planEditor.superset.straightOn')
                          : entry.restSeconds !== null &&
                            t('planEditor.entry.restShort', {
                              seconds: entry.restSeconds,
                            }),
                        rir !== undefined && `${t('exercise.rir')} ${rir}`,
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </Muted>
                  )}
                </>
              );
              return (
                <Entry key={entry.id} $superset={superset} $flush={Boolean(logs)}>
                  {logs ? (
                    <PlanEntryProgress entry={entry} logged={logs[index]} display={display}>
                      {text}
                    </PlanEntryProgress>
                  ) : (
                    text
                  )}
                  {entry.note && (logs ? <Note>{entry.note}</Note> : <p>{entry.note}</p>)}
                </Entry>
              );
            })}
          </EntryList>
        </>
      </Collapse>
    </Card>
  );
}

// Levels differ by surface tone and heading, not by more indentation.
const Card = styled.li`
  display: flex;
  flex-direction: column;
  gap: ${space.md};
  padding: ${space.md} ${space.lg};
  border-radius: ${radii.large};
  ${panelSurface}
`;

const Title = styled.h3`
  font-size: ${fontSizes.lead};
  ${cardHeading}
`;

const Muted = styled.p`
  display: block;
  color: ${colors.textMuted};
  font-size: ${fontSizes.caption};
  font-variant-numeric: tabular-nums;
`;

const EntryList = styled.ol`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: ${space.xs};
  padding-left: ${space.lg};
`;

// Exercises of a superset share a bracket on the left.
const Entry = styled.li`
  padding: ${props => (props.$flush ? '0' : `${space.sm} ${space.md}`)};
  overflow: hidden;
  border-left: ${props => (props.$superset ? `4px solid ${colors.primary}` : 'none')};
  border: 1px solid ${colors.line};
  border-radius: ${radii.small};
  background-color: ${colors.surfaceMuted};
`;

const SupersetTag = styled.span`
  display: inline-block;
  margin-right: ${space.xs};
  padding: 0 ${space.xs};
  border-radius: ${radii.small};
  background-color: ${colors.primary};
  color: ${colors.onPrimary};
  font-size: ${fontSizes.caption};
  font-variant-numeric: tabular-nums;
`;

const Name = styled.p`
  display: block;
  font-weight: ${fontWeights.medium};
`;

const Note = styled.p`
  padding: 0 ${space.md} ${space.sm};
`;
