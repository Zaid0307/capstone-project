# E07 · Strenge Abnahme V10 „Kinetik-Glas", Runde 2 (Kritiker)

Stand 07.12.2026, nach Karte E167 (Commit 5c52c94, react-router 7.18.7). `npm run build`, `vite preview` Port 4326, simuliertes Konto (Dunkel/Volt, `appearanceV10`), 390x844 und 1280x800. Screenshots (außerhalb des Repos):
`C:\Users\faree\AppData\Local\Temp\claude\91ebe045d59c8702\d675c1ce-a8ad-4c6c-9a6b-f9404283335c\scratchpad\critic-v10-r2\` (m- = mobil, d- = Desktop).

**Platzhalter (einmal vermerkt, nicht gezählt):** Figuren/Muskelbilder, graue Hantelfläche im Übungsdetail, „Bild folgt", alle Kategorie-Icons und Wörter in den Filter-Chips (G20).

Legende: OK = behoben/bestanden, OFFEN = weiterhin Mangel, NEU = neues Problem, n.g. = nicht geprüft.

## A. Punkte aus Runde 1

| # | Punkt (Runde 1) | Ergebnis | Beleg / Reproduktion |
|---|---|---|---|
| 1 | Training: „Satz fertig" bei leerem Gewicht (major) | OK. Erster Satz ist vorbelegt (34 kg bzw. 41 kg aus „Letztes Mal"), „Satz fertig (Aufwärmsatz 1)" nimmt den Satz an, danach Pause. Den Leerzustand selbst (Feld wirklich leer, Text „Gewicht eintragen") konnte ich nicht herstellen, weil die Vorbelegung ihn verhindert: n.g. | `m-tr1.png`, `m-flow-mid.png`, `m-tr-empty2.png` |
| 2 | L/R ohne Text (minor) | Teilweise OK. Aria „Seiten getrennt erfassen", `aria-pressed` false/true, gedrückt = Volt gefüllt. Sichtbar bleibt das Wort „L/R" und das Überspringen-Icon (Play mit Strich) ohne Text; für Sehende nur halb selbsterklärend. minor, G20 | `m-lr-on.png` |
| 3 | Kalender: Zukunft vs. verpasst (major) | OK mit NEU. Geplant = Volt-Umriss ohne Kreuz, Verpasst = gedämpft gestrichelt mit Kreuz, Legende mit „Geplant" und „Verpasst" vorhanden. **NEU (minor bis major, Inkonsistenz):** In der laufenden Woche sind vergangene, nicht trainierte Tage im Kalender „Geplant" (Umriss, Aria „Geplant", z. B. Mo 30.11., Mi 2.12., Fr 4.12.), auf Heute-Seite und Wochenkarte aber „verpasst" (Kreuz). Ursache: `calendar.js` Zeile 113 (Status „open" bis Wochenende), `WeekCard.jsx` Zeile 71 zählt „open" als missed. Ein Tag ist an zwei Stellen unterschiedlich gezeichnet. | `m-today.png`, `m-calendar.png`; Aria-Labels per Skript ausgelesen |
| 4 | Touch-Ziele (minor) | OK auf Heute (Wochenkacheln), Übungsdetail (Pillen), Auswertung (Zeitraum): 0 Elemente unter 44 px. **NEU minor:** Vorlagen-Filter „Tage pro Woche", Chip „4" ist 37x44 px. Repro: `/plans/new`, Messung `getBoundingClientRect`. | `m-plans-new.png` |
| 5 | Vorlagenliste textlastig (major) | Weitgehend OK. Fakten-Chips (3x/Wo, 35 min, Niveau, Ziel), ein Satz Beschreibung einzeilig abgeschnitten, Details hinter „Über diesen Plan". Restpunkt minor: pro Karte weiterhin 5 Elemente und zwei Textzeilen (Niveau und Ziel als Wort), Beschreibung auf Ellipse gekürzt statt ganz weg. | `m-plans-new.png` |
| 6a | „läuf" abgeschnitten | OK: Beschriftung „jetzt". | `m-analysis.png` |
| 6b | Wortumbruch „Koordinationsleite/r" | OK: Umbruch nur an Wortgrenzen. | `m-legs.png` |
| 6c | Rot/Orange ohne Legende | OK: „Hauptmuskel / hilft mit" unter den Pillen. | `m-detail.png`, `d-detail.png` |
| 6d | Kontrast ausgegrauter Filter-Chips | n.g. (Filterleiste nicht erneut geöffnet). | – |
| 6e | Desktop: Übungsdetail nutzte Breite nicht | OK: zwei Spalten (Medienfläche und Muskeln links, Fakten, Ausführung und Aktionen rechts). Übungsliste Desktop nicht erneut bewertet. | `d-detail.png`, `d-exercises.png` |
| 6f | Pause: Link „Training abschließen" Kontrast | OK: weiß, unterstrichen. | `m-tr-empty2.png` |
| 6g | Überschrift „Vorschläge aus deinem Training" winzig | n.g. in Nahansicht; Fortschrittsseite lief ohne Überlauf (sw 390), Überschrift nicht per Screenshot beurteilt. | – |
| 6h | Tagebuch: Papierkorb ohne Abstand | OK: Löschen-Symbol sitzt abgesetzt rechts neben der Karte. | `m-diary.png` |
| 6i | Schritt-Titel mit „…" abgeschnitten (Detail) | OFFEN, minor: „Aus der ganzen Fußsohle kraftvoll ..." und „Oben ausatmen und für die ..." auch am Desktop, wo Platz wäre. | `m-detail.png`, `d-detail.png` |
| 6j | Volumen-Diagramm ohne Werteachse | OFFEN, minor: nur Mittelwert unter dem Diagramm. | `m-analysis.png` |

## B. Zuvor nicht geprüfte Punkte

| Punkt | Ergebnis | Beleg |
|---|---|---|
| Training bis Zusammenfassung | OK. 18 von 18 Sätzen durchgespielt (Satz fertig, Pause, Weiter), „Training beenden" führt zur Seite „Geschafft": große Zahlen (Dauer, Sätze, Volumen, Rekorde), Wochenkarte, Stimmung 1 bis 5, „Fertig". Mängel minor: Block „Kennzahlen" wiederholt dieselben Zahlen als Text, und er nennt „Plantreue 78 % (Mit Abweichungen)", während „Abweichungen vom Plan" darunter „Alles wie geplant" sagt (widersprüchlich). | `m-summary.png`, `m-flow-end1.png` |
| Plan-Editor, bestehender Plan | OK, funktionsfähig: Tagesreiter, Wochentags-Chips, Übungskarten mit Satz-Stepper, Sortieren, Speichern, Rückgängig. Keine Überläufe, Touch-Ziele ≥ 44 px. Mängel minor: je Übung stehen Satz/Wdh./Pause sowohl als Chips („3 x 8-12", „2:00") als auch als Eingabefelder (doppelte Information); Feld „kg" ohne Hinweis. | `m-editor.png` |
| Tastaturfokus Desktop (Heute, Übungen, Training) | OK. Reihenfolge logisch (Profil, Pläne, Heute nachholen / Anderer Tag / Auslassen, Suche, Filter, Chips, Karten; Training: Zurück, Beenden, Stepper, Eingaben). Jedes fokussierte Element zeigt `:focus-visible` mit 3 px Volt-Outline plus 3 px weißem Ring. | Messprotokoll per CDP-Tab-Tasten; `d-kb-*.png` nicht erzeugt (Werte statt Bild) |
| Reduced Motion zur Laufzeit | OK. `Emulation.setEmulatedMedia prefers-reduced-motion: reduce`: auf Heute, Übungsdetail und Pausen-Overlay `getAnimations().length` = 0 (vorher 4, 2, 4 laufende Animationen mit 0,24 bis 0,42 s) und 0 Elemente mit Transition (vorher 36, 30, 37). | Skriptausgabe, `m-rest-reduce.png` |
| Horizontaler Überlauf 390 px | OK: `scrollWidth` = 390 auf allen geprüften Seiten, auch Training, Zusammenfassung und Editor. (Desktop 1265 bei 1280 wegen Scrollleiste, kein Überlauf.) | Messung im Skript |

## C. Weitere Seiten (Kurzbefund)

| Screen | Ergebnis |
|---|---|
| Heute 390/1280 | OK. Klare Hierarchie, Wochenkarte mit Hantelstufen. Minor (aus Runde 1 unverändert): drei Plan-Karten wiederholen „Ruhetag · nächstes Mo". |
| Auswertung | OK. Zeitraum-Knöpfe ≥ 44 px, große Zahlen, Volt-Balken. |
| Tagebuch | OK. Datum groß, Fakten als Icons. |
| Pläne | OK. |
| Übungsgruppe | OK (siehe 6b). |
| Anatomie (TA) | OK in Pillen und Gruppentiteln („Dreiköpfiger Wadenmuskel", „Großer Gesäßmuskel"); Figuren Platzhalter. |
| Icons ohne Doppelbedeutung | OFFEN (G20): Hantel-Symbol steht weiterhin für Navigation „Übungen", Gerät „Langhantel", Kalender „Training" und Tagebuch-Eintrag. Nach Icon-Lieferung erneut prüfen. major, aber an G20 gebunden. |

## Gesamturteil: PASS (mit Auflagen)

Beide major-Punkte aus Runde 1 (stummer Hauptknopf, Kalendersymbol) sind behoben, die Touch-Ziele fast vollständig, Fokus und Reduced Motion bestehen die Laufzeitprüfung, der Trainingsablauf bis zur Zusammenfassung funktioniert. Keine blocker, kein major außer dem an die Grafik gebundenen Doppelsinn der Hantel. Offen bleiben kleinere Fehler.

## Verbleibende Korrekturen (Priorität)

1. **Kalender vs. Wochenkarte**: gleiche Darstellung für vergangene, offene Tage der laufenden Woche (entweder beide „offen/nachholbar" mit eigenem Symbol, oder beide „verpasst"). minor bis major.
2. **Zusammenfassung**: Widerspruch „Plantreue 78 % (Mit Abweichungen)" gegenüber „Alles wie geplant" klären; Textblock „Kennzahlen" streichen (steht schon groß darüber).
3. **Chip „4"** im Vorlagen-Filter auf 44 px Breite (`min-width`).
4. **Schritt-Titel** im Übungsdetail nicht mit „…" kappen (Zeilenumbruch erlauben, Desktop hat Platz).
5. **Plan-Editor**: Satz/Wdh./Pause nicht doppelt zeigen (Chip oder Feld).
6. **Vorlagenliste**: Beschreibung ganz in „Über diesen Plan" verlegen.
7. Volumen-Diagramm mit Werteachse oder Wert beim Antippen; Filter-Chip-Kontrast und Überschrift Fortschritt in Runde 3 kurz prüfen (n.g.).
8. G20: L/R- und Überspringen-Symbol, Hantel-Doppelbedeutung.
