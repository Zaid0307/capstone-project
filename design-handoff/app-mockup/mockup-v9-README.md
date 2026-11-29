# V9 · Apple × Nike Performance

28.11.2026, Runde 2 am 29.11.2026 · App-Mockup-Experte nach [BRIEF-V9](BRIEF-V9-apple-nike.md) und den Abnahmen in `from-design/projekt-board/nachrichten/2026-11-28-e07-abnahme-mockup-v9.md`.

**Öffnen:**
- [App-Mockup](mockup-v9.html), Start auf `#today`
- [Vergleichsseite Akzent × Schrift](mockup-v9-varianten.html)

**Dateien:**
- `mockup-v9.html`: Seite und SVG-Verläufe der Figur
- `v9.css`: Tokens und Layout
- `v9.js`: Screens, Routing und Logik
- `v9-data.js`: generiert, nicht von Hand ändern
- `v9-gen.mjs` mit `v9-gen-entry.js`: Generator; Aufruf `node design-handoff/app-mockup/v9-gen.mjs`. Bündelt mit dem vorhandenen esbuild die echten App-Module und übernimmt daraus:
  - `exerciseFilters.js`: Ausstattungsklassen, Arten;
  - `muscleRegions.js`: Regionen, `regionRole`;
  - `exerciseMarking.js`;
  - `muscleGroupCards.js`: Ansicht, Zweitansicht, Ausschnitt, Reihenfolge;
  - dazu Katalog, Muskelmodell und `exerciseDetails.json` (Ausführung).
- `v9-author-review/`: Screenshots (`m-*` 390 × 844, `d-*` 1280 × 800), `report.json`, `hero-rects.json`. Dazu die Prüfskripte `v9-browsercheck.mjs` (Aufruf: `node v9-browsercheck.mjs <Ordner>`) und `hero-contrast.py` (Pixelkontrast der Hero-Texte).

## Routen

| Bereich | Route |
|---|---|
| Heute | `#today` |
| Übungen (Muskelgruppen-Karten, Suche) | `#exercises` |
| Übungsliste einer Gruppe (Filter Ausstattung und Art wie in der App, Mehrfachauswahl, Trefferzahl je Chip) | `#group/beine` (auch brust, ruecken, schultern, arme, bauch) |
| Liste einer Trainingsart | `#kind/yoga` (auch pilates, mobility, stretch, cardio, plyometric, isometric, boxing) |
| Übungsdetail | `#exercise/barbell_squat`, mit echtem Testclip: `#exercise/glute_bridge` |
| Training (Satz) | `#training` |
| Pause | `#rest` |
| Abschluss | `#summary` |
| Auswertung | `#analysis` |
| Muskelkarte (Woche / Übung / Gruppen) | `#muscle-map` |
| Pläne | `#plans` |
| Kalender | `#calendar` |
| Einstellungen (Darstellung, Ausstattung, Figur, Wochenziel) | `#settings` |
| Konto (angemeldet / Gast mit „Ohne Anmeldung fortfahren“) | `#account` |
| Datenschutz | `#privacy` |

Das **Profilmenü** (Avatar „A“) enthält:
- Akzentfarbe,
- Überschriftenschrift,
- Konto,
- Einstellungen,
- Datenschutz,
- Gastmodus,
- An-/Abmelden.

**Gastmodus:** Die Navigation zeigt nur Pläne und Übungen; andere Routen leiten auf Pläne um.

**Prüfparameter** (vor dem `#`):
- `?accent=volt|orange|red`
- `?font=barlow|anton|archivo`
- `?guest=1`
- `?mode=avg` (Training mit „Durchschnitt“)
- `?ex=bench` (Übung 2)
- `?view=exercise|groups` (Muskelkarte)
- `?after=1`: Zustand nach dem heutigen Training; auch über „Fertig“ im Abschluss erreichbar. Standard ist der Zustand vor dem Training. Alle Screens lesen aus demselben Zustand.
- `?frame=1`: ohne Scrollleisten, für die Vergleichsseite

## Gestaltung

- **Basis** dunkel #0A0A0B, Karten #141518 / #1C1D21. Glas nur auf schwebender Navigation, Aktionsleiste und Profilmenü.
- **Ein Hauptakzent** nur für Hauptaktionen, aktiven Navigationspunkt und den Steigerungshinweis.
  - Varianten: Volt #D4FF3A (Standard), Signal-Orange #FF6A1F, Neon-Rot #FF2D55.
  - Schrift auf dem Akzent ist schwarz.
- **Ringe** in Apple-Art:

  | Ring | Farbe | Inhalt |
  |---|---|---|
  | 1 | Rot #FA114F | Trainings / Wochenziel |
  | 2 | Grün #3CE36B | Sätze der Woche |
  | 3 | Cyan #1EC8F0 | Muskelgruppen im Ziel (10–20 effektive Sätze) |

- **Muskelmarkierung:**
  - primär Rot (Verlauf #FF7B62 → #B3121B),
  - sekundär Orange,
  - Stabilisator grau gepunktet,
  - inaktiv Grau,
  - Belastungsstufen als Rot-Orange-Skala, Grenzen exakt wie `loadLevel`.
- **Typografie:**
  - Überschriften und Zahlen: Barlow Condensed 800, Versalien; Varianten Anton und Archivo Expanded 900.
  - Fließtext: Inter.
  - Alles kostenlose Google Fonts.
- **Icons:**
  - eigene gefüllte 24er-Glyphen;
  - Navigation: inaktiv gefüllt in Grau (60 %), aktiv gefüllt in Akzentfarbe mit Balken darunter;
  - Kennzahlen als farbige Kacheln (Flamme, Pokal, Uhr, Haken).
  - Für Muskelgruppen keine Symbole, sondern Ausschnitte der Anatomiefigur.
- **Bildsprache:**
  - Heute mit vollflächigem Medium: echter Testclip Beckenheben, gekennzeichnet.
  - Muskelgruppen als große Bildkarten.
  - Jede Übungszeile mit Ganzfigur-Thumbnail (vorne und hinten, wenn beide Seiten primär arbeiten), Markierung nach `exerciseMarking`, Ausstattungs-Glyph unten links.
  - Weitere Trainingsarten als Karten mit gekennzeichnetem Bildplatzhalter.
  - Plankarten mit Bildstreifen.
- **Bewegung:**
  - Ringe füllen sich,
  - Haken springt,
  - Karten skalieren beim Tippen,
  - Profilmenü gleitet ein,
  - alles aus bei `prefers-reduced-motion`.

## Bilder: echt oder Platzhalter

| Bild | Stand | Kennzeichnung |
|---|---|---|
| Hero Heute, Detail Beckenheben | echter interner Testclip `internal-preview-studio-01/exercises/glute_bridge/male.mp4` und Poster | „Testclip · Plan-Cover folgt“ / „Muskelmarkierung folgt“ |
| Thumbnail Beckenheben | Poster des Testclips | „Test“ |
| Muskelgruppen-Karten, alle übrigen Thumbnails, Übungsmedien, Muskelkarte | eigene schematische 2D-Anatomiefigur (SVG). Rollen pro Fläche aus den echten Katalogdaten | „Schema · Render folgt“ / „Schema · Übungsclip folgt“ |

Die Schemafigur ersetzt die Renders von D78, bis das Grafik-Team liefert. Sie zeigt keine falsche Anatomie, weil die Rollen jeder Fläche aus `exerciseCatalog.json` stammen. Sie ist aber kein Ersatz für die realistische 3D-Figur der Referenz.

## Beispiel-Datensatz

Wie V5, um zwei Wochen verschoben. Heute ist Freitag, 27.11.2026.

**Plan Ganzkörper A/B:**
- reihum, Ziel 3 Trainings pro Woche, je 16 Sätze;
- diese Woche Mo 23.11. A und Mi 25.11. B erledigt, heute A.

**Heute vor dem Training:**

| Ring | Stand |
|---|---|
| Trainings | 2/3 |
| Sätze | 32/48 |
| Muskelgruppen im Ziel | 3/6 (Beine 10, Rücken 10,5, Schultern 10,5) |

Brust 9, Arme 9 und Bauch 4 liegen noch unter 10 Sätzen. Die Muskelkarte-Kachel sagt das.

**Kniebeuge:**
- Verlauf 4.11. 55, 9.11. 57,5, 13.11. 57,5, 18.11. 60, 23.11. 60 × 12/12/12.
- Heute 62,5 kg, Vorschlag 62,5 × 8 (untere Grenze).
- Durchschnitt 58 kg, gerundet 57,5 kg × 12/11/11. Nie unter das heute schon bestätigte Gewicht.
- Bankdrücken (`?ex=bench`): Durchschnitt 47,5 kg liegt unter dem letzten Gewicht (50 kg), dazu erscheint ein Hinweis.

**Nach dem Training:**

| Ring | Stand |
|---|---|
| Trainings | 3/3 |
| Sätze | 48/48 |
| Muskelgruppen im Ziel | 5/6 |

- Serie 4 → 5 Wochen.
- Neue Bestleistung 62,5 kg × 11.
- Wochenwerte: Beine 15, Brust 13,5, Rücken 15, Schultern 16,5, Arme 13,5, Bauch 6.

**Auswertung:**

| Wert | Vor dem Training | Nach dem Training |
|---|---|---|
| Serie | 4 Wochen | 5 Wochen |
| Trainings in 8 Wochen | 22 | 23 |
| Woche ab 23.11. | 2, „läuft“ | 3 |
| Kniebeuge seit 4.11. | +5 kg | +7,5 kg |
| Letztes Training | 51 min (Mo 23.11.) | 52 min (Fr 27.11.) |

Trainings je Woche ab 5.10.: 3, 3, 2, 3, 3, 3, 3, dann die laufende Woche.

## Bekannte Grenzen

- Nur Kniebeuge und Bankdrücken sind im Training ausgearbeitet. Danach führt „Zum Abschluss“ zur Zusammenfassung mit den festen Beispielwerten.
- Die Figur „Frau“ ist in den Einstellungen wählbar, die Bilder bleiben aber bis D78 die Schemafigur „Mann“.
- Konto anlegen und Daten herunterladen sind nur Schaltflächen ohne Funktion.
- Der helle Modus ist nicht gestaltet. Laut Brief wird zuerst dunkel gestaltet.
