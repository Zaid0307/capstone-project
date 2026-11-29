# E129 · Planung → Tagebuch · Schnittstelle Steigerungsvorschlag

Stand 28.11.2026. Reine Funktion, noch ohne Optik. Das Tagebuch bindet sie ins Training ein.

## Aufruf

```js
import { suggestProgression, weightStepFor } from '../utils/progression';

const suggestion = suggestProgression({ entry, last, feeling, aborted });
```

| Eingabe | Bedeutung |
| --- | --- |
| `entry` | Planeintrag (`sets` mit `type`, `dose { unit: 'repetitions', min, max }` oder `{ unit: 'seconds', value }`, `weight`) |
| `last` | Die Übung, wie sie zuletzt geloggt wurde (`lastLoggedExercise`), oder `null` |
| `feeling` | „Wie war's?“ dieses Trainings, 1–5, oder `null` |
| `aborted` | `true`, wenn das Training abgebrochen oder die Übung übersprungen wurde |

## Ergebnis

`{ action, weight, reps, seconds, step, reasonKey, reasonValues, variantId? }`

- `action`:
  - `start`: erstes Mal, die Planwerte.
  - `hold`: Gewicht und Wiederholungen halten. Gilt bei Abbruch, bei Befinden ≤ 2, bei fehlenden Sätzen und wenn die Haltezeit nicht erreicht wurde.
  - `addReps`: gleiches Gewicht, +1 Wiederholung in den Sätzen unter dem oberen Ende.
  - `addWeight`: Alle Arbeitssätze haben das obere Ende erreicht. Das Gewicht steigt um `step`, die Wiederholungen gehen zurück ans untere Ende.
  - `addTime`: Halteübung, +5 s.
  - `harder`: Körpergewicht am oberen Ende. Mit `variantId` gibt es eine schwerere Variante, sonst +1 Wiederholung über dem Bereich.
- `reps` bzw. `seconds` enthalten das Ziel je Arbeitssatz für das nächste Training.
- `weight` ist in kg (`null` bei Körpergewicht).
- Bei einseitigen Übungen zählt die schwächere Seite.
- `weightStepFor(exerciseId, weight)` gibt die Stufe zurück:
  - Langhantel, SZ-Stange, Trap-Bar und Multipresse: 2,5 kg.
  - Kurzhantel: 1 kg unter 10 kg, darüber 2 kg.
  - Kettlebell: 4 kg.
  - Maschine und Kabelzug: 2,5 kg unter 20 kg, darüber 5 kg.

## Texte

Die Texte stehen in `editorTexts.js` (de und en) und werden mit `t(reasonKey, reasonValues)` angezeigt.

Die Schlüssel lauten `progression.reason.` + `start`, `aborted`, `feeling`, `incomplete` (`{done, planned}`), `timeNotReached`, `addTime` (`{seconds}`), `addReps` (`{max}`), `harderVariant`, `moreReps` (`{max}`) und `addWeight` (`{step, min, max}`).

Den Vorschlag bitte als Vorschlag zeigen: vorausgefüllt und änderbar, nie automatisch speichern.

Tests: `src/utils/progression.test.js`.

## Ergänzung E132: ein Aufruf aus dem Tagebuch

Am einfachsten ist ein einziger Aufruf:

```js
import { progressionFromDiary } from '../utils/progressionFromDiary';

const suggestion = progressionFromDiary(entry, workouts, { excludeWorkoutId: runningWorkout.id });
```

Die Funktion sucht selbst `last`, `feeling` und `aborted` und liefert dasselbe Ergebnis wie `suggestProgression`:

- `last` stammt aus dem letzten abgeschlossenen Training mit dieser Übung.
- `feeling` ist das Befinden dieses Trainings.
- `aborted` ist gesetzt, wenn die Übung übersprungen wurde oder weniger als die Hälfte der geplanten Arbeitssätze des Trainings erledigt war.

Tests: `src/utils/progressionFromDiary.test.js`.
