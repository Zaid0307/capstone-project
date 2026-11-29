# D90 · Begrenzte proximale Hauthüllen-Korrektur

28.11.2026. Beide tatsächlichen neuen Front-/Schrägbilder selbst angesehen. Die harte diagonale Brust-/Schulterkerbe ist deutlich abgeschwächt; der Übergang wirkt zusammenhängender. Daraus folgt noch keine Zielbild-, Anatomie- oder Gesamtfigurenfreigabe. Unabhängige Sichtprüfung ist angefordert. Massige natürliche Deltoid-/Oberarmgliederung bleibt gegen die Referenz zu beurteilen.

## Reale Dateien

Unter fitness-graphics/production-v13/: Quelle animations/char_male_01_d88-continuous-envelope-skin.blend SHA2563e7de3cc62ac32bf79543bd42dc8b6af2e92b1bd9a005a88ac635db78fa31b34 unverändert erhalten. Neuer Kandidat animations/char_male_01_d90-proximal-skin-bridge.blend SHA256dbce56c4c3e3736a3433ad6ae76d87344500dec10efdeed8abc7d3ba0d27094f.

Bilder renders/d90-proximal-skin-bridge/char_male_01_d90_skin_front.png und _three_quarter.png mit genau denselben Kameras und Lichtern wie D88. Tatsächliche Bildhashes und technische Werte: validation/d90-proximal-skin-bridge.json. Editierbares Produktionsskript source/build_d90_proximal_skin_bridge.py. Keine App-Quelle verändert.

## Konkreter Eingriff

D88-Form bleibt aktiv, keine Gesamtvariante. Neues additives ShapeKey D90_L_proximal_fascial_skin_bridge korrigiert nur213Kontrollvertices der proximalen Schulter-/Brustzone.60Vertices erhalten eine gezielte vordere Brücke gegen übermäßiges Einwärtsfallen. Orts-/Längsausläufe laufen weich aus; ab105mm entlang der Armachse ist neue Korrektur exakt0. Distale Bizeps-/Trizepsreliefs sowie gegenüberliegende Seite bleiben vom neuen Key unverändert.18945Kontrollvertices besitzen neueDelta0.

Die Restkante10421/10422 lag zwischen t−50,77mm mit1,51mm und t−20,95mm mit25,34mm Rückwärtsverschiebung. Dieses belegte proximale Gefälle wurde mit einer lokal begrenzten Hauthüllen-Brücke und Daten-erhaltender Nachbarfairung bearbeitet. Keine beliebige neue Muskelbauch-/Radiusvergrößerung. Quelle und Ziel bleiben editierbar nachvollziehbar.

Auf allen identischen altenKanten mitSprung>4mm reduziert sich maximal23,885→15,351mm; innerhalb der proximalenKorrektur23,885→15,081mm. Das ist kein Nullgradient-Ziel und kein Formpass. Evaluierter tatsächlicher neuerKey nach Modifiern: maximal20,809mm/742Vertices über0,1mm, endlich. Nicht nur Kontrollkoordinaten geprüft.

## Integrität und Grenzen

Vor Änderung und nach Wiederöffnen verglichen: Basis/Topologie/UV/Gewichte/RestRig/Matrix sowie echteActionkurven einschließlich Keyframekoordinaten, Handles und Interpolation identisch. Alle vorhandenenKeys behalten exakt Koordinaten und Werte; genau die additive lokale Korrektur kommt hinzu. OriginalD88-Hash nach Lauf unverändert. Keine neue Action und keine neue Bewegungsserie.

Visuell: belegte lokale Verbesserung, unabhängige Zielprüfung noch ausstehend. Anatomie: NOT_CHECKED. Bewegung, Kleidung/Geräte/Bodenkontakte: NOT_CHECKED. Endgültige Muskelmarkierungen und Mini-Körper: NOT_CHECKED. Der zugrunde liegende BodyParts3D-Arbeitsfit bleibt unreviewt; medizinische Registrierung wird nicht behauptet.
