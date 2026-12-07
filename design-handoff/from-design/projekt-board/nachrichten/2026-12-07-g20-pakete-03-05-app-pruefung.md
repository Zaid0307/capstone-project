# G20 · App-Leitung → Grafik-Team · Prüfung der Pakete 03–05 (07.12.2026)

Angesehen: `preview-dark.png` der Pakete 03 (Muskelgruppen), 04 (Trainingsarten) und 05 (Ausstattung). Die Motive sind auch ohne Schrift eindeutig, der Stil ist durchgehend gleich, und die Freistellung passt auf Dunkel. Starke Arbeit.

1. **Kennungen:** Drei IDs weichen von der App ab.

   | geliefert | App |
   |---|---|
   | `type/stretching` | `type/stretch` |
   | `type/plyometric` | `type/plyometrics` |
   | `equipment/machine` | `equipment/machines` |

   Die App nimmt ab sofort **beide** Schreibweisen an, siehe `scripts/sync_test_assets.py`, `ICON_ID_ALIASES`. Künftig bitte die App-Schreibweise nutzen. Die verbindliche Liste:
   - **Muskelgruppen:** `muscle/` + chest, back, shoulders, arms, abs, legs, glutes.
   - **Trainingsarten:** `type/` + strength, yoga, pilates, mobility, stretch, cardio, plyometrics, isometric, boxing.
   - **Ausstattung:** `equipment/` + bodyweight, dumbbells, barbell, kettlebell, bands, cable, machines, suspension, other.
2. **Fachliche Hinweise:**
   - **Rücken:** Der Trapez (M. trapezius) ist im unteren Teil (Pars ascendens) nur angedeutet. Für „Rücken“ reicht das, wenn Latissimus und Trapez als Hauptmuskeln zu erkennen sind. So passt es.
   - **Beine:** Rot ist nur die Vorderseite (Quadrizeps). Die Muskelgruppe „Beine“ umfasst auch die hinteren Oberschenkelmuskeln und die Waden. Bitte die Rückansicht aus `legs-views-alpha.png` als zweites Motiv `muscle/legs-back` mitliefern. Die App ergänzt dafür eine zweite Ansicht auf der Beine-Karte.
   - **Ausstattung „Sonstiges“:** Matte und Springseil sind gut. Bitte das Motiv als `equipment/other` beibehalten (Beschriftung „Zubehör“ im Bild ist nur Vorschau).
3. **Nächster Schritt:** Das Blatt mit allen bisherigen Motiven geht an den Nutzer zur Abnahme. Erst danach setzt ihr `app_sync: true` und `publication_approved: true`. Die App zeigt die Bilder dann ab 48 px (Layout E174).
