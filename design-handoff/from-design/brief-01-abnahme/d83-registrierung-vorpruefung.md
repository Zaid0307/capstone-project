# D83 · Unabhängige Vorprüfung der D82-Registrierung

27.11.2026. Noch keine D82-Bilder oder registrierte D82-Quelle geliefert. Ergebnis: Registrierungsplan mit konkreten Prüfbedingungen abgestimmt; **keine Form- oder Anatomiefreigabe**.

## Tatsächlich gelesen und kontrolliert

D81-Bericht d81-renderkoerper-quellen.md, Produktionsdaten bodyparts3d-muscle-source-map.json und anatomy-source-bony-references.json sowie vorhandener Lizenznachweis wurden gelesen. Die neun nachfolgend genannten OBJ-Dateien unter production-v13/assets/anatomy/bodyparts3d/obj/ sind tatsächlich vorhanden, ihre Größen und SHA256 wurden unabhängig ausgelesen. Begriffs-/Seitenzuordnung wurde gegen die tatsächliche SourceMap kontrolliert:

- Deltoid vorn/seitlich/hinten: FJ1468M / FJ1467M / FJ1513M.
- Bizeps kurzer/langer Kopf: FJ1512M / FJ1478M.
- Brachialis: FJ1486M. Dies ist die neunte Komponente, nicht ein zusätzlich erfundener Deltoid- oder Trizepsanteil.
- Trizeps medial/lateral/lang: FJ1480M / FJ1477M / FJ1479M.

Die SourceMap selbst bezeichnet die Auswahl als PROVISIONAL_REQUIRES_REVIEW und die kanonische Passung als NOT_PERFORMED. Das Knochenregister bezeichnet Landmarken ausdrücklich als ungeprüfte Kandidaten. Dateiexistenz und Metadatenzuordnung ersetzen keine medizinische Prüfung. Die offizielle Lizenz wurde hier nicht erneut extern recherchiert; der vorhandene Provenienzbericht bleibt als Quellenangabe erhalten.

D81 meldet aus tatsächlich ausgewerteten Blenderkoordinaten, dass D78-Keys am Renderkörper wirken. Diese Auswertung wurde vom Kritiker gelesen, nicht eigenständig neu ausgeführt. Damit ist laut Produktionsdiagnose vollständiges Überschreiben durch Modifier nicht die Ursache der unzureichenden Form. D78 bleibt nach eigener tatsächlicher Sichtprüfung FAIL_FORM_TARGET.

## Verbindliche Bedingungen vor Schlussfolgerungen aus Guides

1. Quelleinheiten nicht aus Größenordnung zu Millimetern erklären. Bei fehlender Verifikation Rohkoordinaten ausdrücklich normiert behandeln; Skalierungsfaktor und Herleitung speichern.
2. Eine gemeinsame Transformation aller neun Komponenten mit Matrix und Orientierung dokumentieren. Links/Rechts und vorn/hinten prüfen, keine unbemerkte Spiegelung. Einzelne Muskeln nicht zum Kaschieren von Passungsfehlern frei verschieben.
3. Schulter-/Ellbogenanker mit konkreter Auswahlregel und Koordinaten ausweisen. Knochenmeshes sind bessere Referenzgrundlagen als pauschale Muskel-Boundingboxen, aber ungeprüfte Landmarken sind keine verifizierten Gelenkzentren. Restabweichungen transparent messen.
4. Unterschiedliche Armhaltung und Rotation ausdrücklich prüfen. Eine einzige Ähnlichkeitstransformation löst nicht automatisch abweichende Schulterstellung oder Verdrehung des Arms. Bei ungesicherter Registrierung zuerst Guidediagnose, keine vermeintlich anatomisch geführte Hautkorrektur freigeben.
5. Guides bleiben eine getrennte Referenzkollektion. Keine Muskelinseln als finale Haut. Abnahme zählt erst am zusammenhängenden ausgewerteten Skin nach Armature/Fitting/Smoothing, in den beiden tatsächlichen gleichen Diagnoseansichten und neutralem Material.

Danach runde kompakte Deltoidkappe und klar lesbare längsgerichtete Oberarmvorder-/Hintermasse gegen die tatsächlich angesehenen frühen Zielbilder prüfen. Anatomie, Deformation, Kleidung/Kontakte, ganze Figur, andere Seite, weibliche Figur und spätere Mini-Körper bleiben gesondert offen. Keine Serienvervielfältigung vor erforderlichen Abnahmen. Root pflegt das Board; dieser Bericht verändert keine zentrale Boarddatei.
