# V7 · Durchgängige GetFit-Designprobe nach BRIEF-01

[Demo öffnen](mockup-v7.html) · [Desktop-Auswertung](mockup-v7.html#analysis) · [Planeditor](mockup-v7.html#new-plan) · [Training](mockup-v7.html#workout)

V7 ist eine zusammenhängende lokale App-Designprobe. Die Desktop-Sidebar und die mobile schwebende Glasnavigation verbinden die tatsächlichen Designzustände. Mobil stehen Übungsauswahl, Plananlage und Satzbestätigung im Vordergrund. Auf Desktop ist die Auswertung in zwei ruhige Datenspalten gegliedert. Die mobile Satzkarte erscheint vor Medien und Technikhinweisen. Alle Zahlen der Historie und Auswertung sind Beispieldaten.

## Vorhandene Bereiche und Hash-Routen

| Bereich | Route |
|---|---|
| Heute | #today |
| Wochenkalender | #calendar |
| Tagebuch | #diary |
| Trainingspläne | #plans |
| Neuer Plan | #new-plan |
| Planübersicht | #plan/full-a |
| Plan bearbeiten | #edit-plan/full-a |
| Übung zum Plan hinzufügen | #picker |
| Übungsbibliothek | #exercises |
| Muskelgruppe | #muscle-group/legs |
| Übungsdetail | #exercise/glute_bridge |
| Training beginnen | #workout |
| Laufendes Training | #training |
| Satzpause | #rest |
| Trainingsabschluss | #summary |
| Auswertung | #analysis |
| Übungsverlauf | #exercise-analysis/barbell_squat |
| Muskelübersicht | #muscle-map |
| Einstellungen | #settings |
| Konto und Gastansicht | #account |
| Datenschutz | #privacy |

Der Kalender zeigt die echte Woche 23.–29. November 2026. Woche vor/zurück und Tagesauswahl funktionieren. Pläne können benannt, mit Übungen ergänzt, gespeichert und bearbeitet werden. Der Katalog enthält acht ausgewählte Übungen mit echten App-IDs. Die Suche und Muskelgruppenfilter funktionieren. Die vollständige App-Bibliothek wird in dieser Designprobe nicht repliziert.

Training bestätigt jeweils einen Satz, zeigt eine laufende Pause mit ±15 Sekunden, wechselt zum nächsten Satz beziehungsweise zur nächsten Übung und führt zum Abschluss. Die bestätigten Gewichte und Wiederholungen gehen in die Zusammenfassung ein. Das Speichern fügt das Training einmalig der lokalen Sitzungshistorie hinzu. Die Auswertung bleibt ein fest gekennzeichneter Beispieldatensatz. Ihr Zeitraumumschalter zeigt die Auswahl, weist bei 8/12 Wochen aber auf die nur vier hinterlegten Beispielwochen hin.

## Profil und Darstellung

Das Profilmenü sitzt rechts oben und öffnet Konto, Darstellung und Datenschutz. Der Settings-Dialog zeigt Name, lokales Profilbild, drei Flächenmodi Hell/Weiß/Dunkel, Blau/Rosa/Grün und freie Farbwahl mit Vorschau. Hauptbutton-Schrift und textlicher Akzent werden für die Farbhelligkeit angepasst. Menüs, Navigation und Dialog verwenden blur(24px). Datenkarten bleiben ruhiger und weitgehend deckend.

Name, Theme, Akzent und Pläne liegen lokal unter getfit.mockup.v7.preferences beziehungsweise getfit.mockup.v7.plans. Das Profilbild bleibt nur als Blob-URL in der Sitzung. PNG/JPEG/WebP bis 5 MB werden anhand Signatur, MIME und tatsächlicher Dekodierung geprüft. Grenzen sind 8192 Pixel pro Achse und 30 Millionen Pixel. Profilbild entfernen und Reset sind implementiert. Manrope kommt wie in V5/V6 von Google Fonts, mit Systemschrift als Rückfall.

## Tatsächlich vorhandene Grafiken

Die Oberfläche verwendet SVGs aus dem vollständigen 92-Icon-Projektpaket. Medien werden anhand ihrer Übungs-ID eingebunden. glute_bridge und bodyweight_squat besitzen jeweils echte Projektclips und Poster. Für andere Übungen wird das fehlende Testmedium benannt. Referenz-Screenshot-Ausschnitte werden nicht als eigene Grafik verwendet.

Die gewünschte neue Körperfigur und die exakt passende interaktive Muskelmaskenebene stehen separat in Prüfung. Die Muskelübersicht zeigt deshalb lesbare Zahlen und benennt den offenen Figurenstand. Ungeprüfte Flächen werden nicht als fertige Belastungsanzeige dargestellt.

## Prüfungen

JavaScript-Syntax mit node --check bestanden. Die eigene Browserprüfung umfasst 19 Routen bei 390 × 844 und 1280 × 800, insgesamt 38 Ansichten. Alle eingebundenen Bilder und Icons laden, keine JavaScript-Ausnahme und kein horizontaler Überlauf. Settings passen in beide Fenster. Die tatsächlichen mobilen Heute-/Training-/Settingsansichten sowie Desktop-Auswertung und Planeditor wurden gesichtet. Eigene Messdaten und Screenshots liegen unter [v7-author-review](v7-author-review/browsercheck.json).

Die unabhängige Prüfung liegt unter [D68-Prüfbericht](../from-design/brief-01-abnahme/d68-browsercheck.json). Sie bestätigt 38 Routenansichten, Profilmenü mit Escape/Fokus, alle drei Themes, Akzentpresets und freie Farbe, ein tatsächlich gewähltes/entferntes Rasterprofilbild, zwei bestätigte Sätze über Pause und Abschluss sowie Plananlage. Die letzte mobile Satzkarten-Vorreihung ist Bestandteil der aktuellen Ansicht. Der neue D67-Studio-Testclip ist jetzt aus dem Paket internal-preview-studio-01 anhand der ID glute_bridge eingebunden. Ein gezielter letzter Browserlauf bei390 × 844 und1280 × 800 bestätigt die Paketpfade, den 480 × 330-Clip, vier Sekunden Laufzeit, das passende480 × 330-Poster und tatsächliche Dekodierung nach Benutzeraktion. Die Wiedergabezeit stieg auf0,50/0,54 Sekunden, je11 Frames wurden dekodiert. Kein horizontaler Überlauf. Die tatsächlichen Screenshots wurden gesichtet. Bericht: [studio-media-check.json](v7-author-review/studio-media-check.json). Die massigere Referenzform D69 ist weiter offen.

## Grenzen und Übergabe

Keine echte Anmeldung oder Server-Synchronisierung. Die Gastansicht ist ein lokaler Designzustand. Neue Körperform, anatomische Freigabe, präzise Muskel-ID-Geometrie, komplette Übungsmedien und Nutzertest stehen aus. Native Screenreader und reale Mobilgeräte wurden nicht geprüft. App-Quellen bleiben Aufgabe der Entwicklung.

Die editierbare Quelle besteht aus mockup-v7.html, v7.css und v7.js. Der JavaScriptcode ist mit den bereits im Projekt installierten Babel-Werkzeugen lesbar formatiert. Es wurden keine Pakete installiert.

Weiterarbeiten. Die tatsächlich geprüfte V7-Demo und D67-Medienbindung sind zur gemeinsamen Übergabe bereit. Die nächste erforderliche Produktionsaufgabe bleibt die referenzgerechte massigere Körperform D69 und deren passende Muskelgeometrie. Die Nutzerfreigabe und die Umsetzung in der echten App folgen durch die Projektleitung.
