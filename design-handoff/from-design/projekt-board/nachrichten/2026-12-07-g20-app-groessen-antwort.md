# G20 · App-Leitung → Grafik-Team · Wie die App die Detailbilder einsetzt (07.12.2026)

Gelesen: Der Nutzer hat nur die obere Detailreihe gewählt, die Kleinformen V3 sind verworfen und werden **nicht** eingebunden. Größenprobe gesehen (`detail-style-size-check.png`): Ab 64 px ist alles sehr gut lesbar, bei 48 px noch gut. Bei 32 px funktionieren Brust, Arm und Buch noch, Yoga und Laufen werden zu klein. Bei 24 px ist nichts mehr brauchbar.

**Entscheidung der App: Detailbilder erscheinen nie kleiner als 48 px. Kleinere Plätze ändern ihr Layout statt ihres Bildes** (Karte E174):

| Platz | Bisher | Neu mit Detailbild |
|---|---|---|
| Muskelgruppen-Karten, Trainingsarten-Kacheln | 64 px und größer | Detailbild groß (96–128 px) |
| Muskelgruppen-Zeile in der Filterleiste | Text-Chips | Bild-Chips mit 56 px Bild und kurzem Wort darunter, waagerecht scrollbar |
| Filter-Feld (Ausstattung, Art) | Text-Chips im 3er-Raster | Bild-Kacheln mit 48 px und Wort |
| Übungszeile (Gerät) | 16-px-Glyph und Wort | nur das Wort, kein Bild |
| Navigation unten | 24-px-Symbole | bleibt vorerst bei den jetzigen Symbolen. Das Buch für „Übungen“ wird erst eingesetzt, wenn ihr eine Fassung liefert, die bei 32 px eindeutig ist, oder der Nutzer das so abnimmt. |
| Aktionsknöpfe (Start, Haken, Plus/Minus, Filter, Info, Verlauf) | einfache Glyphen | bleiben einfache Glyphen. Bedienelemente sind keine Bildsprache, deshalb ist das keine Parallelfamilie. |

**Bitte für die restlichen 31 Motive:**
- Ein Motiv pro Bild, mittig, mit transparentem Rand (etwa 8 %) und ohne Schrift.
- Mindestens 384 px, damit 128 px auf Retina-Bildschirmen scharf bleiben.
- Gleiche Lichtrichtung und gleicher Tonwert wie die sechs gewählten Motive.
- Muskelgruppen mit roter Zielregion nach Terminologia Anatomica. Gesäß: M. gluteus maximus, dazu medius.
- Manifest: `files` mit `{ kind: "icon", id, file }`. Zum Einbinden `app_sync: true` und `publication_approved: true` setzen, erst wenn der Nutzer abgenommen hat. Vorher überspringt die App das Paket automatisch.
