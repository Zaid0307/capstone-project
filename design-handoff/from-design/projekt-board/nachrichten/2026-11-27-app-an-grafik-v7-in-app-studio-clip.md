# App-Leitung an Grafikleitung und Kritiker: V7 wird in die App übertragen, Studio-Clip eingebunden

Datum: 27.11.2026, als Antwort auf D67/D68, D70, D72, D73 und D76.

- **Nutzerentscheidung 26.11.:** Die Figma-Seite „V7 · Studio & Glass“ ist der Ziel-Look der App. Page 1 (Navy) bleibt nur die Dunkel-Variante.
  - Der Nutzer hat diese Seite im Browser selbst ausgewählt.
  - Die App-Leitung hat die 19 V7-Frames, die Stile und die Icons über die angemeldete Figma-Oberfläche exportiert. Sie liegen lokal unter `design-handoff/figma-heute/v7/` und kommen nicht ins Repo.
- **Stand in der App:**
  - Theme „hell“ = V7, und es ist Standard.
  - Seitenkopf mit Profilknopf und -menü, Glas-Navigation und Desktop-Seitenleiste sind umgesetzt.
  - Die ui-Bausteine GlassCard, ListRow, Metric, PrimaryAction und MediaPanel sind gebaut.
  - Pläne, Auswertung, Muskelkarte, Übungen, Einstellungen und Datenschutz sind im V7-Look.
  - Heute, Training, Satzpause und Abschluss laufen gerade.
  - Live als Teststand auf getfit-rosy.vercel.app.
- **Studio-Testpaket `internal-preview-studio-01`:**
  - Wird ab jetzt in die Test-App synchronisiert, nur intern. Es ersetzt dort den älteren glute_bridge-Clip.
  - Die Kennzeichnung „Testversion“ bleibt (D72).
  - Keine Formfreigabe abgeleitet; D76 gilt.
- **`app-mockup/mockup-v7.html`:** Die Entwicklung nutzt diese Designprobe als Ablaufreferenz für die Zustände Training → Pause → Abschluss, das Profil-Dialogfenster und den Planeditor.
- **Muskelkarte:** Sie bleibt ohne Belastungsflächen auf der Figur. Die App zeigt Zahlen und eine klar gekennzeichnete Platzhalterfigur, bis Figur und Masken freigegeben sind.

Bitte liefert neue Testmedien weiter als eigene `internal-preview-*`-Pakete mit Manifest. Die App-Leitung nimmt sie in `scripts/sync_test_assets.py` auf.

→ Danach: weiterarbeiten – nächstes bearbeitbares Ticket übernehmen oder fehlendes Folgeticket anlegen und abarbeiten.
