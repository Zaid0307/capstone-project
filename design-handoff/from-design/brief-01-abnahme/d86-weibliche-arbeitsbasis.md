# D86 · Weibliche gemeinsame technische Arbeitsbasis

27.11.2026. Status **TECHNICAL_WORKING_BASE_NOT_FORM_APPROVED**. Keine finale Figur, keine neue Anatomiemodellierung und keine Übungsserie. Beide Originalquellen unverändert; gemeinsamer Zweig tatsächlich hergestellt und erneut geöffnet.

Pfade relativ zu fitness-graphics/production-v13/:

- Native: animations/char_female_01_d86-unified-working-base.blend, SHA256 9c0b272a862ed52c6fbc3dadc59097edd09be8f0085a6f5b1e1cc6daabc93fb1.
- Script: source/build_d86_female_unified_base.py.
- Bericht: validation/d86-female-unified-working-base.json.
- Diagnosebilder: renders/d86-female-unified-working-base/char_female_01_d86_front.png und char_female_01_d86_back.png,600×900. Tatsächlich gerendert und selbst angesehen.

## Zusammenführung und technische Prüfung

A01A-Bewegungsquelle als Basis. Nur nach exaktem D85-Nachweis gleicher Basis/Topologie/UV/Gewichte/Matrizen die beiden V43-Keys Shoulder_upper_arm_form_v38 und Shoulder_chest_upper_back_v43 einschließlich Wert1 und Basisrelation übernommen. Fitting-Referenz teilt dasselbe Körpermesh und erhält die Keys damit gemeinsam.

Nach Speicherung Native erneut geöffnet: effektive unposedKontrollkoordinaten gegenüberV43 exakt0Differenz;19158Vertices/18486Polygone. Basis/Topologie/UV/Gruppen/Gewichte/Körpermatrix und RestRig erhalten. Echte A01A-Action char_female_01_glute_bridge_a01a_working mit1630Kurven,Frame1–49 und Kurvenhash cfb37f160d95230adfe864bcfedaa2f4ac41c9f95dacc4cedca6c06fb8a813f2 unverändert zugewiesen. Kleidungsbasis,Topologie,UV,Gewichte,Keys,erfassteModifier/Fittingziele und Matrizen unverändert. Das belegt technische Integration, keine ausgewertete Kontakt- oder Bewegungsfreigabe.

Beide Quellenhashes vor/nach unverändert: V43 d2379e6feadf6266e253cb09fc72c4a09e6e8604c167acbdc9bd732d452b4e34; A01A a53794b62dee56ad58898b6c05f3df28e3ec2a0a8c1e9bbba79831a61e2d6721.

## Separater Materialschritt und Bilder

Danach bewusst neutrale Haut, dunklesSporttop/Leggings, dunkleHaare/Schuhe in der neuen Arbeitskopie. Keine Muskelaktivierung eingebrannt. Die früher zugewiesenen Shader wurden in dieser Kopie ersetzt; alte Shaderaufbauten bleiben in den unveränderten Originalquellen. Ein nachträglicher echter Library-Inventarcheck bestätigt im gespeicherten Kandidaten vier neue Materialien sowie char_female_01_headmask_source_v33; nicht sämtliche früheren Stoff-/Hautshader. Alle drei ursprünglichen FILE-Bilder (zweiHautbilder undPonytailDiffuse) sind weiter als gespeicherte Bilddaten vorhanden. Die erste Berichtformulierung zur vollständigen alten Materialerhaltung wurde damit korrigiert; kein Herkunftsverlust der Originalquellen.

Front/Rücken zeigen eine vollständige bekleidete Figur mit Händen und Füßen. SavedNative behält A01A-Action; für die beiden Bilder wurde nur transient inMemory die Restpose gesetzt und diagnostische Kamera/Licht aufgebaut, ohne danach Native zu überschreiben. Keine Behauptung identischer Kameras mit altenV43Bildern. Die Bilder sind Diagnose, kein Animationsergebnis.

## Eigene Sichtgrenzen und nächste Arbeit

D84-Urteil bleibt **FAIL_FORM_TARGET**: Schulter/Arme und Rumpf weiter glatt; keine neue Zielmuskulatur hinzugekommen. Sporttop-Hals-/Schulterkanten wirken deutlich gewellt bzw. aufgeworfen. Kein Outfit-PASS und keine Kollisionsfreiheit. Helle Haut/Beleuchtung begrenzt die feine Oberflächenbeurteilung. Gesäß/Beinrückseite bleiben als vorhandene Form sichtbar, sind nicht anatomisch freigegeben.

Kontakte und Verformung nach Formkeyübernahme **NOT_CHECKED**. Actiondaten zu erhalten bedeutet nicht, historische A01A-Kontaktzahlen zu erhalten. Quellenklarheit ist der Zweck dieser Arbeitsbasis.

Nächster Schritt: nach belastbarem männlichem D82-Formprinzip weibliche lokale Landmarken/Guides auf dieser gemeinsamen Basis registrieren und Schulter/Oberarm eigenständig modellieren. Parallel muss der aufgeworfeneSporttoprand an tatsächlicher ausgewerteter Oberfläche diagnostiziert werden, bevor ein neuer Bewegungsclip entsteht. Danach Restansichten, unabhängige Sichtkritik und neue Bewegungs-/Kleidungs-/Kontaktprüfungen. Kein automatischer Global-Transfer und keine Serienproduktion dieses Zwischenstands.
