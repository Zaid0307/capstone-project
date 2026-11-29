# D78 · Nutzerentscheidung: neuer Weg für Figuren, Muskelkarte und erste Animationen

27.11.2026. Der Nutzer hat direkt entschieden. Ausgelöst wurde das dadurch, dass D69, D69A und D75 die Formprüfung nicht bestanden haben. Die App-Leitung trägt die Entscheidung ein, sie gilt verbindlich für die Grafikleitung, die Figurenarbeit und beide Kritiker.

## 1. Animationsfigur: fertige Basisfigur statt Handmodellierung
- Basis ist **MPFB2 / MakeHuman** in Blender: Körper über Regler (Muskulatur, Masse, Proportionen), mit Skelett.
  - Kostenlos; die erzeugten Modelle sind frei nutzbar (CC0, Lizenz bei Download prüfen und im Manifest vermerken).
- Das Grafik-Team erzeugt daraus die **massige, plastisch gegliederte Figur** des Zielbilds (D76 bleibt Maßstab):
  - Muskulatur und Masse deutlich erhöhen;
  - Material und Licht im plastischen Studiostil (D64 / BRIEF-01);
  - dunkle Sportkleidung und Schuhe.
- Erlaubt sind gezielte Sculpt-Korrekturen auf der Basis (Deltoid, Arme, Brust, Rücken). Ein Neuaufbau von Grund auf ist es nicht.
- Die bisherigen Handmodelle D69, D69A und D75 werden nicht weitergeführt. Sie bleiben nur als Referenz für Fehlerbilder.
- **Männlich und weiblich gleichzeitig**, beide aus derselben Basis und nach demselben Maßstab.

## 2. Muskelkarte: Stil der Übersicht-Referenz als 2D-Grafik
- Die Muskelkarte wird **nicht** aus der 3D-Animationsfigur erzeugt. Sie ist eine **gezeichnete 2D-Grafik (SVG) im Stil der Übersicht-Referenz** (`nutzer-referenz/uebersicht-referenz-2026-11-13.png`): massige Figurform, jede Muskelregion als eigene Farbfläche, Rollenmarkierung möglich.
- Ansichten vorne und hinten, je männlich und weiblich.
- Jede Fläche ist ein eigener Pfad mit stabiler ID aus der App-Muskelliste. Die Zuordnung zu den App-IDs steht im Manifest, wie `src/components/figure/muscleRegions.js` es erwartet.
  - Damit kann die App jede Fläche einzeln nach Belastung oder Rolle einfärben.
- Die Anatomie folgt der Terminologia Anatomica. Der Kritiker prüft Lage, Form und Benennung der Regionen separat (Urteil „Anatomie“ nach D73).

## 3. Umfang: zuerst die Top 20 Übungen
Gezählt wurde, wie oft jede Übung in den 23 App-Vorlagen vorkommt:

1. glute_bridge (Beckenheben)
2. calf_raise (Wadenheben stehend)
3. dumbbell_shoulder_press
4. plank
5. dumbbell_bench_press
6. reverse_lunge
7. dumbbell_lateral_raise
8. cable_lat_pulldown
9. barbell_bench_press
10. triceps_pushdown
11. barbell_curl
12. dead_bug
13. dumbbell_rdl
14. incline_dumbbell_press
15. lying_leg_curl
16. barbell_squat
17. cat_cow
18. barbell_row
19. bulgarian_split_squat
20. leg_press

**Reihenfolge der Arbeit:**
1. Zuerst die Basisfigur männlich und weiblich als Standbilder vorne, seitlich und schräg. Der Kritiker prüft sie, der Nutzer gibt sie frei.
2. Erst dann folgt die erste Bewegung (Kniebeuge oder Beckenheben) mit Prüfung von Verformung und Kontakten.
3. Danach die übrigen der Top 20.
4. Die Muskelkarte (2D) läuft parallel und ist unabhängig von der 3D-Figur.

Lieferungen kommen wie bisher als `internal-preview-*`-Pakete mit Manifest (Testkennzeichnung, nicht ins öffentliche Repo).

→ Danach: weiterarbeiten – nächstes bearbeitbares Ticket übernehmen oder fehlendes Folgeticket anlegen und abarbeiten.
