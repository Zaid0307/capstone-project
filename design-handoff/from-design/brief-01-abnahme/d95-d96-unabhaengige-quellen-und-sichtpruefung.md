# D95/D96 · Unabhängige frische Quellen- und Sichtprüfung

28.11.2026. Beide tatsächlichen Produktionsskripte/Manifeste gelesen, alle sechs tatsächlichen Front-/Seiten-/Schrägbilder selbst angesehen. **Beide FAIL_FORM_TARGET; beide sichtbare Outfitfehler.** Frische Herkunft oder erfolgreiche Rigerzeugung erfüllt nicht das Zielbild.

## Tatsächliche Vorprüfung

source/build_d95_fresh_mpfb_male.py beginnt mit leerem Factory-Reset und HumanService.create_human. source/build_d96_fresh_female_mpfb.py löscht Szenenobjekte und ruft ebenfalls HumanService.create_human auf. Kein früheres Kandidaten-Blend wird in diesen Skripten geladen; erst die selbst gespeicherte neue Quelle wird wieder geöffnet. D95 übernimmt isoliert die AST-Funktion fit_asset aus älterem Code. Diese gelesene Funktion importiert ein Schuh-OBJ und passt es an neue Koordinaten an; der alte Blend-Lauf des ursprünglichen Gesamtprogramms wird nicht ausgeführt.

Männliche Makros: gender1, age0,35, muscle1, weight0,64, proportions0,9. Weibliche Makros: gender0, age0,35, muscle1, weight0,60, proportions0,9, cupsize0,35, firmness0,9. Je14 dokumentierte regionale Targetdateihashes wurden unabhängig geprüft und stimmen. Je drei tatsächliche Bildhashes und beide Nativehashes stimmen unabhängig zum Manifest. In beiden protokollierten Body-Keyinventaren wurden keine Altstudienpräfixe D69/D75/D78/D82/D86/D88/D89/D90/D94 gefunden. Dies ist Datei-/Code-/Manifestprüfung, keine eigenständige Wiederholung des Blenderaufbaus oder vollständige Untersuchung aller gespeicherten Datablocks.

Lokale MPFB-LICENSE.md und LICENSE.ASSETS.md sowie tatsächliche shoes06-/ponytail01-MHCLO-Header und shoes06-MHW gelesen. QuellcodeGPL und KernassetsCC0 sind getrennt; die zusätzlichen Schuh-/Haarassets nennen ausdrücklichCC0. Keine pauschale Aussage, beliebige fremde Assets seienCC0. Für spätere Lieferpakete vollständige tatsächlich genutzte Assetdateikette mit Hashes bewahren; Kopf-/Schuhheader allein inventarisieren nicht sämtliche Texturen/OBJ-Abhängigkeiten. Keine neue externe Lizenzrecherche in diesem Prüfschritt.

## Eigene Sichtprüfung männlich D95

Kräftigere breite Grundform vorhanden, aber Schulter-/Brust-/Oberarmvolumina bleiben überwiegend glatt und weich. In Seite/Schräge fehlen klar eigenständige natürliche Muskelbäuche gegenüber den tatsächlich selbst angesehenen frühen kräftigen Referenzen und neuen anatomischen Kartenbildern. **FAIL_FORM_TARGET**.

Sichtbare neue Outfitfehler: dunkle Finger-/Handendstücke in allen drei Ansichten, obwohl nur Shorts und Schuhe angekündigt sind; welliger Shorts-Saum. Der Modellierer meldet nach konkreter Diagnose, die höhenbasierte Shorts-Auswahl habe Fingerflächen in Hüfthöhe mit erfasst. Das ist ein Produktionsbefund, nicht allein aus dem Bild bewiesene Ursache. D95B-Korrektur separat nach tatsächlicher Lieferung prüfen. Keine Handschuhe als akzeptierten Ausweg erfinden.

## Eigene Sichtprüfung weiblich D96

Kräftigere Arm-/Beinmasse, aber Schulterkappen und Oberarmvorder-/Hintermasse bleiben glatt statt klar plastisch gegliedert. Top verdeckt Brust/oberen Rücken; deren tatsächliche Muskelgliederung daraus nicht freigeben. **FAIL_FORM_TARGET** bleibt.

Outfit: deutlich wellige Unterkante des Sporttops und großer mittiger Hochzug des Leggingsbunds mit seitlichen Einzügen. Beides wirkt wie ein geometrischer Ausschneidefehler, nicht bewusst genähter Sportbekleidungsrand. Kein Outfit-PASS. Modellierer korrigiert D96B gezielt am Saum; Körperidentität und unveränderte Form müssen getrennt dokumentiert bleiben.

## Weitere Abnahmegrenzen

Zielmaßstab bleibt unverändert, Makrowert1 ist kein Qualitätsurteil. Licht/Material, Outfit und echte Körperform getrennt prüfen. Keine anatomische Vollständigkeit, Muskel-ID-, Hautverformungs-, Kontakt- oder Bewegungsfreigabe; es sind Standbilder und keine Übungsmedien. Finale Nutzerabnahme offen. Technische Frische erlaubt notwendige gezielte Formkorrektur auf neuer MPFB-Basis, keine Rückkehr zu Altzweigen. Root pflegt Board; kein CUA.

## Tatsächliche Dateizuordnung

Alle folgenden Bild-/Nativehashes wurden unabhängig passend gelesen. Pfade relativ zu fitness-graphics/production-v13/.

| Datei | SHA256 |
|---|---|
| renders\d95-fresh-mpfb-male\char_male_01_d95_front.png | e3e3f7b18c4ba7d4ebc2063b02af920cdf43fb13a3d7e0b436e37c8702841e01 |
| renders\d95-fresh-mpfb-male\char_male_01_d95_side.png | 5e1b50ac4540764205f801e724887013570bca2c399140677e24e18ab72e2667 |
| renders\d95-fresh-mpfb-male\char_male_01_d95_three_quarter.png | e9df57b2b6f598ba649ef64a491dd82d36bf2ae1480c44069607e028f9d54148 |
| characters\char_male_01_d95-fresh-mpfb.blend | 25d7d5067f281a8e2bffeaa86555ba22640498ab289fcfa1ca0c1b1741382c68 |
| renders\d96-fresh-female-mpfb\char_female_01_d96_front.png | dcd1b8d580f57c1ca46a5fbfc3fe709fe7300c99bafa7e97c8ec5de1835ff020 |
| renders\d96-fresh-female-mpfb\char_female_01_d96_side.png | 8129cabb8bc6c967eb8f7ef62ce7ed55f148480486a9f2c62536b46b62fbfdd1 |
| renders\d96-fresh-female-mpfb\char_female_01_d96_three_quarter.png | e69b4f6cd9990e4a4d0c1aefe5703494eaa571a6cf2aa4340edde5520ba5c739 |
| characters\char_female_01\char_female_01_d96-fresh-mpfb-candidate.blend | e52e6f20febf408064f835e36fcb08b35abf82d97c2a4a80b8c82ca4baaed3fb |
