# D85 · Weibliche Form- und Bewegungszweige technisch verglichen

27.11.2026. Beide vorhandenen Native-Dateien tatsächlich in Blender5.2.3LTS mit load_ui=False/use_scripts=False geöffnet. Nur gelesen; kein save_as, keine Quellenänderung, kein Render, kein neuer Clip. Skript: fitness-graphics/production-v13/source/compare_d85_female_branches.py. Vollbericht: fitness-graphics/production-v13/validation/d85-female-branch-comparison.json. Quellenhashes vor/nach identisch.

## Quellen und Ergebnis

| Zweig | Native relativ zu production-v13 | SHA256 |
|---|---|---|
| Form V43 | animations/char_female_01_v43-figuren-upper-torso.blend | d2379e6feadf6266e253cb09fc72c4a09e6e8604c167acbdc9bd732d452b4e34 |
| Bewegung A01A | animations/char_female_01_glute_bridge-a01a-contact-candidate.blend | a53794b62dee56ad58898b6c05f3df28e3ec2a0a8c1e9bbba79831a61e2d6721 |

**Strukturelle Kompatibilität der erfassten Körper-/Rig-Daten: PASS.** Dies bedeutet keine visuelle, anatomische, Kleider- oder Bewegungsfreigabe. D84-Formkritik bleibt FAIL_FORM_TARGET.

- Beide Körper:19158Kontrollvertices,18486Polygone. Basispositionen exakt gleich, maximaler lokaler Unterschied0. Topologie, UV, Gruppennamen, Gewichte und Körpermatrix haben identische Hashes/Werte.
- Beide Rigs:163Knochen. Restdaten (Namen/Eltern/Head/Tail/Restmatrix/use_deform) und Rig-Weltmatrix exakt gleich.
- Alle30gemeinsamenShapeKeys einschließlich Basis besitzen identische Koordinaten; gemeinsame Keywerte ebenfalls gleich. Nur V43 besitzt zusätzlich Shoulder_upper_arm_form_v38 und Shoulder_chest_upper_back_v43, beide relativ zu Basis und Wert1. A01A fehlen diese zwei Keys. Das ist eine konkrete Formabweichung, obwohl Basis/Rig kompatibel sind.
- Der Körperstack ist in den erfassten Einstellungen gleich: Armature → Hide helpers → Footwear covered-body visibility → Subdivision1. Fitting-Referenz char_female_01_unmasked_body_fit_reference existiert in beiden, teilt jeweils das Körpermesh und ist hide_render=true.
- V43-Rig hat aktuell keine zugewieseneAction. Vorhandene ältere SquatAction char_female_01_squat-forward-arms-v17-technical ist in beiden Dateien mit identischem1630Kurvenhash vorhanden. A01A besitzt zusätzlich die zugewiesene char_female_01_glute_bridge_a01a_working,1630Kurven,Frames1–49. Kurvenhash cfb37f160d95230adfe864bcfedaa2f4ac41c9f95dacc4cedca6c06fb8a813f2. Kein erfundener Rig-Controller nachgewiesen.
- Leggings und Sporttop sind jeweils strukturell gleich: Basis, Topologie, UV, Gruppen, Gewichte, Weltmatrix, erfasste Modifier samt Fittingzielen und ShapeKeys. Sporttop enthält in beiden Fitted_underband_v36. V43-Kleidung referenziert getrennte neue Stoffmaterialnamen, A01A einen älteren gemeinsamen Namen. Shadersemantik nicht vollständig verglichen.
- Beide Dateien enthalten dieselben drei erfassten gepackten2048×2048FILE-Bilder: v32SmoothProjection,v33FaceSilhouette und ponytail01Diffuse. Zusätzliche RenderResult/ViewerNode sind keine exportierbaren Abhängigkeiten.

## Sichere Fortsetzung

Ein gemeinsamer kanonischer weiblicher Zweig ist ohne Neubau von Basis und RestRig plausibel. Noch keine Zusammenführung ausgeführt und keine aktuelle Quelle als final erklärt.

1. Formarbeit auf genau einer neuen Kopie mit dokumentierter kanonischer Geometrieversion fortführen. V43 ist technisch anschlussfähig, seine zwei älteren Formkeys sind aber visuell nicht abgenommen. Nach erfolgreichem männlichem Formprinzip die weibliche Oberfläche eigenständig ausarbeiten.
2. Für den späteren Bewegungspilot die echte A01A-Action anhand der übereinstimmenden Knochenpfade/Restdaten kontrolliert in die freigegebene weibliche Formkopie übernehmen bzw. auf neuer A01A-Kopie die bewusst gewählten Formkeys übernehmen. Beide Richtungen sind strukturell möglich; nicht beide als parallel kanonisch behandeln. Alten Actionhash als Herkunft erhalten, Slotzuordnung und Auswertung frisch prüfen.
3. Materialentscheidung explizit nach neuestem3D-Brief treffen; Materialnamen und alte Texturpflicht sind keine Formfreigabe. Gepackte Bildabhängigkeiten und Fittingreferenz in der neuen Quelle erhalten und prüfen.
4. Vor Clipproduktion echte ausgewertete Rest-/Bewegungsform, Sporttop/Leggings nach Körperänderung, Gelenkverformung und Boden-/Gerätekontakte neu prüfen. Historischer A01A-Kontaktbericht gilt für den alten Körperzustand.
5. Erst nach freigegebener Gesamtgeometrie dieselbe Quelle für Muskelkarte, neue Masken und Körperteilbilder einschließlich Gesäß verwenden. Keine Maskenpassung aus gemeinsamer Topologie allein ableiten.

## Prüfgrenzen

D85 hat Kontrollgeometrie/Metadaten und echte Actionkurven gelesen, keine ausgewerteten Posen, Kräfte, Kollisionen oder Übungstechnik geprüft. Modifierinventar erfasst die im JSON benannten Eigenschaften, nicht jede mögliche Blenderproperty. Gleiche gepackte Bildnamen/-größen beweisen keine bytegleiche Bildpixeldatei; Bildpixel und vollständige Shadergraphen wurden nicht gehasht. Keine anatomische oder Nutzerfreigabe.
