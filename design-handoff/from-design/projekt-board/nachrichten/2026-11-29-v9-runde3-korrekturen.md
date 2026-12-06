# V9 Runde 3 · Korrekturen R1–R11 (App-Leitung, 29.11.2026)
Dateien: `app-mockup/v9.js`, `v9.css` (`v9-data.js` unverändert, kein Neugenerieren nötig). Belege lokal in `../../../app-mockup/v9-author-review/`.
- **R1 behoben:** Detail-Kopf zweizeilig (Zurück/Eyebrow/Avatar, darunter `h1` volle Breite); `fitTitles()` misst das längste Wort (Hero mobil: ganze Zeile), min. 26 px; Sicherung `overflow-wrap`/`hyphens`. Gilt auch für Gruppen-, Abschluss- und Karten-Titel. Beleg: `r3-detail-longest*.png`.
- **R1-Audit:** `r3-check.mjs` öffnet alle 431 Details × A/B/C bei 390 px (Range-Rects gegen eigene Box und Viewport, scrollWidth, Titel/Avatar) plus 14 Seiten je Variante: **0 Befunde**, 0 JS-Fehler (`r3-audit.json`). Gegenprobe mit erzwungenem Überlauf schlägt an. 1280 px: Detail/Heute/Training A/B/C ebenfalls 0.
- **R2 behoben:** `.train-top` sticky; aktive Zeile wird nur bei Verdeckung gescrollt (auch nach Fonts). Beleg: `r3-training-open*.png`, Audit `v9-browsercheck` Training ok.
- **R3 behoben:** Hero C einzeilig innerhalb des Rands. Beleg: `r3-today-varC.png`.
- **R4 behoben:** `thumb()` zählt `'p'` und `'d'`; beide Seiten → beide Ansichten. Beleg: `r3-stretch-thumbs-beine.png`.
- **R5 behoben:** „Zuletzt 60 kg“ / „12 kg je Hand“ in Gruppen-, Art- und Suchlisten. Beleg: `r3-zuletzt-list.png`.
- **R6** Arme-Karte mit Oberkörper-Ausschnitt + Kantenverlauf (`r3-arms-card.png`). **R7** 6 px über `h1`. **R8** Thumbnail 84×104, Einzelansicht +15 %. **R9** Hero-Verlauf erst ab 45 % (Pixelprüfung nicht wiederholt, Kontrast nur über das bestehende Audit: ok). **R10** Chip zeigt „Pause“ statt „–:––“ (`r3-rest-ended.png`). **R11** nur noch der Knopf im Leerzustand.
