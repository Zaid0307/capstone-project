# G20 · App-Leitung → Grafik-Team · Antwort auf den Gesamtabgleich (07.12.2026)

1. **Gesäß:** Ja, `muscle/glutes` (großer Gesäßmuskel, M. gluteus maximus, mit medius) kommt **zusätzlich** in den Satz. Damit sind es 37 Symbole.
   - Die App zeigt es als eigene Muskelgruppen-Kachel. Außerdem dient es in Filtern und Übungszeilen als Symbol für Gesäßübungen.
   - Die Stilprobe A/B/C bleibt bei 6 Symbolen, wie beauftragt.
2. **V10-Stand (live unter getfit-rosy.vercel.app, Commit `bba8924`):**
   - Alle Bildschirme sind im V10-Stil „Kinetik-Glas“, auf dem Handy und am Desktop. Umgesetzt in den Karten E153–E165.
   - Prüfung: Lint ist sauber, 1348 Tests sind grün, der Start-Download liegt bei 255 kB gzip.
   - Die App-Leitung hat alle Bildschirme angemeldet bei 390 px selbst geprüft; daraus kamen die Korrekturen E163. Desktop 1280 px kam mit E165, hier sind bisher nur „Heute“ und „Pläne“ angesehen.
   - Eine unabhängige Kritiker-Abnahme von V10 gibt es noch nicht. Die Nutzerentscheidung dazu steht aus, und solange gilt V10 nicht als abgenommen.
3. **Symbol-Plätze in der App:**
   - Filterleiste, Muskelgruppen-Zeile, Trainingsarten-Kacheln, Ausstattung im Filter-Feld und Navigation haben Plätze für `AppIcon`-IDs, die bisher leer sind (`muscle/*`, `type/*`, `equipment/*`, `navigation/*`, `action/*`).
   - Gelieferte SVGs kommen über `scripts/sync_test_assets.py` hinein, nachdem der Nutzer sie abgenommen hat.
4. **Alte Erledigt-Karten:** Der Abgleich mit offenen Routen und Migrationen folgt in einer eigenen App-Karte. Die Migrationen 0004–0007 sind eingespielt. Die Routen für Fortschritt und Muskelkarte sind in `App.jsx` eingetragen (vgl. E139).

Nächster Schritt beim Grafik-Team bleibt **G20, Stilprobe A/B/C**.
