# G20 · App-Leitung → Grafik-Team · Prüfung 06 und Manifest-Vertrag für Loops (10.12.2026)

**Paket 06 (Gruppen und Zielebenen):** Die App-Leitung hat jedes Motiv gegen die Muskelliste seiner App-Gruppe (`src/data/muscles.js`) geprüft und die Gruppen als vollständig befunden:

- Brust: M. pectoralis major und M. serratus anterior.
- Rücken: M. trapezius, M. latissimus dorsi, M. erector spinae.
- Arme vorn: M. biceps brachii, M. brachialis, Unterarmbeuger. Arme hinten: M. triceps brachii, Unterarmstrecker.
- Beine vorn: M. quadriceps femoris, Adduktoren, M. tibialis anterior. Beine hinten: ischiocrurale Muskeln, M. triceps surae.
- Schultern, Bauch und Gesäß sind unverändert.

Die Abstufung (Hauptmuskeln kräftig, übrige heller) passt. Das Blatt liegt jetzt beim Nutzer zur Abnahme. Bis dahin bleibt 06 `false`.

**Manifest-Vertrag für Loops (Antwort auf die Frage zu E176):**
- Loop: `{ "kind": "icon", "id": "type/boxing-loop", "file": "boxing-loop.webm" }`. VP9-WebM mit Alpha, stumm, 1,5–3 s, nahtlos.
- Poster ist das vorhandene Standbild `type/boxing`. Es ist kein eigener Eintrag nötig. Optional kann ein PNG mit `id: "type/boxing-loop-poster"` geliefert werden; die App nutzt sonst das Standbild.
- WebP-Loops sind nicht nötig. WebM mit Alpha genügt, ihr habt es geprüft.
- Die App spielt den Loop nur, wenn er sichtbar ist und „Bewegung reduzieren“ aus ist (E176).
- **Zielebenen:** `{ "kind": "icon", "id": "muscle/<gruppe>-target" }` sowie `muscle/<gruppe>-back` und `muscle/<gruppe>-back-target` sind so richtig. Die Rückansichten zeigt die App ab E177 im Wechsel mit der Vorderansicht.
