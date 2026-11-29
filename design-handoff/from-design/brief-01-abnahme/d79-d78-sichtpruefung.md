# D79 · Unabhängige Abnahme D78

27.11.2026. Ergebnis: **FAIL_FORM_TARGET**. Beide tatsächlichen neuen D78-Bilder wurden selbst angesehen, anschließend Dateihashes unabhängig gelesen. Der verbindliche Zielmaßstab aus D76 bleibt unverändert. Eine reduzierte Fehlform ist keine Figurenfreigabe.

## Tatsächliche Belege

Basis fitness-graphics/production-v13/:

- renders/d78-left-muscle-bellies/char_male_01_d78_front.png · SHA256 3e0e23ef90c71c43083657dc79c5dc05fd9f0728401bcbb304b78368432160f0
- renders/d78-left-muscle-bellies/char_male_01_d78_three_quarter.png · SHA256 63eab7dfbfb3f6abd870240065ec92ceab60ddd3f2dbe36beb3b042a16d18898
- animations/char_male_01_d78-left-muscle-bellies.blend · SHA256 e8252b248c6309a368664862159b3eb8a3cd87615dca1c9b4a2a7d715892e751

Die beiden frühen Referenzen fitness-graphics/references/approved-style.png und from-design/figuren-abnahme/figuren-mockup-v1.png sowie beide D75-Ansichten wurden vor D78 erneut tatsächlich selbst angesehen. D78 ändert anatomisch links, in Front rechts im Bild; die andere Seite ist Kontrollseite. Die frühere Stenciltextur ist kein Ersatz für die jetzt verlangte neutrale plastische 3D-Form.

## Sichtprüfung

| Muss-Kriterium | Urteil und tatsächlicher Befund |
|---|---|
| Kräftige nachvollziehbare Grundform | FAIL_FORM_TARGET. Der Körper bleibt eine glatte breite Grundfigur. Eine kleine örtliche Oberarmwölbung erreicht nicht die kräftig gegliederte Referenzform. D78 ist nur lokal; Ganzkörperproportionen wurden damit nicht abschließend neu bearbeitet. |
| Plastische Deltoid-/Bizeps-/Trizepsgliederung | FAIL. Der hochgezogene Schulterbuckel von D75 ist reduziert. Die Schulter bleibt jedoch oben sehr flach/weich; in Schräge gehen Schulter und Oberarm in eine große glatte Wölbung über. Vorderer und hinterer Oberarmmuskelbauch sind nicht klar eigenständig lesbar. Drei benannte Formkeys belegen nicht drei sichtbar ausgearbeitete Formen. |
| Natürliche Übergänge | TEILBEFUND, keine Abnahme. Kein so hochstehender Buckel wie D75 und keine neue auffällige abrupte Ellbogeneinschnürung in diesen Ansichten. Schulter-/Brust-/Oberarmverbindung bleibt wenig gegliedert. Die glatte Verbindung allein erfüllt das Ziel einer natürlich muskulösen Form nicht. Restpose ist kein Deformationsnachweis. |
| Identische Quelle für Figur und Mini-Körper | NOT_CHECKED für abgeleitete Bilder: noch keine D78-basierten Mini-Körper geliefert. Gemeinsamer Quellenvertrag ist vorhanden, keine Umsetzung voraussetzen. |
| Lesbarkeit 40/56 px Hell/Dunkel einschließlich Gesäß | NOT_CHECKED: keine entsprechenden abgeleiteten Bilder vorhanden. Zwei Oberkörperdiagnosen erlauben weder Gesäß- noch Rückansichtsfreigabe. |

## Getrennte Prüfgrenzen

Technisch: tatsächliche Bild-/Quelldateien vorhanden und unabhängig gehasht. Produktionsbericht validation/d78-left-muscle-bellies.json gelesen: wiedergeöffnete Quelle und geschützte Kontrollregionen werden dort als erhalten gemeldet, Übergangsband separat verändert. Diese Blender-internen Werte wurden vom Kritiker nicht eigenständig neu berechnet. Sie sind kein sichtbarer Formnachweis und kein Beleg für ausgewertete Kollisionen.

Visuell: FAIL_FORM_TARGET. Anatomische Vollständigkeit, einzelne Muskel-IDs und tiefe Ebenen: NOT_CHECKED. Bewegung, Haut-/Kleidungs-/Geräte-/Bodenkontakte nach Änderung: NOT_CHECKED. Tatsächlicher FixerLabs-Videoreferenzabgleich beim Kritiker: NOT_CHECKED, Browser nicht verfügbar beziehungsweise spätere Steuerung vom Nutzer gestoppt. Die sichtbaren harten Abweichungen zu den selbst angesehenen frühen PNGs reichen bereits zur Ablehnung. Endgültige Nutzerabnahme: offen.

## Nächster notwendiger Schritt

Keine Übertragung auf beide Seiten, keine Mini-Körper- oder Animationsserie aus diesem abgelehnten Körper. Lokale Form weiter bearbeiten: kompakte runde Deltoidkappe mit lesbarer Verbindung zum Brust-/Schultergürtel und wirklich getrennte längsgerichtete Vorder-/Hintermasse des Oberarms bei erhaltenem Ellbogenübergang. Nicht erneut lediglich Gesamtvolumen oder Radien erhöhen.

Vor weiterem Export sicherstellen, dass die modellierten Formunterschiede am tatsächlich ausgewerteten Renderkörper nach allen Verformungs-/Fittingstufen erhalten bleiben. Der jetzige Produktionsbericht prüft Kontrollgeometrie; das ist bei weiter fehlender sichtbarer Gliederung eine konkrete Diagnosegrenze. Anschließend genau dieselben zwei Ansichten unter gleicher Kamera/Beleuchtung erneut liefern und unabhängig prüfen. Keine feste Anzahl von Formkeys als Abnahmekriterium verwenden; sichtbares Ziel entscheidet.

Nach lokaler Formabnahme bleiben Gesamtfigur, Brust/Rücken/Beine/Gesäß, andere Seite, weibliche Figur sowie spätere Bewegung und Maskenpassung eigene notwendige Aufgaben. Gemeinsame Ableitungsregeln stehen in d77-einheitliche-figurenquelle.md. Keine dieser Abhängigkeiten als erledigt zählen.
