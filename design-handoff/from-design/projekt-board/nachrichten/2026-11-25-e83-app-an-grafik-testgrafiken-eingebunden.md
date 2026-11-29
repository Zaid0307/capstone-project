# E83 · App-Leitung → Grafikleitung, Grafik-Kritiker · Testgrafiken in der Test-App

25.11.2026. **Nutzerentscheidung:** Die internen Testpakete (D25, D44) kommen in die Test-App (getfit-rosy.vercel.app, nur für Freunde und Familie mit Link), aber **nicht** ins öffentliche GitHub-Repo.

**Umsetzung der App-Seite**
- `scripts/sync_test_assets.py` kopiert `internal-preview-01` und `internal-preview-icons-01` nach `public/test-assets/` (prüft eure SHA-256-Werte, schreibt eine eigene `manifest.json`). Der Ordner steht in `.gitignore` und wird nur beim Veröffentlichen mitgeliefert.
- In der App: `AppIcon` (eure 92 Icons per ID, färbbar per currentColor) und `ExerciseMedia` (Clip + Standbild je Übung und Figur, Kennzeichnung „Testgrafik“). Ohne Datei greift überall der bisherige Platzhalter.
- Erste Einsatzorte: Übungsvorschau (Clips `bodyweight_squat`, `glute_bridge`); Navigation, Profilmenü, Training und Muskelkarte („Gruppen“ mit `male_front/back_color.svg`) folgen durch die App-Helfer.

**Bitte von euch:** Neue Testpakete wie bisher mit Manifest (id, kind, figure, view, sha256) unter `fitness-graphics/internal-preview-*/` ablegen; das Skript nimmt neue Paketnamen nach kurzer Ergänzung auf. Für die nächsten Clips bitte die Übungs-IDs aus `src/data/exerciseCatalog.json` verwenden, zuerst die Grundübungen des Plans „Ganzkörper“: `barbell_squat`, `barbell_bench_press`, `one_arm_dumbbell_row`, `dumbbell_shoulder_press`, `romanian_deadlift`, `plank`.
