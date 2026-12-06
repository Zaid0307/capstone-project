import { staggerChildren } from '../styles/motion';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import styled from 'styled-components';
import { BiChevronRight, BiPlusCircle } from 'react-icons/bi';
import { MdCheck, MdClose, MdEditNote, MdExpandLess, MdFitnessCenter, MdInfoOutline, MdOutlineDeleteForever, MdSkipNext } from 'react-icons/md';
import PageLayout from '../components/layout/PageLayout';
import ExercisePicker from '../components/planEditor/ExercisePicker';
import { Field, FormCard, Input, Label, Select, Textarea } from '../components/planEditor/formStyles';
import Button from '../components/ui/Button';
import PlateButton from '../components/ui/PlateButton';
import ScreenReaderOnly from '../components/ui/ScreenReaderOnly';
import SetFocus from '../components/workout/SetFocus';
import DecimalInput from '../components/ui/DecimalInput';
import RestPause from '../components/workout/RestPause';
import TrainingActionBar from '../components/workout/TrainingActionBar';
import ListRow from '../components/ui/ListRow';
import MediaPanel from '../components/ui/MediaPanel';
import SetRowCard, { SetRowButton } from '../components/workout/SetRowCard';
import { glassSurface, panelSurface, pressable, primaryGlassSurface, sheen } from '../components/ui/glass';
import { exerciseMediaOf, useTestAssets } from '../assets/testAssets';
import useFigure from '../hooks/useFigure';
import { FAST_ENTRY_SCOPE, fastEntryProps, focusNextField, selectOnFocus } from '../components/workout/fastEntry';
import FinishDialog from '../components/workout/FinishDialog';
import Collapse from '../components/ui/Collapse';
import Presence from '../components/ui/Presence';
import EditModeBanner from '../components/workout/EditModeBanner';
import PrefillToggle from '../components/workout/PrefillToggle';
import ExerciseMedia from '../components/ui/ExerciseMedia';
import { usePrefillChoice } from '../components/workout/prefillChoice';
import WorkoutProgress from '../components/workout/WorkoutProgress';
import useRestTimer from '../hooks/useRestTimer';
import { firstHeavyExercise, warmupRamp, workingWeightOf } from '../utils/warmup';
import { useTrainingAlerts, useWakeLock } from '../components/workout/trainingAlerts';
import IconButton from '../components/ui/IconButton';
import Message from '../components/ui/Message';
import PageTitle from '../components/ui/PageTitle';
import { useUndo } from '../components/ui/UndoProvider';
import { colors, desktopQuery, fonts, fontSizes, fontWeights, radii, sizes, space } from '../styles/tokens';
import { useTranslation } from '../i18n/LanguageContext';
import { routes } from '../routes';
import {
  addLoggedExercise,
  addLoggedSet,
  addWarmupRamp,
  addWarmupSet,
  averagePerformance,
  extraExercise,
  isSetDone,
  lastSession,
  plannedEntryOf,
  setSuggestions,
  finishWorkout,
  insertLoggedExercise,
  isWorkoutRunning,
  insertLoggedSet,
  isMoved,
  loggedExerciseName,
  openPlannedSets,
  nextOpenSet,
  restsAfterSet,
  removeLoggedExercise,
  removeLoggedSet,
  RIR_CHOICES,
  SIDES,
  setExercisePerSide,
  setExerciseSkipped,
  updateLoggedExercise,
  updateLoggedSet,
  updateLoggedSide,
  updateWorkout,
  previousPerformance,
  workoutSummary,
} from '../utils/workoutLog';
import { formatDose, muscleLabel, supersetLabels } from '../utils/workoutPlan';
import { suggestProgression, weightStepFor } from '../utils/progression';
import { usesWeight } from '../data/exerciseLibrary';

const toNumber = value => (value === '' ? null : Number(String(value).replace(',', '.')));
const hasValue = value => value !== null && value !== undefined;
const asText = value => (value === null || value === undefined ? '' : String(value));

// Under the sets of the current exercise: the clip (only when there is one) and
// a glass row to the technique page.
function ExerciseAside({ exercise, name }) {
  const { t } = useTranslation();
  const [figure] = useFigure();
  const assets = useTestAssets();
  const hasMedia = Boolean(exerciseMediaOf(assets, exercise.exerciseId, figure));
  if (!hasMedia && !exercise.exerciseId) return null;
  return (
    <Aside>
      {hasMedia && (
        <MediaPanel height="228px" title={name}>
          <ExerciseMedia exerciseId={exercise.exerciseId} name={name} />
        </MediaPanel>
      )}
      {exercise.exerciseId && (
        <ListRow
          to={routes.exerciseDetail(exercise.exerciseId)}
          leading={<MdInfoOutline />}
          title={t('workout.detailsRow.title')}
        />
      )}
    </Aside>
  );
}

// One entry of the training diary: filled in during the training and editable later.
// Every change is saved right away.
export default function WorkoutPage({ workouts, onUpdateWorkout }) {
  const { t, language } = useTranslation();
  const navigate = useNavigate();
  const { workoutId } = useParams();
  const [isPicking, setIsPicking] = useState(false);
  const [isConfirmingFinish, setIsConfirmingFinish] = useState(false);
  // The set whose extra controls (reps in reserve, take over, remove) are open.
  const [openMore, setOpenMore] = useState(null);
  // Exercises whose progression suggestion was taken over (E104).
  const [acceptedProgressions, setAcceptedProgressions] = useState([]);
  // A set whose values were typed in while training: it counts as done, but is
  // confirmed (and the rest started) only with "Confirm set" or Enter.
  const [pendingSetId, setPendingSetId] = useState(null);
  // Counts taps on "Confirm set" while a value is missing: opens that field of the big set.
  const [nudge, setNudge] = useState(0);
  // Exercises whose note field was opened; a note with text stays open anyway.
  const [openNotes, setOpenNotes] = useState([]);
  // Upcoming exercises opened from their compact row.
  const [openExercises, setOpenExercises] = useState([]);
  const focusNoteId = useRef(null);
  useEffect(() => {
    if (!focusNoteId.current) return;
    document.getElementById(focusNoteId.current)?.focus();
    focusNoteId.current = null;
  }, [openNotes]);
  const showUndo = useUndo();
  const restTimer = useRestTimer();
  const prefill = usePrefillChoice();
  const workout = workouts.find(item => item.id === workoutId);
  // Undo runs later, after other changes; it must start from the newest version.
  const latest = useRef(workout);
  useEffect(() => {
    latest.current = workout;
  }, [workout]);
  // A newly added set gets the focus, so its values can be typed right away.
  const focusSetId = useRef(null);
  useEffect(() => {
    if (!focusSetId.current) return;
    const field = document.querySelector(`[data-set-id="${focusSetId.current}"]`);
    focusSetId.current = null;
    field?.focus();
  }, [workout, openMore]);
  // E109: the screen stays on only while a training runs (if not switched off).
  const [alerts] = useTrainingAlerts();
  useWakeLock(Boolean(workout && isWorkoutRunning(workout)) && alerts.keepAwake);

  if (!workout) {
    return (
      <PageLayout>
        <Message role="alert">
          <p>{t('workout.notFound')}</p>
          <Link to={routes.diary}>{t('workout.backToDiary')}</Link>
        </Message>
      </PageLayout>
    );
  }

  const change = update => onUpdateWorkout(update(workout));
  const summary = workoutSummary(workout);
  const format = value => value.toLocaleString(language, { maximumFractionDigits: 1 });
  const title = workout.plan
    ? `${workout.plan.planName} · ${workout.plan.dayName || t(`day.${workout.plan.weekday}`)}`
    : t('diary.freeWorkout');
  const isSkipped = workout.status === 'skipped';
  const isRunning = isWorkoutRunning(workout);
  // A finished training opens in edit mode: no progress bar, no rest timer, and
  // its start and end time stay (02-tagebuch 3.5).
  const isEditing = !isSkipped && !isRunning;
  // Supersets of the plan: neighbours with the same groupId, labelled A1, A2 …
  const supersets = supersetLabels(workout.exercises);
  // The last field of the set table closes the keyboard on Enter.
  const lastSetId = workout.exercises.filter(item => !item.skipped).at(-1)?.sets.at(-1)?.id ?? null;

  // "Finish training" sets the end time and shows the summary; a finished entry
  // that is edited later keeps its end time.
  function finish() {
    setIsConfirmingFinish(false);
    restTimer.stop();
    if (isSkipped) {
      navigate(routes.diary);
      return;
    }
    if (isRunning) onUpdateWorkout(finishWorkout(workout));
    navigate(routes.workoutSummary(workout.id));
  }

  // A running training with open planned sets asks first.
  function handleFinish() {
    if (isRunning && openPlannedSets(workout) > 0) setIsConfirmingFinish(true);
    else finish();
  }

  function formatShortDate(date) {
    if (!date) return '';
    const [year, month, day] = date.split('-').map(Number);
    return new Intl.DateTimeFormat(language, { day: 'numeric', month: 'numeric' }).format(new Date(year, month - 1, day));
  }

  // "60 × 10", "12" (no weight), "30 s", or "L 12 × 10 / R 12 × 9" per side.
  function formatPreviousSet(item) {
    const one = values => {
      if (!values) return '–';
      if (values.seconds !== null && values.seconds !== undefined) return `${format(values.seconds)} s`;
      const reps = values.reps ?? '–';
      return values.weight ? `${format(values.weight)} × ${reps}` : `${reps}`;
    };
    if ('left' in item) {
      return `${t('workout.sidesShort.left')} ${one(item.left)} / ${t('workout.sidesShort.right')} ${one(item.right)}`;
    }
    return one(item);
  }

  // "60 kg × 10", "58,5 kg × 9,6", "12", "30 s"; per side "L … / R …".
  function formatValues(values) {
    if (!values) return '–';
    if ('left' in values) {
      return `${t('workout.sidesShort.left')} ${formatValues(values.left)} / ${t('workout.sidesShort.right')} ${formatValues(values.right)}`;
    }
    if (values.seconds !== null && values.seconds !== undefined) return `${format(values.seconds)} s`;
    const reps = values.reps === null || values.reps === undefined ? '–' : format(values.reps);
    return values.weight ? `${format(values.weight)} kg × ${reps}` : reps;
  }

  // Takes the suggestion of an open set over: fields already typed in stay, the
  // empty ones get the suggested values, and the rest starts.
  function takeOver(exercise, set, suggestion, amountKey, hasWeight) {
    const pick = (values, suggested) => ({
      ...(hasWeight ? { weight: values.weight ?? suggested?.weight ?? null } : {}),
      [amountKey]: values[amountKey] ?? suggested?.[amountKey] ?? null,
    });
    change(item =>
      exercise.perSide
        ? SIDES.reduce(
            (result, side) =>
              updateLoggedSide(result, exercise.id, set.id, side, pick(set.sides[side], suggestion?.[side])),
            item
          )
        : updateLoggedSet(item, exercise.id, set.id, pick(set, suggestion))
    );
    confirmed(exercise, set);
  }

  // A set is finished: the rest starts and the set closes again. In a superset
  // the rest waits until the round is through (A1 → A2 → rest, E111).
  function confirmed(exercise, set) {
    setPendingSetId(null);
    setOpenMore(null);
    if (isRunning && restsAfterSet(workout, exercise.id, set.id)) restTimer.start(exercise.restSeconds);
  }

  function target(set) {
    if (!set.planned) return t('workout.extraSet');
    const weight = set.planned.weight !== null ? ` · ${format(set.planned.weight)} kg` : '';
    const rir =
      set.planned.rirTarget !== null && set.planned.rirTarget !== undefined
        ? ` · ${t('workout.rirTarget', { rir: set.planned.rirTarget })}`
        : '';
    return `${formatDose(set.planned.dose)}${weight}${rir}`;
  }

  // Suggested values of the open sets (E48): last time's or the average, as
  // chosen; without history the plan's. Only while training.
  function prefillOf(exercise) {
    const previous = previousPerformance(workouts, workout, exercise);
    const average = isRunning ? averagePerformance(workouts, workout, exercise) : null;
    const prefillKey = exercise.exerciseId ?? exercise.exercise;
    const prefillMode = prefill.modeOf(prefillKey);
    const progression = isRunning ? progressionOf(exercise) : null;
    // A taken-over progression suggestion fills the open sets; else last time or the average.
    const source =
      progression && acceptedProgressions.includes(exercise.id)
        ? progressionSource(progression)
        : prefillMode === 'average' && average
          ? average
          : previous;
    const suggestions = isRunning ? setSuggestions(exercise, source) : {};
    return { previous, average, prefillKey, prefillMode, suggestions, progression };
  }

  // Progression suggestion of the planning (E129) for the next training of this
  // exercise: from its plan targets and how it went last time. Null without a
  // plan target or the first time (then the plan values are the suggestion anyway).
  function progressionOf(exercise) {
    const entry = plannedEntryOf(exercise);
    if (!entry) return null;
    const session = lastSession(workouts, workout, exercise);
    if (!session) return null;
    return suggestProgression({ entry, last: session.exercise, feeling: session.workout?.feeling ?? null, aborted: false });
  }

  // The suggestion as values per working set, the shape setSuggestions takes.
  const progressionSource = progression => ({
    sets: (progression.reps ?? progression.seconds ?? []).map((amount, index) => ({
      weight: progression.weight ?? null,
      reps: progression.reps ? amount : null,
      seconds: progression.seconds ? progression.seconds[index] : null,
    })),
  });

  // "62.5 kg × 8–10", "10 reps", "35 s": the targets of a suggestion in one line.
  function progressionText(progression) {
    const amounts = progression.reps ?? progression.seconds ?? [];
    const low = Math.min(...amounts);
    const high = Math.max(...amounts);
    const range = low === high ? format(low) : `${format(low)}–${format(high)}`;
    const amount = progression.seconds ? `${range} s` : t('workout.row.reps', { count: range });
    return progression.weight ? `${format(progression.weight)} kg × ${amount}` : amount;
  }

  // Numbers in the reason texts in the language's format (e.g. "2,5").
  const formatReasonValues = values =>
    Object.fromEntries(Object.entries(values ?? {}).map(([key, value]) => [key, typeof value === 'number' ? format(value) : value]));

  // "Set 2" or "Warm-up set 1": working and warm-up sets are numbered apart.
  function setLabelOf(exercise, set) {
    const isWarmup = set.type === 'warmup';
    const index = exercise.sets.indexOf(set);
    const number = exercise.sets.slice(0, index + 1).filter(item => (item.type === 'warmup') === isWarmup).length;
    return t(isWarmup ? 'workout.warmupLabel' : 'planEditor.set.label', { number });
  }

  const amountKeyOf = (exercise, set) =>
    (set.planned ? set.planned.dose.unit === 'seconds' : exercise.sets.some(item => item.planned?.dose.unit === 'seconds'))
      ? 'seconds'
      : 'reps';

  // The next open set while training (mockup V5): "Exercise 2 of 6 · Set 2 of 3"
  // in the head and "Confirm set 2" in the action bar.
  // In supersets and circuits the exercises take turns (E111).
  const next = isRunning ? nextOpenSet(workout) : null;
  const currentExercise = next?.exercise ?? null;
  const currentSet = next?.set ?? null;
  // A typed-in set waits for its confirmation first; else the next open set.
  const pending = pendingSetId
    ? workout.exercises
        .map(exercise => ({ exercise, set: exercise.sets.find(set => set.id === pendingSetId) }))
        .find(item => item.set && isSetDone(item.set)) ?? null
    : null;
  // Values the big set shows: typed in, else the suggestion, the plan's target or
  // last time's first set (also for warm-up sets, which get no suggestion).
  function effectiveOf(exercise, set) {
    const amountKey = amountKeyOf(exercise, set);
    const { previous, suggestions } = prefillOf(exercise);
    const suggestion = suggestions[set.id];
    const values = exercise.perSide ? set.sides.left : set;
    const suggested = exercise.perSide ? suggestion?.left : suggestion;
    const lastSet = previous?.sets[0];
    const lastValues = lastSet && 'left' in lastSet ? lastSet.left : lastSet;
    return {
      suggestion,
      amountKey,
      weight: values.weight ?? suggested?.weight ?? set.planned?.weight ?? lastValues?.weight ?? null,
      amount: values[amountKey] ?? suggested?.[amountKey] ?? set.planned?.dose?.min ?? lastValues?.[amountKey] ?? null,
    };
  }

  // What the main button still needs: 'weight' | 'amount' | null.
  function missingOf(exercise, set) {
    const { weight, amount } = effectiveOf(exercise, set);
    if (!hasValue(amount)) return 'amount';
    return usesWeight(exercise.exerciseId) && !hasValue(weight) ? 'weight' : null;
  }

  const confirm = pending
    ? { setLabel: setLabelOf(pending.exercise, pending.set), onConfirm: () => confirmed(pending.exercise, pending.set) }
    : currentSet
    ? {
        setLabel: setLabelOf(currentExercise, currentSet),
        missing: missingOf(currentExercise, currentSet),
        missingText: t(
          missingOf(currentExercise, currentSet) === 'weight'
            ? 'workout.v10.enterWeight'
            : amountKeyOf(currentExercise, currentSet) === 'seconds'
              ? 'workout.v10.enterSeconds'
              : 'workout.v10.enterReps'
        ),
        onConfirm: () => {
          // A value is still missing: the main button says which and opens that field.
          if (missingOf(currentExercise, currentSet)) {
            setNudge(count => count + 1);
            return;
          }
          const { suggestion, weight, amount, amountKey } = effectiveOf(currentExercise, currentSet);
          const filled = { weight, [amountKey]: amount };
          takeOver(
            currentExercise,
            currentSet,
            currentExercise.perSide ? { left: suggestion?.left ?? filled, right: suggestion?.right ?? filled } : suggestion ?? filled,
            amountKey,
            usesWeight(currentExercise.exerciseId)
          );
        },
      }
    : null;

  // The set shown big (V10): a typed-in set waits for its confirmation, else the next open set.
  const focus = isRunning ? (pending ?? (currentSet ? { exercise: currentExercise, set: currentSet } : null)) : null;
  const lastSaved = workout.exercises
    .flatMap(exercise => exercise.sets.filter(set => set.completedAt).map(set => ({ exercise, set })))
    .sort((a, b) => b.set.completedAt.localeCompare(a.set.completedAt))[0];

  const clock = secondsTotal => `${Math.floor(secondsTotal / 60)}:${String(secondsTotal % 60).padStart(2, '0')}`;

  // "3 × 8–12 reps · 2 reps in reserve · 60 kg" from the plan's working sets.
  function goalText(plannedWorking) {
    const { dose, rirTarget, weight } = plannedWorking[0].planned;
    const amount = dose.unit === 'seconds' ? formatDose(dose) : t('workout.goal.reps', { dose: formatDose(dose) });
    return [
      `${plannedWorking.length} × ${amount}`,
      hasValue(rirTarget) ? t('workout.goal.reserve', { rir: rirTarget }) : null,
      hasValue(weight) ? `${format(weight)} kg` : null,
    ]
      .filter(Boolean)
      .join(' · ');
  }

  // A field of a set got the focus: mark its content and keep the set open.
  function keepOpen(event, set) {
    selectOnFocus(event);
    if (isRunning && openMore !== set.id) setOpenMore(set.id);
  }

  // Changes of the values of a set (or one side of it). Typing does not start
  // the rest: the rest screen would take the field away mid-number. It starts on
  // "Confirm set", "Take over" or Enter in the last field (02-tagebuch 3.2.5).
  function updateValues(exercise, set, side, changes) {
    if (isRunning) setPendingSetId(set.id);
    change(item =>
      side ? updateLoggedSide(item, exercise.id, set.id, side, changes) : updateLoggedSet(item, exercise.id, set.id, changes)
    );
  }


  // "15 reps", "30 s" or per side "L 12 / R 10 reps": what was done, else the
  // suggestion, else the plan's target.
  function amountText(set, suggestion, amountKey) {
    const unit = count => t(amountKey === 'seconds' ? 'workout.row.seconds' : 'workout.row.reps', { count });
    return unit(amountValue(set, suggestion, amountKey));
  }

  // The bare amount: "12", "L 12 / R 10", "30"; done, else suggested, else planned, else "–".
  function amountValue(set, suggestion, amountKey) {
    const of = (values, suggested) => values?.[amountKey] ?? suggested?.[amountKey] ?? null;
    if (set.sides) {
      const left = of(set.sides.left, suggestion?.left);
      const right = of(set.sides.right, suggestion?.right);
      if (left !== null || right !== null) {
        return `${t('workout.sidesShort.left')} ${left ?? '–'} / ${t('workout.sidesShort.right')} ${right ?? '–'}`;
      }
    } else {
      const amount = of(set, suggestion);
      if (amount !== null) return format(amount);
    }
    return set.planned ? formatDose(set.planned.dose).replace(' s', '') : '–';
  }

  // "60 kg × 12", "12", "30 s": the one line of a set row.
  function rowSummaryOf(set, suggestion, amountKey, hasWeight) {
    const first = values => values?.weight ?? null;
    const weight = (set.sides ? first(set.sides.left) ?? first(suggestion?.left) : first(set) ?? first(suggestion)) ?? set.planned?.weight ?? null;
    const amount = amountValue(set, suggestion, amountKey);
    const text = amountKey === 'seconds' ? `${amount} s` : amount;
    return hasWeight && weight ? `${format(weight)} kg × ${text}` : text;
  }

  // "Confirmed · 62.5 kg" / "Confirmed · Bodyweight", "Active · suggestion",
  // "Suggested · 60 kg" or "Open".
  function statusText(set, suggestion, { isActive, hasWeight }) {
    const weightOf = values => values?.weight ?? null;
    if (isSetDone(set)) {
      const weight = set.sides ? weightOf(set.sides.left) ?? weightOf(set.sides.right) : weightOf(set);
      return t('workout.row.done', { weight: hasWeight && weight ? `${format(weight)} kg` : t('workout.row.bodyweight') });
    }
    if (isActive) return t(suggestion ? 'workout.row.active' : 'workout.row.activeOpen');
    if (suggestion) {
      const weight = set.sides ? weightOf(suggestion.left) : weightOf(suggestion);
      return [t('workout.row.suggested'), hasWeight && weight ? `${format(weight)} kg` : null].filter(Boolean).join(' · ');
    }
    return t('workout.row.open');
  }

  // Date, status and note: on top when a finished training is edited, below the
  // exercises while training (the sets come first).
  const details = (
      <DetailsPanel aria-label={t('workout.details')}>
          <Fields>
            <Field>
              <Label htmlFor="workoutDate">{t('diary.date')}</Label>
              <Input
                id="workoutDate"
                type="date"
                value={workout.date}
                onChange={event => event.target.value && change(item => updateWorkout(item, { date: event.target.value }))}
              />
            </Field>
            <Field>
              <Label htmlFor="workoutStatus">{t('workout.status')}</Label>
              <Select
                id="workoutStatus"
                value={workout.status}
                onChange={event => change(item => updateWorkout(item, { status: event.target.value }))}
              >
                <option value="done">{t('diary.status.done')}</option>
                <option value="skipped">{t('diary.status.skipped')}</option>
              </Select>
            </Field>
          </Fields>
          {!isSkipped && isMoved(workout) && (
            <Muted>{t('diary.status.moved', { day: t(`day.${workout.plan.weekday}`) })}</Muted>
          )}
          <Field>
            <Label htmlFor="workoutNote">{t('workout.note')}</Label>
            <Textarea
              id="workoutNote"
              maxLength={500}
              value={workout.note}
              onChange={event => change(item => updateWorkout(item, { note: event.target.value }))}
            />
          </Field>
        </DetailsPanel>
  );

  const finishDialog = (
    <Presence show={isConfirmingFinish}>
      <FinishDialog
        openSets={openPlannedSets(workout)}
        onFinish={finish}
        onContinue={() => setIsConfirmingFinish(false)}
      />
    </Presence>
  );

  // While a rest runs, the rest overlay (V10) covers the training.
  const isResting = isRunning && restTimer.isRunning;
  const restNext =
    isResting && focus
      ? [
          focus.exercise !== lastSaved?.exercise ? loggedExerciseName(focus.exercise, language) : null,
          setLabelOf(focus.exercise, focus.set),
          amountText(focus.set, prefillOf(focus.exercise).suggestions[focus.set.id], amountKeyOf(focus.exercise, focus.set)),
        ]
          .filter(Boolean)
          .join(' · ')
      : null;

  // The big block of the current set (V10): values come from the set, else the
  // suggestion, else the plan; − / + and typing write both values to the set.
  function renderFocus() {
    if (!focus) return null;
    const { exercise, set } = focus;
    const hasWeight = usesWeight(exercise.exerciseId);
    const amountKey = amountKeyOf(exercise, set);
    const { previous, average, prefillKey, prefillMode, progression } = prefillOf(exercise);
    const { weight: shownWeight, amount: shownAmount } = effectiveOf(exercise, set);
    const apply = changes => {
      const result = {
        ...(hasWeight && hasValue(shownWeight) ? { weight: shownWeight } : {}),
        ...(hasValue(shownAmount) ? { [amountKey]: shownAmount } : {}),
        ...changes,
      };
      setPendingSetId(set.id);
      change(item =>
        exercise.perSide
          ? SIDES.reduce((acc, side) => updateLoggedSide(acc, exercise.id, set.id, side, result), item)
          : updateLoggedSet(item, exercise.id, set.id, result)
      );
    };
    const working = exercise.sets.filter(item => item.type !== 'warmup');
    const mode = average ? prefillMode : 'last';
    const lastSet = previous?.sets[0];
    const lastValues = mode === 'average' && average ? average.overall : lastSet;
    const lastText = lastValues ? formatValues(lastValues) : null;
    const lastWeight = lastSet && !('left' in lastSet) ? lastSet.weight : null;
    const delta = progression?.weight && lastWeight ? Math.round((progression.weight - lastWeight) * 100) / 100 : 0;
    const showSuggest = progression && progression.action !== 'start' && !acceptedProgressions.includes(exercise.id);
    const nextExercise = workout.exercises
      .slice(workout.exercises.indexOf(exercise) + 1)
      .find(item => !item.skipped && item.sets.some(entry => entry.type !== 'warmup' && !isSetDone(entry)));
    const nextPlanned = nextExercise?.sets.filter(item => item.type === 'working' && item.planned) ?? [];
    return (
      <SetFocus
        name={loggedExerciseName(exercise, language)}
        sets={exercise.sets.map(item => ({
          id: item.id,
          number: item.type === 'warmup' ? 'W' : working.indexOf(item) + 1,
          state: isSetDone(item) ? 'done' : item.id === set.id ? 'cur' : 'open',
        }))}
        current={set.type === 'warmup' ? 0 : working.indexOf(set) + 1}
        total={working.length}
        last={
          lastText
            ? {
                text: lastText,
                label: t(mode === 'average' ? 'workout.v10.averageChip' : 'workout.v10.lastChip', { values: lastText }),
                onToggle: average ? () => prefill.choose(prefillKey, mode === 'average' ? 'last' : 'average') : undefined,
              }
            : null
        }
        weight={
          hasWeight
            ? {
                value: shownWeight,
                step: weightStepFor(exercise.exerciseId, shownWeight ?? 0),
                onChange: weight => apply({ weight }),
              }
            : null
        }
        missing={pending ? null : confirm?.missing ?? null}
        nudge={nudge}
        amount={{
          key: amountKey,
          value: shownAmount,
          step: amountKey === 'seconds' ? 5 : 1,
          onChange: amount => apply({ [amountKey]: amount }),
        }}
        suggest={
          showSuggest
            ? {
                label: t('workout.progression.apply'),
                text: `${delta ? `${delta > 0 ? '+' : '−'}${format(Math.abs(delta))} kg` : progressionText(progression)} ${t('workout.v10.takeOver')}`,
                onApply: () => setAcceptedProgressions(current => [...current, exercise.id]),
              }
            : null
        }
        next={
          nextExercise
            ? {
                name: loggedExerciseName(nextExercise, language),
                dose: nextPlanned.length ? `${nextPlanned.length}×${formatDose(nextPlanned[0].planned.dose)}` : '',
              }
            : null
        }
      />
    );
  }

  return (
    <PageLayout hideNavigation={isRunning} isWide={isRunning}>
      {isRunning ? (
        <>
          <ScreenReaderOnly as="h1">{t('workout.pageTitle')}</ScreenReaderOnly>
          <ScreenReaderOnly as="p">
            {focus
              ? t('workout.v7.subtitle', {
                  plan: title,
                  position: workout.exercises.filter(item => !item.skipped).indexOf(focus.exercise) + 1,
                  count: workout.exercises.filter(item => !item.skipped).length,
                })
              : title}
          </ScreenReaderOnly>
          <RunningTop>
            <PlateButton as={Link} to={routes.today} aria-label={t('workout.back')} title={t('workout.back')}>
              <MdClose aria-hidden="true" />
            </PlateButton>
            <WorkoutProgress workout={workout} currentId={focus?.exercise.id ?? null} />
            <FinishButton type="button" onClick={handleFinish}>
              {t('workout.finishShort')}
            </FinishButton>
          </RunningTop>
          {renderFocus()}
        </>
      ) : (
        <Head>
          <TopBar>
            <PageTitle>{t('workout.pageTitle')}</PageTitle>
          </TopBar>
          <Subtitle>{title}</Subtitle>
        </Head>
      )}
      {isEditing && <EditModeBanner workout={workout} />}
      {!isRunning && details}


      {!isSkipped && (
        <>
          <ExerciseList aria-label={t('workout.exercises')} {...{ [FAST_ENTRY_SCOPE]: '' }}>
            {workout.exercises.map((exercise, exerciseIndex) => {
              const superset = supersets[exerciseIndex];
              const hasWeight = usesWeight(exercise.exerciseId);
              const name = loggedExerciseName(exercise, language);
              const { previous, average, prefillKey, prefillMode, suggestions, progression } = prefillOf(exercise);
              const plannedWorking = exercise.sets.filter(set => set.type === 'working' && set.planned);
              // The current exercise shows only its sets (the big block above has the rest);
              // the upcoming ones are compact rows that open on tap.
              const isCurrent = isRunning && exercise.id === focus?.exercise.id;
              const isCollapsed = isRunning && !isCurrent && !exercise.skipped && !openExercises.includes(exercise.id);
              const removeExercise = () => {
                const index = workout.exercises.indexOf(exercise);
                change(item => removeLoggedExercise(item, exercise.id));
                showUndo(t('workout.exerciseRemoved', { name }), () =>
                  onUpdateWorkout(insertLoggedExercise(latest.current, exercise, index))
                );
              };
              if (isCollapsed) {
                const working = exercise.sets.filter(set => set.type !== 'warmup');
                return (
                  <ExerciseCard key={exercise.id} aria-label={superset ? `${superset.label} ${name}` : undefined}>
                    <ExerciseRow
                      type="button"
                      aria-expanded="false"
                      aria-label={t('workout.exercise.open', { name })}
                      onClick={() => setOpenExercises(current => [...current, exercise.id])}
                    >
                      <span className="icon" aria-hidden="true">
                        {working.length > 0 && working.every(isSetDone) ? <MdCheck /> : <MdFitnessCenter />}
                      </span>
                      <b>{name}</b>
                      <span className="dose" aria-hidden="true">
                        {plannedWorking.length > 0 ? `${plannedWorking.length}×${formatDose(plannedWorking[0].planned.dose)}` : ''}
                      </span>
                      <BiChevronRight aria-hidden="true" />
                    </ExerciseRow>
                  </ExerciseCard>
                );
              }
              // An upcoming exercise opened by tap grows smoothly out of its compact row.
              const grows = isRunning && openExercises.includes(exercise.id);
              const card = (
                <ExerciseCard
                  as={grows ? 'div' : undefined}
                  key={exercise.id}
                  $isSkipped={exercise.skipped}
                  $superset={superset}
                  aria-label={superset ? `${superset.label} ${name}` : undefined}
                >
                  {superset && (
                    <SupersetLine>
                      <SupersetBadge>{superset.label}</SupersetBadge>
                      <span>
                        {t('workout.superset.badge', { group: superset.group })}
                        {' · '}
                        {superset.position === 0
                          ? t('workout.superset.flow', {
                              order: Array.from({ length: superset.size }, (_, index) => `${superset.group}${index + 1}`).join(' → '),
                            })
                          : superset.position < superset.size - 1
                            ? t('workout.superset.next', { label: `${superset.group}${superset.position + 2}` })
                            : t('workout.superset.rest')}
                      </span>
                    </SupersetLine>
                  )}
                  {isCurrent ? (
                    <>
                      <ScreenReaderOnly as="h2">{name}</ScreenReaderOnly>
                      <Toolbar>
                        <PlateButton
                          aria-label={t('workout.v10.sidesSeparate')}
                          title={t('workout.v10.sidesSeparate')}
                          aria-pressed={exercise.perSide}
                          $variant={exercise.perSide ? 'volt' : undefined}
                          onClick={() => change(item => setExercisePerSide(item, exercise.id, !exercise.perSide))}
                        >
                          <b>L/R</b>
                        </PlateButton>
                        <PlateButton
                          aria-label={t('workout.skip', { name })}
                          title={t('workout.skip', { name })}
                          aria-pressed={false}
                          onClick={() => change(item => setExerciseSkipped(item, exercise.id, true))}
                        >
                          <MdSkipNext aria-hidden="true" />
                        </PlateButton>
                        {/* Planned exercises are skipped, not deleted, so the comparison with the plan stays complete. */}
                        {exercise.plannedEntryId === null && (
                          <PlateButton aria-label={t('workout.removeExercise', { name })} title={t('workout.removeExercise', { name })} onClick={removeExercise}>
                            <MdOutlineDeleteForever aria-hidden="true" />
                          </PlateButton>
                        )}
                      </Toolbar>
                    </>
                  ) : (
                    <Header>
                      <div>
                        <Name>{name}</Name>
                        <Goal>
                          {[
                            plannedWorking.length > 0 ? goalText(plannedWorking) : muscleLabel(exercise.muscle, t),
                            exercise.restSeconds !== null ? t('workout.chip.rest', { time: clock(exercise.restSeconds) }) : null,
                            exercise.skipped ? t('workout.skipped') : null,
                          ]
                            .filter(Boolean)
                            .join(' · ')}
                        </Goal>
                      </div>
                      <Tools>
                        <SideToggle
                          type="button"
                          aria-label={t('workout.perSide', { name })}
                          title={t('workout.perSide', { name })}
                          aria-pressed={exercise.perSide}
                          onClick={() => change(item => setExercisePerSide(item, exercise.id, !exercise.perSide))}
                        >
                          L/R
                        </SideToggle>
                        <IconButton
                          aria-label={t(exercise.skipped ? 'workout.unskip' : 'workout.skip', { name })}
                          title={t(exercise.skipped ? 'workout.unskip' : 'workout.skip', { name })}
                          aria-pressed={exercise.skipped}
                          onClick={() => change(item => setExerciseSkipped(item, exercise.id, !exercise.skipped))}
                        >
                          <MdSkipNext />
                        </IconButton>
                        {exercise.plannedEntryId === null && (
                          <IconButton aria-label={t('workout.removeExercise', { name })} title={t('workout.removeExercise', { name })} onClick={removeExercise}>
                            <MdOutlineDeleteForever />
                          </IconButton>
                        )}
                        {isRunning && !exercise.skipped && (
                          <IconButton
                            aria-label={t('workout.exercise.close', { name })}
                            title={t('workout.exercise.close', { name })}
                            onClick={() => setOpenExercises(current => current.filter(id => id !== exercise.id))}
                          >
                            <MdExpandLess />
                          </IconButton>
                        )}
                      </Tools>
                    </Header>
                  )}

                  {!exercise.skipped && (
                    <>
                      {/* E104: the progression suggestion at the first set, taken over only on request. */}
                      {!isCurrent && progression && progression.action !== 'start' && (
                        <ProgressionBox aria-label={t('workout.progression.title')}>
                          <strong>
                            {t('workout.progression.value', { value: progressionText(progression) })}
                          </strong>
                          <Muted>{t(progression.reasonKey, formatReasonValues(progression.reasonValues))}</Muted>
                          {acceptedProgressions.includes(exercise.id) ? (
                            <Muted>{t('workout.progression.applied')}</Muted>
                          ) : exercise.id === focus?.exercise.id ? null : (
                            <Button
                              $variant="secondary"
                              onClick={() => setAcceptedProgressions(current => [...current, exercise.id])}
                            >
                              {t('workout.progression.apply')}
                            </Button>
                          )}
                        </ProgressionBox>
                      )}
                      {!isCurrent && !progression && previous?.suggestion && (
                        <Hint>
                          {t('workout.hint.increase', {
                            step: format(previous.suggestion.to - previous.suggestion.from),
                            min: plannedWorking[0]?.planned.dose.min ?? '–',
                          })}
                        </Hint>
                      )}
                      {!isRunning && previous && previous.sets.length > 0 && (
                        <Muted>
                          {t('workout.lastTime', {
                            date: formatShortDate(previous.date),
                            sets: previous.sets.map(item => formatPreviousSet(item)).join(' · '),
                          })}
                        </Muted>
                      )}
                      {isRunning && previous && exercise.id !== focus?.exercise.id && (
                        <PrefillToggle
                          name={name}
                          mode={average ? prefillMode : 'last'}
                          onChange={mode => prefill.choose(prefillKey, mode)}
                          lastText={previous.sets[0] && [formatValues(previous.sets[0]), formatShortDate(previous.date)]}
                          averageText={
                            average && [
                              t('workout.prefill.averageDetail', { values: formatValues(average.overall) }),
                              t('workout.prefill.averageCount', { count: average.sessions }),
                            ]
                          }
                        />
                      )}
                      {/* Desktop (mockup-v7 #training): the sets on the left, clip and technique
                          on the right; on phones the set card comes first, the clip after it. */}
                      <ExerciseBody $split={isRunning && exercise.id === currentExercise?.id}>
                      <SetList aria-label={t('workout.v7.setsOf', { name })}>
                        {exercise.sets.map((set, index) => {
                          const isWarmup = set.type === 'warmup';
                          const number = exercise.sets
                            .slice(0, index + 1)
                            .filter(item => (item.type === 'warmup') === isWarmup).length;
                          const label = setLabelOf(exercise, set);
                          const removeLabel = t(isWarmup ? 'workout.warmupRemove' : 'planEditor.set.remove', { number });
                          const amountKey = amountKeyOf(exercise, set);
                          const isTimed = amountKey === 'seconds';
                          const suggestion = suggestions[set.id];
                          const setDone = isSetDone(set);
                          const isActive = set.id === currentSet?.id;
                          // Finished trainings show every set with its fields; while
                          // training, only the set tapped open.
                          const isExpanded = !isRunning || openMore === set.id;
                          const rows = exercise.perSide ? SIDES : [null];
                          const rowTitle = t('workout.row.title', { set: label, amount: amountText(set, suggestion, amountKey) });
                          const rowLabel = `${rowTitle} · ${statusText(set, suggestion, { isActive, hasWeight })}`;
                          const rowSummary = rowSummaryOf(set, suggestion, amountKey, hasWeight);
                          const rowState = setDone ? 'done' : isActive ? 'active' : suggestion ? 'suggested' : 'open';
                          if (!isExpanded) {
                            return (
                              <li key={set.id}>
                                <SetRowButton
                                  number={isWarmup ? 'W' : number}
                                  summary={rowSummary}
                                  state={rowState}
                                  label={rowLabel}
                                  onClick={() => setOpenMore(set.id)}
                                />
                              </li>
                            );
                          }
                          return (
                            <li key={set.id}>
                              <SetRowCard number={isWarmup ? 'W' : number} summary={rowSummary} state={rowState} label={rowLabel}>
                                {rows.map((side, rowIndex) => {
                                  const values = side ? set.sides[side] : set;
                                  const suggested = side ? suggestion?.[side] : suggestion;
                                  const suggestedWeight = values.weight === null && hasValue(suggested?.weight);
                                  const suggestedAmount = values[amountKey] === null && hasValue(suggested?.[amountKey]);
                                  const isLastRow = rowIndex === rows.length - 1;
                                  const fieldLabel = side ? `${label} ${t(`workout.sides.${side}`)}` : label;
                                  const update = changes => updateValues(exercise, set, side, changes);
                                  return (
                                    <Values key={side ?? 'set'}>
                                      {side && (
                                        <SideLabel title={t(`workout.sides.${side}`)}>{t(`workout.sidesShort.${side}`)}</SideLabel>
                                      )}
                                      {hasWeight && (
                                        <label>
                                          <span aria-hidden="true">kg</span>
                                          <DecimalInput
                                            as={SmallInput}
                                            {...fastEntryProps(false)}
                                            onFocus={event => keepOpen(event, set)}
                                            data-set-id={rowIndex === 0 ? set.id : undefined}
                                            aria-label={`${fieldLabel}: ${t('planEditor.set.weight')}`}
                                            aria-description={
                                              suggestedWeight
                                                ? `${t('workout.prefill.suggestion', { value: `${format(suggested.weight)} kg` })} · ${target(set)}`
                                                : target(set)
                                            }
                                            $isSuggested={suggestedWeight}
                                            placeholder={
                                              suggestedWeight
                                                ? format(suggested.weight)
                                                : hasValue(set.planned?.weight)
                                                  ? format(set.planned.weight)
                                                  : ''
                                            }
                                            value={values.weight}
                                            onValueChange={weight => update({ weight })}
                                          />
                                        </label>
                                      )}
                                      <label>
                                        <span aria-hidden="true">{isTimed ? t('planEditor.set.seconds') : t('workout.reps')}</span>
                                        <SmallInput
                                          type="number"
                                          min="0"
                                          inputMode="numeric"
                                          {...fastEntryProps(set.id === lastSetId && isLastRow)}
                                          onFocus={event => keepOpen(event, set)}
                                          onKeyDown={event => {
                                            // Enter in the last field ends the set: an empty field takes the
                                            // suggestion over, a filled one starts the rest.
                                            if (event.key === 'Enter' && isLastRow) {
                                              if (suggestion && !setDone && event.currentTarget.value === '') {
                                                takeOver(exercise, set, suggestion, amountKey, hasWeight);
                                              } else if (event.currentTarget.value !== '') {
                                                confirmed(exercise, set);
                                              }
                                            }
                                            focusNextField(event);
                                          }}
                                          data-set-id={rowIndex === 0 && !hasWeight ? set.id : undefined}
                                          aria-label={`${fieldLabel}: ${isTimed ? t('planEditor.set.seconds') : t('workout.reps')}`}
                                          aria-description={
                                            suggestedAmount ? t('workout.prefill.suggestion', { value: suggested[amountKey] }) : undefined
                                          }
                                          $isSuggested={suggestedAmount}
                                          placeholder={
                                            suggestedAmount
                                              ? String(suggested[amountKey])
                                              : set.planned
                                                ? formatDose(set.planned.dose).replace(' s', '')
                                                : ''
                                          }
                                          value={asText(values[amountKey])}
                                          onChange={event => update({ [amountKey]: toNumber(event.target.value) })}
                                        />
                                      </label>
                                    </Values>
                                  );
                                })}
                                <RowTools>
                                  {!isWarmup && (
                                    <RirSelect
                                      aria-label={t('workout.rir.label', { set: label })}
                                      aria-description={target(set)}
                                      $isEmpty={set.rir === null || set.rir === undefined}
                                      value={asText(set.rir)}
                                      onChange={event =>
                                        change(item => updateLoggedSet(item, exercise.id, set.id, { rir: toNumber(event.target.value) }))
                                      }
                                    >
                                      {/* Open sets show the plan's target as a placeholder; done sets "–". */}
                                      <option value="">
                                        {!setDone && hasValue(set.planned?.rirTarget)
                                          ? `${t('workout.rir.column')} ${set.planned.rirTarget}`
                                          : `${t('workout.rir.column')} ${t('workout.rir.none')}`}
                                      </option>
                                      {RIR_CHOICES.map(rir => (
                                        <option key={rir} value={rir}>
                                          {`${t('workout.rir.column')} ${rir}`}
                                        </option>
                                      ))}
                                    </RirSelect>
                                  )}
                                  {!setDone && !isActive && suggestion && (
                                    <Button
                                      $variant="secondary"
                                      aria-label={t('workout.prefill.take', { set: label })}
                                      onClick={() => takeOver(exercise, set, suggestion, amountKey, hasWeight)}
                                    >
                                      <MdCheck aria-hidden="true" />
                                      {t('workout.set.take')}
                                    </Button>
                                  )}
                                  <IconButton
                                    aria-label={removeLabel}
                                    title={removeLabel}
                                    onClick={() => {
                                      change(item => removeLoggedSet(item, exercise.id, set.id));
                                      showUndo(t(isWarmup ? 'workout.warmupRemoved' : 'workout.setRemoved', { number, name }), () =>
                                        onUpdateWorkout(insertLoggedSet(latest.current, exercise.id, set, index))
                                      );
                                    }}
                                  >
                                    <MdClose />
                                  </IconButton>
                                  {isRunning && !isActive && (
                                    <IconButton
                                      aria-label={t('workout.row.close', { set: label })}
                                      title={t('workout.row.close', { set: label })}
                                      onClick={() => setOpenMore(null)}
                                    >
                                      <MdExpandLess />
                                    </IconButton>
                                  )}
                                </RowTools>
                              </SetRowCard>
                            </li>
                          );
                        })}
                      </SetList>
                      {isRunning && exercise.id === currentExercise?.id && (
                        <ExerciseAside exercise={exercise} name={name} />
                      )}
                      </ExerciseBody>
                      {exercise.sets.some(set => set.type === 'warmup') && <Muted>{t('workout.warmupHint')}</Muted>}
                      {/* E110: warm-up ramp on request for the first heavy exercise. */}
                      {(() => {
                        if (!isRunning || exercise.sets.some(set => set.type === 'warmup')) return null;
                        if (firstHeavyExercise(workout)?.id !== exercise.id) return null;
                        const ramp = warmupRamp(workingWeightOf(exercise), exercise.exerciseId);
                        if (ramp.length === 0) return null;
                        const rampText = ramp.map(item => t('workout.warmupRamp.step', { weight: format(item.weight), reps: item.reps })).join(' · ');
                        return (
                          <ListRow
                            title={t('workout.warmupRamp.title')}
                            description={rampText}
                            onClick={() => onUpdateWorkout(addWarmupRamp(workout, exercise.id, ramp))}
                          />
                        );
                      })()}
                      {/* Note on this exercise; opened by the button, open while it has text. */}
                      {(() => {
                        const noteId = `note-${exercise.id}`;
                        const isOpen = Boolean(exercise.note) || openNotes.includes(exercise.id);
                        const noteLabel = t('workout.exerciseNote.label', { name });
                        return (
                          <>
                            <SetButtons>
                              <GlassButton
                                type="button"
                                onClick={() => {
                                  const updated = addLoggedSet(workout, exercise.id);
                                  const sets = updated.exercises.find(item => item.id === exercise.id).sets;
                                  focusSetId.current = sets[sets.length - 1].id;
                                  onUpdateWorkout(updated);
                                }}
                              >
                                <BiPlusCircle aria-hidden="true" />
                                {t('planEditor.set.add')}
                              </GlassButton>
                              <GlassButton
                                type="button"
                                aria-label={t('workout.warmupAddLabel', { name })}
                                onClick={() => {
                                  const updated = addWarmupSet(workout, exercise.id);
                                  const sets = updated.exercises.find(item => item.id === exercise.id).sets;
                                  focusSetId.current = sets.filter(set => set.type === 'warmup').at(-1).id;
                                  onUpdateWorkout(updated);
                                }}
                              >
                                <BiPlusCircle aria-hidden="true" />
                                {t('workout.warmupAdd')}
                              </GlassButton>
                              {!isOpen && (
                                <GlassButton
                                  type="button"
                                  aria-label={noteLabel}
                                  aria-expanded="false"
                                  onClick={() => {
                                    setOpenNotes(current => [...current, exercise.id]);
                                    focusNoteId.current = noteId;
                                  }}
                                >
                                  <MdEditNote aria-hidden="true" />
                                  {t('workout.exerciseNote.toggle')}
                                </GlassButton>
                              )}
                            </SetButtons>
                            {isOpen && (
                              <Field>
                                <Label htmlFor={noteId}>{noteLabel}</Label>
                                <Textarea
                                  id={noteId}
                                  maxLength={300}
                                  value={exercise.note ?? ''}
                                  // Stays open while it is edited, even when the text is deleted.
                                  onFocus={() =>
                                    setOpenNotes(current => (current.includes(exercise.id) ? current : [...current, exercise.id]))
                                  }
                                  onChange={event =>
                                    change(item => updateLoggedExercise(item, exercise.id, { note: event.target.value }))
                                  }
                                />
                              </Field>
                            )}
                          </>
                        );
                      })()}
                    </>
                  )}
                </ExerciseCard>
              );
              return grows ? (
                <Collapse key={exercise.id} as="li" open>
                  {card}
                </Collapse>
              ) : (
                card
              );
            })}
          </ExerciseList>

          {isPicking ? (
            <ExercisePicker
              onAdd={entries =>
                change(item =>
                  entries.reduce((result, entry) => addLoggedExercise(result, extraExercise(entry)), item)
                )
              }
              onClose={() => setIsPicking(false)}
            />
          ) : (
            <div>
              <Button $variant="secondary" onClick={() => setIsPicking(true)}>
                <BiPlusCircle aria-hidden="true" />
                {t('planEditor.day.addExercise')}
              </Button>
            </div>
          )}

          <Stats aria-labelledby="workoutSummaryTitle">
            <ScreenReaderOnly as="h2" id="workoutSummaryTitle">
              {t('workout.summary')}
            </ScreenReaderOnly>
            {[
              [`${summary.doneSets}/${summary.plannedSets}`, t('workout.stat.sets')],
              summary.volume ? [format(summary.volume), 'kg'] : null,
              summary.bodyweightReps ? [format(summary.bodyweightReps), t('workout.stat.reps')] : null,
              summary.seconds ? [clock(summary.seconds), t('workout.stat.time')] : null,
              summary.adherence !== null ? [`${Math.round(summary.adherence * 100)} %`, t('workout.stat.adherence')] : null,
            ]
              .filter(Boolean)
              .map(([value, label]) => (
                <div key={label}>
                  <b>{value}</b>
                  <span>{label}</span>
                </div>
              ))}
          </Stats>
        </>
      )}

      <div>
        <FinishPrimary type="button" onClick={handleFinish}>
          {t(isSkipped ? 'workout.finish' : isRunning ? 'workout.finishTraining' : 'workout.edit.done')}
        </FinishPrimary>
      </div>
      {isRunning && details}
      {isRunning && <TrainingActionBar confirm={confirm} />}
      <Presence show={isResting}>
        <RestPause timer={restTimer} next={restNext || null} onContinue={restTimer.stop} onFinish={handleFinish} />
      </Presence>
      {finishDialog}
    </PageLayout>
  );
}

const Fields = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(9rem, 100%), 1fr));
  gap: ${space.sm};
`;

const Muted = styled.p`
  color: ${colors.textMuted};
  font-size: ${fontSizes.caption};
`;

const ExerciseList = styled.ol`
  display: grid;
  gap: ${space.xl};
  list-style: none;
`;

// One exercise: its head, the suggestion toggle and one row per set, 12 px apart.
// Exercises of one superset get a bar on the left.
const ExerciseCard = styled.li`
  display: flex;
  flex-direction: column;
  gap: ${space.md};
  min-width: 0;
  opacity: ${props => (props.$isSkipped ? 0.6 : 1)};
  ${props =>
    props.$superset
      ? `padding-left: ${space.md};
  border-left: 4px solid ${colors.accent};`
      : ''}
`;

const SupersetLine = styled.p`
  display: flex;
  align-items: center;
  gap: ${space.sm};
  color: ${colors.textMuted};
  font-size: ${fontSizes.caption};
`;

const SupersetBadge = styled.span`
  flex-shrink: 0;
  padding: 0 ${space.sm};
  border-radius: ${radii.pill};
  background-color: ${colors.primary};
  color: ${colors.onPrimary};
  font-weight: ${fontWeights.bold};
`;

const Header = styled.div`
  display: flex;
  align-items: center;
  gap: ${space.sm};
  & > div:first-child {
    flex: 1 1 0;
    min-width: 0;
  }
`;

// Exercise name and its target below (Figma V7: 24 bold, 13 grey).
const Name = styled.h2`
  font-size: 1.125rem;
  font-weight: ${fontWeights.bold};
  line-height: 1.25;
`;

const Goal = styled.p`
  color: ${colors.textMuted};
  font-size: 0.8125rem;
`;

// The progression suggestion: value, reason and "Take over suggestion".
const ProgressionBox = styled.section`
  display: grid;
  justify-items: start;
  gap: ${space.xs};
  padding: ${space.md} 18px;
  border: 1px solid ${colors.link};
  border-radius: 22px;
  background-color: ${colors.glass};
`;

// The next weight increase, in the link colour.
const Hint = styled.p`
  color: ${colors.link};
  font-size: 0.8125rem;
  font-weight: ${fontWeights.medium};
`;

// Sets and, for the exercise in progress, clip and technique: one below the
// other on phones, side by side from 1024 px.
const ExerciseBody = styled.div`
  display: grid;
  gap: ${space.md};
  @media ${desktopQuery} {
    grid-template-columns: ${props => (props.$split ? 'minmax(0, 1fr) minmax(0, 1fr)' : '1fr')};
    align-items: start;
    gap: ${space.xl};
  }
`;

const Aside = styled.div`
  display: grid;
  gap: ${space.md};
  @media ${desktopQuery} {
    position: sticky;
    top: ${space.lg};
  }
`;

// One List Row per set, 12 px apart.
const SetList = styled.ol`
  display: grid;
  gap: ${space.md};
  list-style: none;
  ${staggerChildren()}
`;

// The fields of a set (or of one side): small grey label above each field.
const Values = styled.div`
  display: flex;
  align-items: flex-end;
  gap: ${space.sm};
  margin-top: ${space.xs};
  label {
    display: grid;
    flex: 1 1 0;
    gap: 2px;
    min-width: 0;
  }
  label > span {
    color: ${colors.textMuted};
    font-size: 0.75rem;
  }
`;

const RowTools = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${space.sm};
  margin-top: ${space.xs};
`;
const Tools = styled.div`
  display: flex;
  flex-shrink: 0;
`;

// Fields of the active set; a suggestion is the placeholder in the link colour,
// with a dashed edge until it is taken over.
const SmallInput = styled(Input)`
  min-width: 3.25rem;
  min-height: ${sizes.touchTarget};
  padding: 0 ${space.sm};
  border-style: ${props => (props.$isSuggested ? 'dashed' : 'solid')};
  border-color: ${props => (props.$isSuggested ? colors.link : colors.line)};
  border-radius: 14px;
  background-color: ${colors.surface};
  font-variant-numeric: tabular-nums;
  &::placeholder {
    color: ${props => (props.$isSuggested ? colors.link : colors.textMuted)};
  }
`;
// Narrow choice of the repetitions in reserve; an empty choice looks like a placeholder.
const RirSelect = styled(Select)`
  width: auto;
  min-width: 6rem;
  min-height: ${sizes.touchTarget};
  padding: 0 ${space.sm};
  border-radius: 14px;
  color: ${props => (props.$isEmpty ? colors.textMuted : colors.text)};
  option {
    color: ${colors.text};
  }
`;

const SideToggle = styled.button`
  min-width: ${sizes.touchTarget};
  min-height: ${sizes.touchTarget};
  padding: 0 ${space.xs};
  border: 1px solid ${colors.border};
  border-radius: ${radii.small};
  background-color: ${colors.surface};
  font-size: ${fontSizes.caption};
  font-weight: ${fontWeights.bold};
  &[aria-pressed='true'] {
    border-color: ${colors.primary};
    background-color: ${colors.primary};
    color: ${colors.onPrimary};
  }
`;

const SetButtons = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${space.sm};
`;

const SideLabel = styled.span`
  font-weight: ${fontWeights.bold};
`;

const Head = styled.div`
  display: grid;
  gap: ${space.xs};
`;


const FinishButton = styled.button`
  min-height: ${sizes.touchTarget};
  padding: 0 ${space.lg};
  border: 1px solid ${colors.line};
  border-radius: ${radii.pill};
  background-color: ${colors.glass};
  color: ${colors.text};
  font-weight: ${fontWeights.bold};
  &:hover {
    border-color: ${colors.link};
  }
`;

// Close plate, exercise segments and the finish button in one line (V10).
const RunningTop = styled.div`
  display: flex;
  align-items: center;
  gap: ${space.md};
`;

const TopBar = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: ${space.sm};
  min-width: 0;
`;


const Subtitle = styled.p`
  margin-top: ${space.xs};
  color: ${colors.textMuted};
  font-size: 0.8125rem;
`;



// Compact toolbar of the current exercise: L/R, skip, remove as plates.
const Toolbar = styled.div`
  display: flex;
  gap: ${space.md};
  b {
    font-family: ${fonts.heading};
    font-size: 1.125rem;
    font-weight: ${fontWeights.display};
  }
`;

// An upcoming exercise: icon, name, "3×8–12", chevron.
const ExerciseRow = styled.button`
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  min-height: 60px;
  padding: 8px 16px 8px 10px;
  border-radius: 20px;
  color: ${colors.text};
  text-align: left;
  ${glassSurface}
  ${pressable}
  .icon {
    display: grid;
    flex-shrink: 0;
    place-items: center;
    width: 40px;
    height: 40px;
    border-radius: 14px;
    background-color: ${colors.accentSoft};
    color: ${colors.accent};
    font-size: 1.25rem;
  }
  b {
    flex: 1 1 0;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .dose {
    color: ${colors.textMuted};
    font-family: ${fonts.heading};
    font-size: 1.25rem;
    font-weight: ${fontWeights.display};
  }
  & > svg {
    flex-shrink: 0;
    color: ${colors.textMuted};
    font-size: 1.375rem;
  }
`;

// Short glass buttons below the sets: icon and one word.
const GlassButton = styled.button`
  display: inline-flex;
  align-items: center;
  gap: ${space.xs};
  min-height: ${sizes.touchTarget};
  padding: 0 ${space.lg};
  border-radius: ${radii.pill};
  color: ${colors.text};
  font-weight: ${fontWeights.bold};
  ${glassSurface}
  ${pressable}
`;

const FinishPrimary = styled.button`
  min-height: 56px;
  padding: 0 ${space.xl};
  border-radius: ${radii.pill};
  font-weight: ${fontWeights.bold};
  ${primaryGlassSurface}
  ${sheen(true)}
  ${pressable}
`;

// The summary as big figures with tiny labels.
const Stats = styled.section`
  display: flex;
  flex-wrap: wrap;
  gap: ${space.lg} ${space.xl};
  padding: ${space.lg};
  border-radius: 22px;
  ${panelSurface}
  div {
    display: grid;
    gap: 2px;
  }
  b {
    font-family: ${fonts.heading};
    font-size: 2rem;
    font-weight: ${fontWeights.display};
    font-variant-numeric: tabular-nums;
    line-height: 1;
  }
  span {
    color: ${colors.textMuted};
    font-size: 0.75rem;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }
`;

const DetailsPanel = styled(FormCard)`
  ${panelSurface}
`;
