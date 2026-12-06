import { useEffect, useId, useRef, useState } from 'react';
import styled from 'styled-components';
import { MdAdd, MdCheck, MdClose, MdInfoOutline } from 'react-icons/md';
import ExercisePreview from './ExercisePreview';
import { Field, Input, Label, Select } from './formStyles';
import Button from '../ui/Button';
import IconButton from '../ui/IconButton';
import { EXERCISES, exerciseGroups } from '../../data/exerciseLibrary';
import { EQUIPMENT } from '../../data/equipment';
import {
  colors,
  fontSizes,
  fontWeights,
  radii,
  sizes,
  space,
} from '../../styles/tokens';
import { useTranslation } from '../../i18n/LanguageContext';
import ExerciseFilterBar from '../exercises/ExerciseFilterBar';
import useTrainingEquipment, { availableFromSetting } from '../exercises/useTrainingEquipment';
import { MUSCLE_GROUP_NAMES } from '../../data/muscleGroups';
import { NO_FILTERS, applyExerciseFilters, filterCounts, hasActiveFilters } from '../../utils/exerciseFilters';
import { PLAN_MUSCLES, createEntry, exerciseFitsEquipment } from '../../utils/workoutPlan';

// A checkbox with its text; the whole row is the touch target.
const EquipmentSwitch = styled.label`
  display: flex;
  align-items: center;
  gap: ${space.sm};
  min-height: ${sizes.touchTarget};
  cursor: pointer;
  input {
    flex-shrink: 0;
    width: 1.25rem;
    height: 1.25rem;
  }
`;

const groupOf = exercise => exerciseGroups(exercise)[0] ?? 'other';

// Exercises added lately in this browser, newest first ("Recently used").
const RECENT_KEY = 'recentExercises';
const MAX_RECENT = 6;
export function readRecentExercises() {
  try {
    const ids = JSON.parse(localStorage.getItem(RECENT_KEY) ?? '[]');
    return Array.isArray(ids) ? ids : [];
  } catch {
    return [];
  }
}
function rememberExercises(exerciseIds) {
  try {
    const ids = [...new Set([...exerciseIds, ...readRecentExercises()])].slice(0, MAX_RECENT);
    localStorage.setItem(RECENT_KEY, JSON.stringify(ids));
  } catch {
    // Without storage there is simply no "recently used".
  }
}
const nameIn = (exercise, language) => exercise.name[language] ?? exercise.name.en;

// Full-screen choice of exercises from the library (user feedback 27.11., mockup
// V7 #picker): search, chips for muscle group, equipment (bodyweight, bands …)
// and kind (yoga, Pilates …) that combine, "Recently used" on top. Each row:
// name with equipment and main muscle; tapping it selects it (several at once,
// "3 selected · Add"), "+" adds it right away, ⓘ opens a preview with variants. With `replaceFor`
// exactly one exercise is chosen to replace an entry. Own exercises can be added too.
// `availableEquipment` (the plan's equipment, null for all) shows only exercises
// that can be done with it; a switch shows all again.
export default function ExercisePicker({
  onAdd,
  onClose,
  replaceFor = null,
  onReplace,
  targetName = null,
  availableEquipment = null,
}) {
  const { t, language } = useTranslation();
  const id = useId();
  const titleRef = useRef(null);
  const isReplacing = Boolean(replaceFor);
  const [selected, setSelected] = useState([]);
  const [filters, setFilters] = useState(() => ({
    ...NO_FILTERS,
    muscle: replaceFor && MUSCLE_GROUP_NAMES.includes(replaceFor.muscle) ? replaceFor.muscle : NO_FILTERS.muscle,
  }));
  const [recent] = useState(readRecentExercises);
  const [preview, setPreview] = useState(null);
  const [ownName, setOwnName] = useState('');
  const [ownMuscle, setOwnMuscle] = useState('');
  const [lastAdded, setLastAdded] = useState('');
  const [onlyAvailable, setOnlyAvailable] = useState(true);
  // How many results are shown; starts again with the first page whenever the
  // filters change (E141: all 431 rows with three buttons each made typing and
  // opening slow on phones and pushed the editor tests over their time limit).
  const [shown, setShown] = useState({ key: '', count: RESULT_PAGE });
  const [setting] = useTrainingEquipment();
  // The plan's equipment wins; without one the user's own equipment (E93) is used.
  const ownEquipment = availableEquipment ? null : availableFromSetting(setting);
  const usableEquipment = availableEquipment ?? ownEquipment;

  const library =
    usableEquipment && onlyAvailable
      ? EXERCISES.filter(exercise => exerciseFitsEquipment(exercise, usableEquipment))
      : EXERCISES;
  // The library is small (a few hundred exercises), so filtering on every render is cheap.
  const results = applyExerciseFilters(filters, language, library);
  const filterKey = JSON.stringify([filters, onlyAvailable]);
  const shownCount = shown.key === filterKey ? shown.count : RESULT_PAGE;
  const visibleResults = results.slice(0, shownCount);
  const counts = filterCounts(filters, MUSCLE_GROUP_NAMES, language, library);
  const recentExercises = hasActiveFilters(filters)
    ? []
    : recent.map(exerciseId => library.find(exercise => exercise.id === exerciseId)).filter(Boolean);
  const equipmentName = item => EQUIPMENT[item]?.[language] ?? EQUIPMENT[item]?.en ?? item;
  const subline = exercise =>
    [
      exercise.equipment.length ? equipmentName(exercise.equipment[0]) : t('exercisesPage.bodyweight'),
      t(`muscle.${groupOf(exercise)}`),
    ].join(' · ');

  // The latest close handler, so the effect below runs only once.
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);

  // Move focus into the dialog when it opens; Escape closes it.
  useEffect(() => {
    titleRef.current?.focus();
    function handleKey(event) {
      if (event.key === 'Escape') closeRef.current();
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  function toggle(exercise) {
    if (isReplacing) {
      setSelected([exercise.id]);
      return;
    }
    setSelected(
      selected.includes(exercise.id)
        ? selected.filter(other => other !== exercise.id)
        : [...selected, exercise.id]
    );
  }

  function handleConfirm() {
    if (isReplacing) {
      if (selected[0]) onReplace(selected[0]);
    } else {
      onAdd(selected.map(exerciseId => createEntry({ exerciseId })));
    }
    rememberExercises(selected);
    onClose();
  }

  // "+" on a row: add (or, when replacing, take) this one exercise right away.
  function addNow(exercise) {
    rememberExercises([exercise.id]);
    if (isReplacing) {
      onReplace(exercise.id);
      onClose();
      return;
    }
    onAdd([createEntry({ exerciseId: exercise.id })]);
    setSelected(current => current.filter(other => other !== exercise.id));
    setLastAdded(t('planEditor.picker.added', { name: nameIn(exercise, language) }));
  }

  function handleOwnSubmit(event) {
    event.preventDefault();
    const name = ownName.trim();
    if (!name || !ownMuscle) return;
    onAdd([createEntry({ exercise: name, muscle: ownMuscle })]);
    setLastAdded(t('planEditor.picker.added', { name }));
    setOwnName('');
  }

  function renderRow(exercise) {
    const name = nameIn(exercise, language);
    const isSelected = selected.includes(exercise.id);
    return (
      <Result key={exercise.id} $isSelected={isSelected}>
        <ResultName
          type="button"
          aria-label={t('planEditor.picker.select', { name })}
          aria-pressed={isSelected}
          onClick={() => toggle(exercise)}
        >
          <Check aria-hidden="true" $isSelected={isSelected}>
            <MdCheck />
          </Check>
          <RowText>
            <span>{name}</span>
            <Muted as="span">{subline(exercise)}</Muted>
          </RowText>
        </ResultName>
        <IconButton
          aria-label={t('planEditor.preview.show', { name })}
          title={t('planEditor.preview.show', { name })}
          aria-pressed={preview?.id === exercise.id}
          onClick={() => setPreview(exercise)}
        >
          <MdInfoOutline />
        </IconButton>
        <AddButton
          aria-label={t(isReplacing ? 'planEditor.picker.takeNow' : 'planEditor.picker.addNow', { name })}
          title={t(isReplacing ? 'planEditor.picker.takeNow' : 'planEditor.picker.addNow', { name })}
          onClick={() => addNow(exercise)}
        >
          <MdAdd />
        </AddButton>
      </Result>
    );
  }

  const title = isReplacing
    ? t('planEditor.picker.replaceTitle', { name: replaceFor.name })
    : targetName
      ? t('planEditor.picker.titleFor', { name: targetName })
      : t('planEditor.picker.title');

  return (
    <Panel role="dialog" aria-modal="true" aria-labelledby={`${id}-title`}>
      <Header>
        <Title id={`${id}-title`} ref={titleRef} tabIndex={-1}>
          {title}
        </Title>
        <IconButton aria-label={t('planEditor.picker.close')} title={t('planEditor.picker.close')} onClick={onClose}>
          <MdClose />
        </IconButton>
      </Header>

      {usableEquipment && (
        <EquipmentSwitch>
          <input
            type="checkbox"
            checked={onlyAvailable}
            onChange={event => setOnlyAvailable(event.target.checked)}
          />
          <span>
            {availableEquipment
              ? t('planEditor.setup.onlyAvailable', { count: availableEquipment.length })
              : t('trainingEquipment.onlyMine', { count: ownEquipment.length })}
          </span>
        </EquipmentSwitch>
      )}

      <ExerciseFilterBar
        filters={filters}
        counts={counts}
        resultCount={results.length}
        onChange={setFilters}
        search={
          <Field>
            <Label htmlFor={`${id}-search`}>{t('planEditor.picker.search')}</Label>
            <Input
              id={`${id}-search`}
              type="search"
              value={filters.query}
              placeholder={t('exercisesPage.searchPlaceholder')}
              onChange={event => setFilters({ ...filters, query: event.target.value })}
            />
          </Field>
        }
      />

      <Status role="status">{lastAdded}</Status>

      {preview && (
        <ExercisePreview
          key={preview.id}
          exercise={preview}
          isSelected={selected.includes(preview.id)}
          onToggle={toggle}
          onShow={setPreview}
          onClose={() => setPreview(null)}
        />
      )}

      {recentExercises.length > 0 && (
        <section aria-labelledby={`${id}-recent`}>
          <Subtitle id={`${id}-recent`}>{t('planEditor.picker.recent')}</Subtitle>
          <ResultList aria-label={t('planEditor.picker.recent')}>{recentExercises.map(renderRow)}</ResultList>
        </section>
      )}

      {results.length === 0 ? (
        <Muted>{t('planEditor.picker.noResults')}</Muted>
      ) : (
        <>
          <ResultList aria-label={t('planEditor.picker.results')}>{visibleResults.map(renderRow)}</ResultList>
          {results.length > visibleResults.length && (
            <MoreButton
              type="button"
              onClick={() => setShown({ key: filterKey, count: shownCount + RESULT_PAGE })}
            >
              {t('planEditor.picker.showMore', {
                count: Math.min(RESULT_PAGE, results.length - visibleResults.length),
                total: results.length,
              })}
            </MoreButton>
          )}
        </>
      )}

      {!isReplacing && (
        <OwnForm onSubmit={handleOwnSubmit} aria-labelledby={`${id}-own`}>
          <Subtitle id={`${id}-own`}>{t('planEditor.picker.ownTitle')}</Subtitle>
          <Filters>
            <Field>
              <Label htmlFor={`${id}-own-name`}>{t('planEditor.picker.ownName')}</Label>
              <Input
                id={`${id}-own-name`}
                type="text"
                maxLength={60}
                required
                value={ownName}
                onChange={event => setOwnName(event.target.value)}
              />
            </Field>
            <Field>
              <Label htmlFor={`${id}-own-muscle`}>{t('planEditor.picker.ownMuscle')}</Label>
              <Select
                id={`${id}-own-muscle`}
                required
                value={ownMuscle}
                onChange={event => setOwnMuscle(event.target.value)}
              >
                <option value="" disabled>
                  {t('planEditor.chooseOption')}
                </option>
                {PLAN_MUSCLES.map(name => (
                  <option key={name} value={name}>
                    {t(`muscle.${name}`)}
                  </option>
                ))}
              </Select>
            </Field>
          </Filters>
          <div>
            <Button type="submit" $variant="secondary">
              {t('planEditor.picker.ownAdd')}
            </Button>
          </div>
        </OwnForm>
      )}

      <Footer>
        <Button disabled={selected.length === 0} onClick={handleConfirm}>
          {isReplacing
            ? t('planEditor.picker.replace')
            : selected.length === 0
              ? t('planEditor.picker.addNone')
              : t('planEditor.picker.addCount', { count: selected.length })}
        </Button>
      </Footer>
    </Panel>
  );
}

// Covers the whole screen and scrolls on its own; the button bar stays at the bottom.
const Panel = styled.section`
  position: fixed;
  inset: 0;
  z-index: 6;
  display: flex;
  flex-direction: column;
  gap: ${space.md};
  max-width: ${sizes.contentMax};
  margin: 0 auto;
  padding: ${space.md} ${space.lg} 0;
  overflow-y: auto;
  background-color: ${colors.background};
`;

const Footer = styled.div`
  position: sticky;
  bottom: 0;
  margin: auto calc(-1 * ${space.lg}) 0;
  padding: ${space.md} ${space.lg} calc(${space.md} + env(safe-area-inset-bottom, 0px));
  background-color: ${colors.background};
  border-top: 1px solid ${colors.surfaceMuted};
  button {
    width: 100%;
  }
`;

const Check = styled.span`
  display: inline-flex;
  flex-shrink: 0;
  justify-content: center;
  align-items: center;
  width: 1.5rem;
  height: 1.5rem;
  border: 2px solid ${props => (props.$isSelected ? colors.primary : colors.border)};
  border-radius: ${radii.small};
  background-color: ${props => (props.$isSelected ? colors.primary : 'transparent')};
  color: ${props => (props.$isSelected ? colors.onPrimary : 'transparent')};
`;

const Header = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: ${space.sm};
`;

const Title = styled.h2`
  font-size: ${fontSizes.lead};
`;

const Subtitle = styled.h3`
  font-size: ${fontSizes.body};
`;

const Filters = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(9rem, 100%), 1fr));
  gap: ${space.sm};
`;




const Status = styled.p`
  min-height: 1.5em;
  font-weight: ${fontWeights.medium};
`;

const Muted = styled.p`
  color: ${colors.textMuted};
  font-size: ${fontSizes.caption};
`;

const RESULT_PAGE = 40;

const MoreButton = styled.button`
  align-self: center;
  min-height: 44px;
  padding: 0 ${space.lg};
  border: 1px solid ${colors.line};
  border-radius: 999px;
  background-color: ${colors.surface};
  color: ${colors.link};
  font-weight: 700;
`;

const ResultList = styled.ul`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: ${space.xs};
  list-style: none;
`;

// A V7 list row: glass, radius 22; a selected row gets the accent edge and area.
const Result = styled.li`
  display: flex;
  align-items: center;
  padding-right: ${space.xs};
  border: 1px solid ${props => (props.$isSelected ? colors.link : colors.line)};
  border-radius: 22px;
  background-color: ${props => (props.$isSelected ? colors.highlight : colors.glass)};
`;

const ResultName = styled.button`
  display: flex;
  flex: 1 1 auto;
  justify-content: flex-start;
  align-items: center;
  gap: ${space.md};
  min-width: 0;
  min-height: 64px;
  padding: ${space.sm} ${space.md};
  border: none;
  border-radius: 22px;
  color: ${colors.text};
  background: none;
  text-align: left;
  &:hover {
    background-color: ${colors.highlight};
  }
`;

const RowText = styled.span`
  display: flex;
  flex-direction: column;
  min-width: 0;
  overflow-wrap: anywhere;
  span:first-child {
    font-weight: ${fontWeights.bold};
  }
`;

const AddButton = styled(IconButton)`
  color: ${colors.link};
`;

const OwnForm = styled.form`
  display: flex;
  flex-direction: column;
  gap: ${space.sm};
  padding-top: ${space.md};
  border-top: 1px solid ${colors.surfaceMuted};
`;
