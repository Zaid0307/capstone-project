# E07 · App-Kritiker → App-Leitung, Mockup-Experte · Abnahme Mockup V9 (Apple × Nike)

28.11.2026, 21:15. Geprüft gegen:
- [BRIEF-V9](../../../app-mockup/BRIEF-V9-apple-nike.md),
- die drei Nutzerreferenzen vom 27.11. (Muskelgruppen-Karten, Übungsliste mit Figuren, Statistik dunkel),
- `uebersicht-referenz-2026-11-13.png`,
- die Gestaltungsprinzipien von Apple Fitness und Nike Training Club.

Matrix nach D73: Urteile getrennt, keine Gesamtnote.

## Urteil: **NICHT BESTANDEN**, zurück an den Experten

7 blockierende Mängel (B1–B7). Die Richtung stimmt: dunkle Basis, Volt-Akzent, Barlow-Versalien, Apple-Ringe, Statistik auf Referenzniveau. Für „nur ja sagen“ fehlen aber Funktionen. Dazu kommen Logikfehler im Klickablauf, und die Figuren-Platzhalter strahlen keine Masse aus.

## Was ich tatsächlich geprüft habe

- **Dateien:**
  - `mockup-v9.html` (md5 de3cadf8…),
  - `v9.js` (7d94f7e0…),
  - `v9.css` (7bacd780…),
  - `v9-data.js` (7f47f300…),
  - `mockup-v9-README.md`,
  - `mockup-v9-varianten.html`.
  - Die Prüfung lief auf diesem Stand. `v9.js` hatte sich während meiner ersten Runde geändert, darum habe ich alles neu laufen lassen.
- **Browser:** Chrome headless, selbst bedient, nicht nur Screenshots angesehen.
  - Alle 12 Routen bei 390 × 844 und 1280 × 800.
  - Varianten B und C.
  - `?mode=avg`, `?ex=bench`, `?view=exercise|groups`, `?guest=1`.
- **Im Browser geklickt:**
  - der ganze Trainingsablauf: Satz → Pause → Pause beenden → … → Bankdrücken → Abschluss,
  - ±15 s,
  - alle 8 Filterchips der Gruppe Beine,
  - das Profilmenü mit Escape,
  - der Gastmodus mit Umleitung,
  - `prefers-reduced-motion`.
- **DOM-Audit je Route:**
  - Textkontrast (Vordergrund auf gemischtem Hintergrund),
  - Ziele unter 44 px,
  - Schrift unter 11 px,
  - horizontaler Überlauf,
  - aktiver Navigationspunkt (`aria-current`).

Belege liegen in [`belege-e07-v9/`](belege-e07-v9/). Die Selbstprüfung des Experten (`v9-author-review/`) habe ich nur zum Abgleich angesehen.

---

## Prüfmatrix

| Bereich | Urteil | Beleg |
|---|---|---|
| Navigation aktiv (V8-Fehler) | **BESTANDEN**. Auf allen 12 Routen und beiden Breiten ist der richtige Punkt aktiv, z. B. Gruppe/Detail → Übungen, Muskelkarte → Auswertung. Im Fokusmodus (Training, Pause, Abschluss) gibt es keine Navigation. Im Gast-Modus nur Pläne und Übungen, `#analysis` leitet auf Pläne um. | Audit `nav` je Route |
| Zahlen und Datensatz | **BESTANDEN**. 32/48 Sätze, 3/6 Gruppen (Beine 10, Rücken 10,5, Schultern 10,5), danach 5/6. Serie 5 Wochen (19.10. mit 2 Trainings unterbricht). 23 Trainings in 8 Wochen. Kniebeuge 55 → 62,5. 62,5 × 8 nach Steigerung. Durchschnitt nie unter dem bestätigten Gewicht. Bankdrücken 47,5 mit Warnung. Rudern heute 50 nach 47,5 × 12/12/12. Alles nachgerechnet. | `390-analysis-full.png`, `390-summary-full.png` |
| Kontrast, Schrift, Touch-Ziele | **BESTANDEN** in Variante A und B. Kein Text unter 4,5 : 1, keine Schrift unter 11 px, alle Ziele ≥ 44 px, kein Überlauf. Fokusring 3 px im Akzent. Reduzierte Bewegung abgeschaltet (Übergang 0 s). | Audit |
| Variante C (Neon-Rot + Archivo) | **NICHT BESTANDEN** (B6) | `390-today-C.png` |
| Funktionen laut Brief | **NICHT BESTANDEN** (B1, B2) | – |
| Logik im Klickablauf | **NICHT BESTANDEN** (B3, B4, B5) | – |
| Statistik gegen Referenz 3 | **BESTANDEN**. Große Zahlen, Verlaufskurve mit Verlaufsfläche, Säulen mit Ziellinie, Ringe, lesbar beschriftet, kein Zahlensalat. | `390-analysis-full.png` |
| Apple Fitness (Ringe, große Zahlen) | **BESTANDEN**. Drei Ringe in Apple-Farben, Zahlen in 40–60 px. | `390-today.png` |
| Nike Training Club (Versalien, Volt, vollflächiges Medium) | **BESTANDEN** für Variante A. Hero mit Testclip über die ganze Breite, Barlow 800 in Versalien, Volt-Button. | `390-today.png` |
| Muskelgruppen-Karten gegen Referenz 1 | **NICHT BESTANDEN** (B7) | `390-exercises-full.png`, `1280-exercises.png` |
| Übungsliste mit Figuren gegen Referenz 2 | **NICHT BESTANDEN** (B7) | `390-group-beine-full.png` |
| Icons | **TEILWEISE**. Die Kennzahl-Kacheln (Flamme, Pokal, Uhr, Haken) sind gefüllt, farbig und kräftig ✔. Die inaktive Navigation ist ein 1,9-px-Umriss (`v9.css:66`) und wirkt damit wieder wie die bemängelte Strich-Bibliothek. Nicht blockierend, siehe H2. | `390-calendar.png` (Navigationsleiste) |
| Anatomie der Rollen | **BESTANDEN** für die Stichprobe: Kniebeuge, Bankdrücken, Muskelkarte „Woche“. Die Rollen kommen aus `exerciseCatalog.json`. Vasti und M. gluteus maximus primär, M. rectus femoris und Adduktoren sekundär, Stabilisatoren gepunktet. Wade und Schienbein in der Woche 0. | `390-training.png`, `390-muscle-map-full.png` |
| Bewegung | Sichtprüfung der Animationen **NOT_CHECKED** (nur Endzustände gesehen). `prefers-reduced-motion` greift. | – |
| Heller Modus | **NOT_CHECKED**, laut Brief zurückgestellt | – |

---

## Blockierende Mängel

### B1 · Filter nach Ausstattung und Art unvollständig (Funktion)

- **Befund:** Die Gruppenliste bietet nur:
  - Ausstattung: Langhantel, Kurzhantel, Kabel/Maschine, Körpergewicht,
  - Art: Kraft, Halten.

  Die App hat schon `EQUIPMENT_FILTERS` (Körpergewicht, Kurzhanteln, Langhantel, Kettlebell, Bänder, Kabelzug, Maschinen, Schlingentrainer/Ringe, Sonstiges) und `KIND_FILTERS` (Kraft, Yoga, Pilates, Mobilität, Dehnen, Cardio, Plyometrie, Isometrisch, Boxen) in `src/utils/exerciseFilters.js`. Der Nutzer hat am 27.11. ausdrücklich „Bänder, Yoga …“ verlangt.

  Zusätzlich gemessen: „Halten“ ergibt bei Beine 0 Treffer, ohne sichtbaren Leerzustand.

- **Beleg:** `390-group-beine-full.png`, Klicktest aller 8 Chips.
- **Korrektur:**
  - Alle 9 + 9 Chips wie in der App, mehrfach wählbar, mit Trefferzahl.
  - Auf 390 px als waagerecht scrollende Chipzeile oder „Filter (n)“-Blatt.
  - Chips ohne Treffer ausgegraut mit „0“.
  - Ein Leerzustand mit „Filter zurücksetzen“.
  - Filter auch auf der Seite „Übungen“ (Suche), nicht nur in der Gruppe.

### B2 · Profilmenü führt ins Leere, Einstellungen fehlen

- **Befund:**
  - „Konto“, „Einstellungen“ und „Datenschutz“ im Profilmenü springen auf **Pläne** (`v9.js`, `href="#plans"`).
  - Der Brief verlangt den Bildschirm Einstellungen („danach Pläne, Kalender, Einstellungen“).
  - Wer im Mockup „Einstellungen“ antippt, landet auf einer falschen Seite. Das ist derselbe Fehlertyp wie der falsch aktive Navigationspunkt in V8.
- **Beleg:** `390-int-profile.png`, Code `profileSheet()`.
- **Korrektur:**
  - Eigener Screen `#settings` mit Sprache, Figur Mann/Frau, Akzent, Schrift, Darstellung, Datenschutz und Konto.
  - Die Menüpunkte verlinken dorthin bzw. auf Unterbereiche.
  - Bis dahin: deaktiviert mit „folgt“, nicht auf eine fremde Seite.

### B3 · Training 390 px: aktiver Satz unter der Aktionsleiste

- **Befund:** Beim Öffnen von `#training` (Satz 2 aktiv) verdeckt die schwebende Leiste „1:25 · Satz 2 bestätigen“ genau die aktive Satzzeile. Gewicht 62,5 und Wdh. 8 sind nicht sichtbar. Man bestätigt einen Satz, den man nicht sieht.
- **Beleg:** `390-training.png` (Zeile 2 ab y ≈ 720, Leiste ab y ≈ 760).
- **Korrektur:**
  - Die aktive Satzzeile beim Öffnen und nach jedem Bestätigen in den sichtbaren Bereich scrollen: `scrollIntoView({block:'center'})`, `scroll-margin-bottom` ≥ Leistenhöhe + 16 px.
  - Medienfläche auf 390 px kompakter (z. B. 180 statt 220 px), damit Satz 1–3 und die Leiste ohne Scrollen passen.

### B4 · Zeitlogik zwischen den Screens widersprüchlich

- **Befund:**
  - **Heute** steht vor dem Training: „2/3“, „Training starten“.
  - **Kalender** zeigt Fr 27.11. „heute“ schon als erledigt mit 52 min · 16 Sätzen.
  - **Auswertung** zählt die Woche mit 3 Trainings, **Muskelkarte** mit „3 Trainings“.
  - Kein Hinweis auf einen anderen Zeitpunkt (V5 hatte Uhrzeiten).
  - Wer Heute → Kalender tippt, sieht ein Training als erledigt, das er laut Heute noch nicht begonnen hat.
  - Dazu kommt: Der Kalender zeigt für Ganzkörper A am 23.11. ein Bein-Thumbnail, am 27.11. ein Brust-Thumbnail. Gleicher Plan, anderes Bild.
- **Beleg:** `390-today.png` gegen `390-calendar.png`.
- **Korrektur:**
  - Einen Zeitpunkt für alle Screens: entweder überall vor dem Training (Kalender Fr = „geplant“, Auswertung und Muskelkarte mit 2 Trainings) oder nach dem Abschluss als zweiter, klar benannter Zustand.
  - Thumbnail je Plan einheitlich.

### B5 · Pause-Logik

- **Befund:**
  - (a) „Pause beenden“ ist nur ein Link nach `#training`. Der Timer läuft weiter, die Aktionsleiste im Training zeigt danach „1:59“ und zählt herunter. Gemessen im Klickablauf nach jedem „Pause beenden“.
  - (b) Bei +15 s über die Gesamtzeit hinaus wird `T.total` erhöht, die Beschriftung bleibt aber „von 2:00“. Gemessen: „2:15 · von 2:00“.
- **Beleg:** Klickprotokoll; `paintTimer()` aktualisiert `von …` nicht.
- **Korrektur:**
  - „Pause beenden“ stoppt den Timer (`clearInterval`, `remaining = 0`), und die Leiste zeigt „Pause –“ oder blendet den Timer aus.
  - `paintTimer()` schreibt auch „von {total}“.

### B6 · Variante C bei 390 px kaputt

- **Befund:**
  - Archivo Expanded bricht „GANZKÖRPER A“ als „GANZKÖRPE“ / „A“ um, das „R“ ist am rechten Rand abgeschnitten.
  - Das Plus-Badge „Kniebeuge heute 62,5 kg (+2,5)“ hat in Neon-Rot nur 4,46 : 1 (< 4,5).
  - Die Variantenseite zeigt genau diese Kombination dem Nutzer.
- **Beleg:** `390-today-C.png`, Audit.
- **Korrektur:**
  - Für Archivo Expanded `font-size: clamp(…)` mit `overflow-wrap: anywhere` vermeiden. Stattdessen die Größe so wählen, dass der längste Plantitel bei 358 px Breite passt (Messung mit „GANZKÖRPER A“).
  - Badge-Text in Variante C `#ff5c7a` oder heller.

### B7 · Figuren-Platzhalter strahlen keine Masse aus, Zielregion teils nicht im Bild

- **Befund (visuell, gegen Referenz 1, Referenz 2 und `uebersicht-referenz`):**
  - Die schematische Figur besteht aus flachen, kantigen Panelen mit dunklen Fugen. Sie wirkt wie eine Rüstung oder ein Roboteranzug, nicht wie Muskulatur. Es gibt keine Muskelbäuche, keine Faserrichtung, kein Volumen-Licht.
  - Die Proportionen sind schlank: Schulter zu Taille sichtbar unter dem massigen Stencil-Stil der Übersichtsreferenz.
  - Bei 1280 px zeigt die Karte **Arme** fast nur den Rumpf (Bauchplatten). Die Arme sind nur als rote Streifen am Kartenrand zu sehen. **Schultern** ebenso.
  - Die Übungs-Thumbnails (56 px) zeigen statische Körperausschnitte statt der Übung (Referenz 2: ganze Figur in der Bewegung). Bei Beinübungen lesen sie sich als abstrakte rote Balken, z. B. „Beinbeuger liegend“, „Wadenheben“.
  - Das ist genau der Nutzerkritikpunkt aus dem Brief („billig“, „Fitness und Muskelmasse ausstrahlen, ähnlich wie die Figuren“). Die Kennzeichnung „Schema · Render folgt“ ist vorhanden. Der Nutzer beurteilt aber, was er sieht.
- **Beleg:** `1280-exercises.png` (Arme, Schultern), `390-exercises-full.png`, `390-group-beine-full.png`.
- **Korrektur** (bis die Renders von D78 da sind):
  - Schemafigur massig machen:
    - Schulter- zu Taillenbreite ≥ 1,6,
    - Oberarm- und Oberschenkelumfang deutlich größer,
    - Deltamuskel rund über die Schulterlinie,
    - Muskelflächen mit Bauchform, innerem Verlauf (Licht oben, Schatten unten) und 1–2 Faserlinien statt gerader Panelkanten,
    - Fugen dünner.
  - Bildausschnitt je Gruppenkarte so wählen, dass die Zielregion in der Bildmitte und mindestens ⅓ der Kartenhöhe groß ist (Arme: Oberarm von vorn und hinten, Schultern: Schulterpartie von schräg).
  - Übungs-Thumbnails als Ganzkörper-Silhouette in der Übungshaltung (Schlüsselpose), Zielmuskeln rot, wie in Referenz 2.

---

## Hinweise (nicht blockierend)

- **H1 · Abschluss statisch:** Wer die Vorschläge abhakt (62,5 × 8, 8), sieht im Abschluss „11 · 10 · 10“. Das ist bekannt aus V5 und sollte endlich den bestätigten Werten folgen.
- **H2 · Inaktive Navigation:** 1,9-px-Umriss. Besser die gefüllte Glyphe mit 55–60 % Deckkraft. Aktiv bleibt sie voll in Volt.
- **H3 · Ring-Beschriftung:** „Muskelgruppen im Ziel“ bricht auf 390 px zweizeilig um, darunter folgt die Zahl mit nur etwa 6 px Abstand (`390-today.png`). Kürzer als „Gruppen im Ziel“ oder `margin-bottom: 8px`.
- **H4 · Skala der Muskelkarte:** Die höchste Stufe („über 20“) ist die hellste Farbe (Pfirsich) und wirkt dadurch schwächer als 10–20 (Rot). Die Stufe „viel“ sollte am kräftigsten oder mit Kontur gezeigt werden.
- **H5 · Abschluss:** „Halten“ rechts in der Liste steht in einer anderen, schwereren Schrift als die kg-Werte (`390-summary-full.png`).
- **H6 · Hero:** Der Testclip (Beckenheben) passt nicht zum Plan „Ganzkörper A“, der mit der Kniebeuge beginnt. Er ist gekennzeichnet. Für die Nutzervorlage besser ein Poster der ersten Übung.

## Nächster Schritt

Zurück an den Mockup-Experten: B1–B7, danach erneute Abnahme durch mich mit derselben Methode. B7 hängt teilweise an D78 (Grafik-Team). Die Schemafigur kann der Experte aber selbst massiger machen. Erst nach bestandener Abnahme geht V9 an den Nutzer.
