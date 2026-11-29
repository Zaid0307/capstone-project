# D81 · Tatsächlich ausgewertete Form und lokale Anatomiequellen

27.11.2026. Rein lesende Blenderdiagnose, Session8019 abgeschlossen, keine Blenddatei verändert. D78 SHA256 e8252b248c6309a368664862159b3eb8a3cd87615dca1c9b4a2a7d715892e751 vor/nach identisch. Atlas SHA256 7fc936e1d2b89915724cd093359c4dc778c3a7ea9146e1400a2d34cb4e8286a7 vor/nach identisch.

## Ausgewerteter Renderkörper

char_male_01_canonical_body ist render-/viewport-sichtbar, Mesh base, Shape-Key-Daten Key. char_male_01_unmasked_body_fit_reference teilt das Mesh und ist hide_render=true. Stack des sichtbaren Körpers: Armature→Hide helpers(MASK)→Footwear covered-body visibility(MASK)→Editable body smoothing(SUBSURF). Viewport- und Renderlevel beide1. Referenz: Armature→Hide helpers→SUBSURF. Keine Shape-Key-Treiber.

Restpose wie Diagnosebilder nur im Speicher hergestellt: Action temporär getrennt und Posematrizen zurückgesetzt. Keine gespeicherte Bewegung verändert. Jeder D78-Key einzeln aus-/eingeschaltet, tatsächliche ausgewertete Weltkoordinaten verglichen (44336Vertices):

| Key | maximaler Effekt | Vertices über0,1mm |
|---|---:|---:|
| D78_L_compact_deltoid |34,044mm|1592|
| D78_L_anterior_biceps_belly |23,057mm|384|
| D78_L_posterolateral_triceps_belly |25,762mm|630|

Die lokalen Änderungen erreichen also die ausgewertete Oberfläche. Vollständiges Überschreiben durch Fitting oder Modifier ist hier nicht die Ursache der fehlenden Gliederung. Die Zahlen beweisen weder natürliche sichtbare Muskelvolumina noch Anatomie-/Bewegungsqualität. D79 bleibt FAIL_FORM_TARGET.

## Vorhandene BodyParts3D-Quelle

fitness-graphics/production-v13/atlas/bodyparts3d-reference-unfitted.blend erneut tatsächlich geöffnet:142Meshes,0Armatures. Neun linke Komponenten ohne Modifier/Gewichte, endliche Koordinaten, ursprüngliche Identitätsmatrizen:

- Vordere/seitliche/hintere Deltoidteile: bp3d_FJ1468M, bp3d_FJ1467M, bp3d_FJ1513M.
- Bizeps kurzer/langer Kopf: bp3d_FJ1512M, bp3d_FJ1478M.
- Brachialis: bp3d_FJ1486M.
- Trizeps medial/lateral/lang: bp3d_FJ1480M, bp3d_FJ1477M, bp3d_FJ1479M.

Originale OBJ-Dateien: assets/anatomy/bodyparts3d/obj/<Element-ID>.obj. Provisorisches Begriffs-/Seitenmapping: data/bodyparts3d-muscle-source-map.json. Archiv-/Objekthashes: validation/bodyparts3d-selected-source-checks.json. Alle relativen Pfade in diesem Abschnitt beziehen sich auf production-v13.

Tatsächliches bestehendes all_axis_negative_y.png unter renders/anatomy-source-unfitted angesehen. Anatomische Muskelbäuche differenziert, Arme weit näher am Rumpf als die D78-Restpose. Nicht direkt passender Skin. Atlas enthält ausdrücklich RAW_SOURCE_UNITS_UNCONFIRMED, RAW_OBJ_COORDINATES_PRESERVED und canonical_alignment=NOT_PERFORMED. Aus Größenordnung allein werden weder Millimeter noch Achsenorientierung als verifiziert ausgegeben.

Offizielle Archivlizenz am27.11 erneut gelesen: https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html, Stand2025-02-27, CC BY4.0. Pflichtangabe: BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International. Anpassungen dokumentieren; keine fachanatomische Vollständigkeit aus Lizenz/Meshzahl ableiten.

## D82-Vertrag vor Modellierung

Nur eine gemeinsame Ähnlichkeitstransformation für alle9Komponenten. Quellachsen und Einheiten durch belegte Quelle prüfen; solange unbestätigt, normierte Rohkoordinaten statt behaupteter mm benutzen. Schulter-/Ellbogen-Landmarken mit exakter Auswahlregel und Koordinaten ausweisen; Muskeloberflächenproxies sind keine verifizierten Gelenkzentren. Zielanker aus tatsächlichen Rig-Restknochen, Frontorientierung dokumentieren. Keine freie Einzelmuskelverschiebung zur optischen Kaschierung.

Guides als eigene nicht-final-gerenderte Referenzkollektion, Hautmesh bleibt zusammenhängender tatsächlicher Renderkörper. Haut nur an belastbar registrierten Volumen-/Landmarkenführungen korrigieren. Gleiche Front/Schrägkamera, neutrale Beleuchtung, unüberlagerte Skinansicht; Guidepassung bei Bedarf separat. Registrierung, Form, Anatomie und Bewegung getrennt bewerten. Bei ungesicherter Registrierung zunächst Guidediagnose, keine behauptete anatomische Hautkorrektur.
