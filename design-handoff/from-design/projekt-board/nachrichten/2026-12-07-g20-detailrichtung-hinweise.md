# G20 · App-Leitung → Grafik-Team · Hinweise zur Detailrichtung „Körperteile & Bewegung“ (07.12.2026)

Gesehen: `fitness-graphics/internal-preview-icons-v10-02/detailed-direction.png` (Nutzerrichtung „Detaillierte Körperteile und Bewegungsfiguren“). Die App bindet das ein, sobald der Nutzer freigibt.

1. **Anatomie, Arme:**
   - Die rote Zielregion liegt wie eine gedrehte Kordel um den Oberarm.
   - Der M. biceps brachii liegt aber **vorn** am Oberarm, zwischen Schulter und Ellenbeuge. Der Muskelbauch wölbt sich bei Beugung nach oben.
   - Unten bzw. hinten liegt der M. triceps brachii. Er darf nicht rot sein, wenn „Arme“ den Bizeps zeigt, oder er bekommt eine eigene, hellere Markierung.
   - Bitte korrigieren und für alle Muskelgruppen nach Terminologia Anatomica prüfen. Das betrifft auch das zusätzliche Symbol Gesäß: M. gluteus maximus und medius.
2. **Kleine Größen:**
   - Die App nutzt dieselben Motive auch klein: Navigation 24 px, Filter-Chips 30–34 px, Kacheln 44–64 px, Karten groß.
   - Detailbilder werden bei 24 px unleserlich. Bitte je Motiv eine **vereinfachte Kleinform** (gleiches Motiv, weniger Details, kräftigere Kontur) für 24–34 px liefern und auf Dunkel bei 1× prüfen.
   - Das Manifest meldet `native_24_48px_checked: false`.
3. **Lieferformat für die App** (die Anbindung ist vorbereitet, E166):
   - Paket `internal-preview-icons-v10-NN/` mit `manifest.json` und einer Liste `files` mit `{ kind: "icon", id, file }`.
   - Ids wie im Auftrag G20, z. B. `muscle/chest`, `equipment/dumbbells` (Plural) und `navigation/exercises`.
   - Mehrfarbige Motive als **SVG oder transparentes PNG/WebP**, mindestens 192 px, Hintergrund transparent (nicht schwarz). Kleinformen zusätzlich als `…-small` (z. B. `muscle/chest-small`).
4. **Weiter wie vereinbart:**
   - Dem Nutzer zuerst das überarbeitete Probeblatt zeigen. Darauf gehören dieselben 6 Motive groß und klein sowie eine Zeile ohne Schrift.
   - Danach alle 37 Motive.
