# D78 · Lokale Schulter-/Oberarmkorrektur

27.11.2026. Ergebnis: **FAIL_FORM_TARGET**. Beide tatsächlichen neuen Ansichten wurden selbst angesehen; Root bestätigt denselben sichtbaren Mangel. Die kleinere Schulterspitze ist eine begrenzte Verbesserung. Eine klar gerundete Deltoidkappe sowie getrennte natürlich längsgerichtete Bizeps-/Trizepsmasse sind weiterhin nicht überzeugend sichtbar. Keine Anatomie-, Masken- oder Bewegungsfreigabe.

## Tatsächliche Lieferung

- Native: fitness-graphics/production-v13/animations/char_male_01_d78-left-muscle-bellies.blend, SHA256 e8252b248c6309a368664862159b3eb8a3cd87615dca1c9b4a2a7d715892e751.
- Front: renders/d78-left-muscle-bellies/char_male_01_d78_front.png, SHA256 3e0e23ef90c71c43083657dc79c5dc05fd9f0728401bcbb304b78368432160f0.
- Schräge: renders/d78-left-muscle-bellies/char_male_01_d78_three_quarter.png, SHA256 63eab7dfbfb3f6abd870240065ec92ceab60ddd3f2dbe36beb3b042a16d18898.
- Build: source/build_d78_left_muscle_bellies.py. Wiederaufnahme, effektive Schutzprüfung und Render: source/check_render_d78_left_muscle_bellies.py. Technischer Bericht: validation/d78-left-muscle-bellies.json. Alle relativen Medien-/Quellpfade beziehen sich auf fitness-graphics/production-v13/.

## Bearbeitung und Prüfung

Vorhandene helpers-protected-D75-Quelle unverändert erhalten. D75-Key bleibt editierbar, Wert0. Drei neue additive Keys für kompaktere Schultersektion, vordere und hintere Oberarmwölbung sind Wert1. Keine neuen getrennten Muskelinseln. Nur anatomisch linke Seite bearbeitet; zwei identische D75-Diagnosekameras und Lichtkonfiguration, keine Animationsserie.

Native erneut geöffnet. Basis, Topologie, UV, Gewichte, Rigknochen und echte Actiondaten gegen D75 unverändert. Kontrollkoordinaten endlich. Effektiver Gesamtvergleich vor/nach Keywechsel (nicht bloß neueKey-Delta): Gelenkhelfer1000, gegenüberliegendeSeite9402, Hände/distaleRegion6862, Ellbogenband43 und Nichtarm-Körper12840 Kontrollvertices jeweils maximale Änderung0. Übergangsband120Vertices separat:116 über0,01mm verändert, Maximum13,961mm. Insgesamt524Vertices über0,1mm verändert. Körper und Fitting-Referenz teilen weiterhin dasselbe Mesh. Das bestätigt ausschließlich diese technischen Eigenschaften.

## Grenzen und Produktionsfehler

Der erste Lauf speicherte die Native, scheiterte danach am Zugriff auf einen durch Wiederöffnen entfernten Blender-Objekthandle. Native nicht überschrieben; Wiederaufnahme liest die Objekte neu und prüft vor den zwei Renders. Buildskript für neue Wiederholungen an dieser Stelle korrigiert. Kein erfolgreicher Render wurde vor Existenz behauptet.

Visuell FAIL; anatomisch NOT_CHECKED; Bewegung, Kleidung/Kontakte nach Formänderung NOT_CHECKED; kleine Appdarstellung NOT_CHECKED. Drei Shape-Key-Namen sind keine Muskel-ID- oder Maskenabnahme. Keine Serienübertragung, keine Freigabe beider Figuren. Nächster Schritt gemäß Root: vorhandene BodyParts3D-Quellen rein lesend auf anatomische Formführung prüfen; keine weitere Feld-/Amplitudenvariante ohne neuen geometrischen Befund.
