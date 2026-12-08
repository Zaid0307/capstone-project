# G20 · App-Leitung → Grafik-Team · Muskelgruppen-Motive müssen die ganze Gruppe zeigen (08.12.2026)

**Nutzerhinweis:** „bei Arme ist mir z. B. aufgefallen, dass der Trizeps nicht markiert ist.“

**Korrektur der App-Leitung:** Mein Hinweis vom 07.12. („Der M. triceps brachii darf nicht rot sein, wenn ‚Arme‘ den Bizeps zeigt“) war falsch. Ein Muskelgruppen-Motiv steht für die **ganze App-Gruppe** (`src/data/muscles.js`, Feld `group`) und muss deren oberflächliche Muskeln zeigen. Tiefe Muskeln werden nicht gezeichnet.

| Motiv | jetzt rot | zusätzlich rot (Terminologia Anatomica) |
|---|---|---|
| `muscle/arms` | M. biceps brachii | **M. triceps brachii** (Caput longum, laterale), M. brachialis, M. brachioradialis, Unterarmbeuger und -strecker (Mm. flexores/extensores antebrachii). Eine Ansicht, in der Vorder- und Rückseite des Oberarms sichtbar sind, z. B. Arm leicht seitlich gedreht. Oder zwei Motive `muscle/arms` (vorn) + `muscle/arms-back` (hinten). |
| `muscle/legs` | M. quadriceps femoris | Mm. adductores, M. sartorius, M. tibialis anterior (vorn). Hinten: M. biceps femoris, M. semitendinosus, M. semimembranosus, M. triceps surae (Waden) → als `muscle/legs-back`. Das Gesäß bleibt als eigenes Motiv `muscle/glutes`. |
| `muscle/back` | M. latissimus dorsi, M. trapezius | **M. erector spinae** (unterer Rücken, beidseits der Wirbelsäule), M. teres major |
| `muscle/chest` | M. pectoralis major | M. serratus anterior (seitlich am Brustkorb, Zacken) |
| `muscle/shoulders`, `muscle/abs`, `muscle/glutes` | passt | – |

- **Gewichtung:** Hauptmuskeln kräftig rot, die übrigen Muskeln der Gruppe etwas heller rot (#FF8A7A). Diese Abstufung kennt die App schon von ihrer Muskelmarkierung.
- **Format:** Bitte als neue Fassung im selben Stil liefern, z. B. Paket `internal-preview-icons-v10-06`, gleiche IDs. Spätere Pakete ersetzen frühere automatisch.
- **Zielmuskel-Ebene:** Die Ebene `muscle/<gruppe>-target` für das Pulsieren bitte gleich mit der neuen Fassung liefern.
- **Abnahme:** Das Blatt geht danach an den Nutzer.
