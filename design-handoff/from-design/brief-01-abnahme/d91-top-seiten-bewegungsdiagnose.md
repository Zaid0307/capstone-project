# D91 · Seitliche Rest-/Bewegungsdiagnose des Sporttops

28.11.2026. Nur gelesen und zwei Diagnosebilder erzeugt; keine Native gespeichert/verändert, kein neuer Übungsclip. Ergebnis: **Bewegungsabstandsprobe auffällig; keine Outfitfreigabe.** D89-Randverbesserung statisch bleibt erhalten, Körperform bleibt nicht abgenommen.

Pfade relativ zu fitness-graphics/production-v13/:

- Quelle animations/char_female_01_d89-top-boundary-candidate.blend, SHA256982caea59639186da9fbf803c53cfe6e55c0e42893373e0f325c86af3652e351; vor/nach unverändert.
- Prüfer source/check_d91_top_side_motion.py, Kamerawiederaufnahme source/resume_d91_framing.py.
- JSON validation/d91-top-side-motion-diagnostic.json, einschließlich aller zwölf negativen kritischen Vertexpositionen und nächster Körperpunkte.
- Bilder renders/d91-top-side-motion-diagnostic/char_female_01_d91_rest_side.png (600×900) und char_female_01_d91_critical_a01a_side.png (900×600,Frame1).

## Tatsächliche Probe

Echte ausgewertete Sporttopoberfläche einschließlich aktivemSolidify:3160Vertices,3164Faces. Rest und alle fünf beprobten A01A-Phasen haben endliche Koordinaten,0offeneBoundaryEdges und0Kanten mit mehrals2Faces. Das ist nur der erfasste Meshbefund, keine vollständigeManifold-/Kollisionsfreigabe.

| Pose | Kleinster signierter NearestNormal-Abstand zum ausgewerteten unmaskierten Körper | Vertices unter−0,5mm |
|---|---:|---:|
| Rest | +2,208mm | 0 |
| A01A Frame1 | −14,815mm | 12 |
| Frame13 | −9,778mm | 2 |
| Frame25 | +1,351mm | 0 |
| Frame37 | −9,778mm | 2 |
| Frame49 | −14,815mm | 12 |

Frame1 wurde nach kleinstem signiertemSample unter diesen fünf vorhandenenPhasen als kritischesBild gewählt, nicht als nachgewiesenes kontinuierlichesWorstCase. Die negativenPunkte liegen beidseits lateral amOberkörper/Armlochbereich; exakteWeltkoordinaten imJSON. Eine14,8mm-Aufpolsterung folgt daraus nicht: zuerst nächsterKörperbereich, konkreteModifierstufe, Flächennormalen und sichtbarerKontakt klären. SignedNearestNormal ist keine vollständigeInnerhalb-/Dreieckskollisionsklassifikation.

## Selbst angesehene Bilder

Beide endgültigen Bilder selbst angesehen. SeitlicheRestansicht zeigt sauberen ruhigenTopausschnitt, vollständigeFigur und keine offensichtliche großflächigeSchulterzacke. DasTop wirkt an derSeitensilhouette relativ steif bzw.abgesetzt, keineTextilsimulationsfreigabe. Bewegungsbild zeigt einevollständiggerahmte bekleideteFigur inuntererBeckenhebenphase; Arm/Achsel überdecken relevanteTeile desToprands. Aus diesemBild allein ist die auffälligeMikroregion nicht sicher freigegeben. BegrenzteProbe fordertD93-Lokaldiagnose.

Die ersteMotionkamera schnittKopf/Füße ab. NurKameraformatierung korrigiert und dasselbeBild tatsächlich ersetzt; endgültigerHash4e7881e2ec94beb9d37522e9ba99e93ebf3ba8101e6eae387f0bc8c86c60567d. RestbildHash7aeb5c292eade14547f26417c170a57ee36a8005c336b7e141f8d847a287cb5c. Kein beschnittenesBild als vollständig ausgegeben.

## Anzeige und Grenzen

TatsächlicheQuellwerte separat read-only ausBlender gelesen: Standard/None,exposure0,gamma1,sRGB. NeutraleHautBaseColor0,63/0,65/0,67. SehrhelleHaut erschwert feineVolumenbeurteilung; keineUrsache ohneVergleich behauptet. Root übernimmtD92 als explizitenDisplayvergleich. D93 soll eine einzigeGeometriefortsetzung aufD89 mit RootprofilAgX/AgX-MediumHighContrast/exposure−0,35/gamma1 sein, kein konkurrierenderKörperzweig.

DieseProbe umfasst nur fünfPhasen undTop-Vertices, keineZwischenframes,TriangleTriangle-Kollisionen,Kräfte,Leggings/Haar/Schuhe oderBoden/Geräte. KeineAnatomie- oderÜbungstechnikfreigabe. D93: negativePunkte undModifierstufen lokalzuordnen, echtenAchselkontakt prüfen, dann gezieltstattpauschal korrigieren; Quelle,Action,UV undD89Randqualität schützen.
