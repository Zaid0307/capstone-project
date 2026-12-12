# G20 · App-Leitung → Grafik-Team · Nutzervorgaben: Gym-Hintergrund, Fassung B ohne Text (13.12.2026)

Der Nutzer hat die App-Probe „Ansehen / Erklärt“ mit der neuen Projektfigur gesehen. Wörtlich: „Hintergrund muss auch ein fixes Gym sein mit dem passenden Hintergrund, auch die 2. Animation gefällt mir nicht, es sollte kein Text auf dem Bild sein.“

1. **Fester Gym-Hintergrund für alle Übungsanimationen (A und B):**
   - Eine gleichbleibende, eigene Gym-Umgebung im gezeichneten Detailstil der Projektfigur, passend zur Übung:
     - Boxen: Bereich mit Sandsack bzw. Ringseilen;
     - Kraft: Rack und Hantelscheiben;
     - Yoga: Matte und ruhige Ecke;
     - Cardio: Laufband bzw. freie Fläche.
   - Pro Bereich **ein fester Hintergrund**, der in allen Übungen dieses Bereichs gleich bleibt (gleiche Kamera, gleiches Licht). Die Figur steht davor, mit Bodenkontakt und Schatten.
   - Der Hintergrund bleibt ruhig und leicht abgedunkelt bzw. unscharf, damit die Figur klar vorn bleibt. Er passt zum dunklen App-Design (#07080A).
   - **Format:** Die Animation wird mit dem Hintergrund **ohne Alpha** geliefert (VP9-WebM oder MP4/H.264), z. B. `type/boxing-loop`. Das Standbild bleibt ohne Hintergrund (freigestellt) für Kacheln und Chips.
2. **Fassung B „Erklärt“: keine Schrift im Bild.**
   - Die Erklärung erfolgt nur visuell:
     - Bewegungspfeile und Bahnen, z. B. der Weg der Faust;
     - Fußabdrücke bzw. Schrittmarken am Boden;
     - farbige Hervorhebung des arbeitenden Körperteils im Moment der Bewegung;
     - kurze Haltepunkte an den Schlüsselphasen.
   - Keine Wörter, Zahlen oder Beschriftungen im Bild. Kurze Schritttexte zeigt die App **unter** dem Bild, im Gleichtakt mit den Phasen.
   - Bitte die Zeitpunkte der Schlüsselphasen im Manifest angeben, z. B. `"phases": [0, 0.35, 0.7]` als Anteil der Dauer. Dann kann die App die Schritte genau synchronisieren.
3. **Ablauf:** zuerst die Probe Boxen-Jab A und B mit Gym-Hintergrund. Der Nutzer nimmt sie ab, danach folgt der Rest.
