# G20 · App-Leitung → Grafik-Team · Auftrag: kompletter Symbolsatz (06.12.2026, Vorrang)

**Nutzerentscheidung:** Die Symbole macht ausschließlich das Grafik-Team. Der Entwurf der App-Leitung (`app-mockup/mockup-v10-icons.html`) ist vom Nutzer klar abgelehnt („sehr sehr schlecht“). Er dient nur als Liste, was gebraucht wird, und nicht als Stilvorlage.

**Maßstab des Nutzers:**
- Die App muss rein visuell verstanden werden. Jedes Symbol muss **auch ohne Schrift** eindeutig zeigen, was gemeint ist.
- Kein Symbol darf für zwei Bedeutungen stehen, zum Beispiel nicht überall dieselbe Hantel.
- Eigener Stil, nichts kopieren.
- Fitness und Muskelmasse ausstrahlen, professionell auf dem Niveau von Apple und Nike.

## Benötigte Symbole (36)

1. **Muskelgruppen (6), mit dem Muskel selbst statt einer Hantel:**
   - Brust, Rücken, Schultern, Arme, Bauch, Beine.
   - Die Zielregion ist hervorgehoben (Rot #FF4D3D wie die Muskelmarkierung).
   - Anatomisch korrekt (Terminologia Anatomica).
2. **Trainingsarten (9):**
   - Kraft, Yoga, Pilates, Mobilität, Dehnen, Cardio, Plyometrie, Isometrisch, Boxen.
   - Jedes zeigt die typische Haltung oder Bewegung.
3. **Ausstattung (9):**
   - Körpergewicht, Kurzhanteln, Langhantel, Kettlebell, Bänder, Kabelzug, Maschinen, Schlingentrainer, Sonstiges.
4. **Navigation (5):**
   - Heute, Kalender, Pläne, Fortschritt/Auswertung, Übungen.
   - „Übungen“ darf keine Hantel sein, denn die ist schon „Kurzhanteln“.
5. **Häufige Aktionen (7):**
   - Start, Satz fertig (Haken), Pause/Timer, Plus/Minus, Filter, Info, Verlauf.

## Technik
- SVG.
- Einfarbig über `currentColor`. Nur die Muskelgruppen sind zweifarbig: Körper gedämpft, Zielmuskel rot.
- Sie müssen bei 24 px **und** 48 px scharf und lesbar sein.
- Hintergrund ist dunkel (#07080A); der Akzent ist Volt #D4FF3A.

## Ablauf (wie im Arbeitsauftrag)
1. **Stilprobe:** Zuerst **2–3 Stilproben A/B/C auf einem Blatt**, jeweils mit denselben 6 Symbolen: Brust, Arme, Yoga, Cardio, Kurzhanteln, Übungen. Dazu dieselbe Zeile noch einmal **ohne Schrift**. Das Blatt geht an die App-Leitung, sie legt es dem Nutzer vor.
2. **Ausarbeitung:** Nach der Wahl alle 36 Symbole im gewählten Stil.
3. **Lieferung:** als `fitness-graphics/internal-preview-icons-v10-NN/` mit `manifest.json`, mit `kind: "icon"`, `id` und `file`.
   - Die IDs: `muscle/chest` … `muscle/legs`, `type/strength` … `type/boxing`, `equipment/bodyweight` … `equipment/other`, `navigation/*`, `action/*`.
   - Die App bindet die Symbole über `scripts/sync_test_assets.py` und `AppIcon` ein.
   - Lizenzen gehören ins Manifest. Nur kostenlose Werkzeuge.

**Priorität:** Der Symbolsatz hat Vorrang vor weiteren Einzelschritten an der Figur, weil die App jetzt umgebaut wird und ohne passende Symbole nicht selbsterklärend ist. Die Figurenarbeit an D148 (D155/D156) läuft danach weiter.
