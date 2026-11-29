import { useId, useState } from 'react';
import styled from 'styled-components';
import MuscleMap, { MAP_COLORS } from '../figure/MuscleMap';
import { regionName as nameOfRegion, regionRole, regionsOn } from '../figure/muscleRegions';
import ListRow from '../ui/ListRow';
import { useTranslation } from '../../i18n/LanguageContext';
import useFigure from '../../hooks/useFigure';
import { colors, fontSizes, fontWeights, radii, sizes, space } from '../../styles/tokens';
import { MUSCLE_GROUP_NAMES } from '../../data/muscleGroups';
import { MUSCLES } from '../../data/muscles';
import { loadLevel } from '../../utils/analysis';
import { libraryExercise } from '../../utils/workoutPlan';
import { exerciseNameOf, tCount, useFormat } from './format';
import { Card, CardTitle, Muted } from './styles';

const VIEWS = ['exercise', 'week', 'groups'];

// Muscle map of the analysis (mockup V5, screen 4). Three views:
// - week: every region of the figure by its own effective sets per week (loadLevel),
//   group tiles below;
// - exercise: the roles of the muscles in one trained exercise;
// - groups: the six muscle groups in their colors, to explore.
// One large figure (Figma "Muskelkarte"): front or back, switched with the button
// below; the week view lists the values of the shown regions as text ("Werte je
// Muskel"). Props: groupSets and regionSets (sets per week), customSets, exercises
// (most trained, { exerciseKey }), emptyText, children (more actions at the end,
// e.g. "To the analysis" on the muscle map page).
export default function MuscleMapCard({ groupSets, regionSets = {}, customSets = {}, exercises = [], emptyText, children }) {
  const { t, language } = useTranslation();
  const format = useFormat();
  const id = useId();
  const [view, setView] = useState('week');
  const [side, setSide] = useState('front');
  // The figure chosen in the settings (male/female) also picks the drawn map (E124).
  const [figure] = useFigure();
  const choices = exercises.map(item => item.exerciseKey).filter(key => libraryExercise(key));
  const [chosen, setChosen] = useState(null);
  const exerciseKey = choices.includes(chosen) ? chosen : choices[0] ?? null;
  const exercise = exerciseKey ? libraryExercise(exerciseKey) : null;
  const customTotal = Object.values(customSets).reduce((total, sets) => total + sets, 0);
  const regionName = region => nameOfRegion(region, language);
  const muscleName = muscleId => MUSCLES[muscleId]?.[language] ?? MUSCLES[muscleId]?.en ?? muscleId;
  const levelText = sets => t(`analysis.level.${loadLevel(sets)}`);

  // Color and title of a region: group color, role or load level. Only the drawn
  // map of the graphics team uses the colors; the placeholder figure stays
  // neutral (D76) and shows the values in its titles and the lists below.
  function fillOf(region) {
    if (view === 'groups') return { fill: MAP_COLORS.group[region.group], title: `${regionName(region)}: ${t(`muscle.${region.group}`)}` };
    if (view === 'exercise') {
      const role = regionRole(region, exercise);
      const fill = role === 'primary' || role === 'inactive' ? MAP_COLORS.role[role] : role;
      return { fill, title: `${regionName(region)}: ${t(`analysis.muscleMap.role.${role}`)}` };
    }
    const sets = regionSets[region.id] ?? 0;
    return {
      fill: MAP_COLORS.load[loadLevel(sets)],
      title: `${regionName(region)}: ${t('analysis.setsPerWeek', { value: format.number(sets) })} · ${levelText(sets)}`,
    };
  }

  const roleNames = role =>
    exercise ? [...new Set((exercise.muscles[role === 'stabilizer' ? 'stabilizers' : role] ?? []).map(muscleName))] : [];

  let label;
  if (view === 'groups') label = t('analysis.muscleMap.label.groups');
  else if (view === 'exercise')
    label = exercise
      ? t('analysis.muscleMap.label.exercise', {
          name: exerciseNameOf(exerciseKey, language),
          primary: roleNames('primary').join(', ') || '–',
          secondary: roleNames('secondary').join(', ') || '–',
        })
      : t('analysis.muscleMap.noExercise');
  else
    label = t('analysis.muscleMap.label.week', {
      groups: MUSCLE_GROUP_NAMES.map(group => `${t(`muscle.${group}`)} ${format.number(groupSets[group] ?? 0)}`).join(', '),
    });

  return (
    <Card aria-labelledby={`${id}-title`}>
      <CardTitle id={`${id}-title`}>{t('analysis.muscleMap.title')}</CardTitle>
      <Segments role="group" aria-label={t('analysis.muscleMap.view')}>
        {VIEWS.map(key => (
          <Segment key={key} type="button" aria-pressed={view === key} onClick={() => setView(key)}>
            {t(`analysis.muscleMap.views.${key}`)}
          </Segment>
        ))}
      </Segments>

      {emptyText && view !== 'groups' ? (
        <p>{emptyText}</p>
      ) : (
        <>
          {view === 'exercise' && choices.length > 0 && (
            <Field>
              <label htmlFor={`${id}-exercise`}>{t('analysis.muscleMap.chooseExercise')}</label>
              <select id={`${id}-exercise`} value={exerciseKey ?? ''} onChange={event => setChosen(event.target.value)}>
                {choices.map(key => (
                  <option key={key} value={key}>
                    {exerciseNameOf(key, language)}
                  </option>
                ))}
              </select>
            </Field>
          )}
          {view === 'exercise' && !exercise ? (
            <p>{t('analysis.muscleMap.noExercise')}</p>
          ) : (
            <>
              <MuscleMap
                fillOf={fillOf}
                label={label}
                view={side}
                figure={figure}
                viewName={t(`analysis.muscleMap.${side}`)}
                placeholderText={t('analysis.muscleMap.placeholder')}
                testGraphicText={t('analysis.muscleMap.testGraphic')}
              />
              <Muted>{t(`analysis.muscleMap.caption.${view}`)}</Muted>
            </>
          )}
          {view === 'week' && (
            <section aria-label={t('analysis.muscleMap.valuesTitle')}>
              <ListRow
                title={t('analysis.muscleMap.valuesTitle')}
                description={regionsOn(side)
                  .map(region => `${regionName(region)} ${format.number(regionSets[region.id] ?? 0)}`)
                  .join(' · ')}
              />
            </section>
          )}
          <ListRow
            onClick={() => setSide(side === 'front' ? 'back' : 'front')}
            aria-pressed={side === 'back'}
            aria-label={t(side === 'front' ? 'analysis.muscleMap.showBack' : 'analysis.muscleMap.showFront')}
            // Named by its action, not by the row title.
            aria-labelledby={undefined}
            title={t('analysis.muscleMap.sidesTitle')}
            description={t(side === 'front' ? 'analysis.muscleMap.showBack' : 'analysis.muscleMap.showFront')}
          />
          {children}

          {view === 'week' && (
            <>
              <Muted>{t('analysis.muscleMap.perGroup')}</Muted>
              <Tiles>
                {MUSCLE_GROUP_NAMES.map(group => {
                  const sets = groupSets[group] ?? 0;
                  return (
                    <Tile key={group}>
                      <Swatch $color={MAP_COLORS.load[loadLevel(sets)]} aria-hidden="true" />
                      <dt>{t(`muscle.${group}`)}</dt>
                      <dd>
                        <strong>{format.number(sets)}</strong> <small>{levelText(sets)}</small>
                      </dd>
                    </Tile>
                  );
                })}
              </Tiles>
              <Muted>{t('analysis.muscleMap.legend')}</Muted>
              {customTotal > 0 && <Muted>{tCount(t, 'analysis.muscleMap.custom', customTotal)}</Muted>}
            </>
          )}

          {view === 'exercise' && exercise && (
            <RoleList>
              {['primary', 'secondary', 'stabilizer'].map(role => (
                <li key={role}>
                  <RoleSwatch $role={role} aria-hidden="true" />
                  <div>
                    <strong>{t(`analysis.muscleMap.roleCount.${role}`)}</strong>
                    <span>{roleNames(role).join(', ') || '–'}</span>
                  </div>
                </li>
              ))}
              <li>
                <RoleSwatch $role="inactive" aria-hidden="true" />
                <div>
                  <strong>{t('analysis.muscleMap.role.inactive')}</strong>
                  <span>{t('analysis.muscleMap.inactiveRest')}</span>
                </div>
              </li>
            </RoleList>
          )}

          {view === 'groups' && (
            <Tiles>
              {MUSCLE_GROUP_NAMES.map(group => (
                <Tile key={group}>
                  <Swatch $color={MAP_COLORS.group[group]} aria-hidden="true" />
                  <dt>{t(`muscle.${group}`)}</dt>
                  <dd>
                    <small>{t(`analysis.muscleMap.groupText.${group}`)}</small>
                  </dd>
                </Tile>
              ))}
            </Tiles>
          )}
        </>
      )}
    </Card>
  );
}




const Segments = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  padding: ${space.xs};
  border-radius: ${radii.pill};
  background-color: ${colors.surfaceMuted};
`;

const Segment = styled.button`
  min-height: ${sizes.touchTarget};
  border: none;
  border-radius: ${radii.pill};
  background: none;
  color: ${colors.text};
  font-weight: ${fontWeights.medium};
  &[aria-pressed='true'] {
    background-color: ${colors.primary};
    color: ${colors.onPrimary};
  }
`;

const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${space.xs};
  label {
    font-weight: ${fontWeights.medium};
  }
  select {
    min-height: ${sizes.inputHeight};
    padding: 0 ${space.md};
    border: 1px solid ${colors.border};
    border-radius: ${radii.small};
    background-color: ${colors.surface};
    color: ${colors.text};
  }
`;

const Swatch = styled.span`
  display: inline-block;
  flex-shrink: 0;
  width: 1rem;
  height: 1rem;
  border: 1px solid ${colors.border};
  border-radius: 4px;
  background-color: ${props => props.$color};
`;


const Tiles = styled.dl`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: ${space.sm};
`;

const Tile = styled.div`
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  align-items: center;
  gap: 0 ${space.sm};
  padding: ${space.sm} ${space.md};
  border-radius: ${radii.small};
  background-color: ${colors.surfaceMuted};
  dt {
    font-weight: ${fontWeights.medium};
  }
  dd {
    grid-column: 2;
    font-variant-numeric: tabular-nums;
    overflow-wrap: anywhere;
  }
  small {
    color: ${colors.textMuted};
    font-size: ${fontSizes.caption};
  }
`;

const RoleList = styled.ul`
  display: grid;
  gap: ${space.sm};
  list-style: none;
  li {
    display: flex;
    align-items: flex-start;
    gap: ${space.sm};
  }
  div {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }
  span {
    color: ${colors.textMuted};
    font-size: ${fontSizes.caption};
    overflow-wrap: anywhere;
  }
`;

const ROLE_SWATCH = {
  primary: MAP_COLORS.role.primary,
  secondary: `repeating-linear-gradient(45deg, ${MAP_COLORS.role.secondary} 0 3px, #8A5A00 3px 5px)`,
  stabilizer: `radial-gradient(${MAP_COLORS.role.stabilizer} 30%, ${MAP_COLORS.role.inactive} 32%) 0 0 / 5px 5px`,
  inactive: MAP_COLORS.role.inactive,
};

const RoleSwatch = styled.span`
  flex-shrink: 0;
  width: 1.25rem;
  height: 1.25rem;
  margin-top: 2px;
  border: 1px solid ${colors.border};
  border-radius: 4px;
  background: ${props => ROLE_SWATCH[props.$role]};
`;
