# D102–D106 · Registrierung und Hautintegration

Stand: 29.11.2026. Arbeitsstudien, keine kanonische Freigabe.

D102 koppelt Rumpf und Arm über denselben geometrischen Schulterkopf-Proxy und denselben gleichmäßigen Maßstab. Der alte reine Armfit verschob den Quellen-Schultergürtel gegenüber dem Rumpf. Die neue mathematische Konsistenz wurde unabhängig geprüft. Die verwendeten Rig-/Knochen-Proxies sind anatomisch nicht zertifiziert. Die Haut blieb unverändert. Vier tatsächliche Diagnoseansichten liegen unter `renders/d102-registration-diagnostic/`.

D103/D104: Tatsächliche BodyParts3D-Deltoidoberflächen auf der frischen MPFB-Basis. Zwei Darstellungsformen wurden tatsächlich gerendert: Hautunion und separate anatomische Oberflächen. D103 bleibt überwiegend unter der glatten Haut verborgen; D104 erzeugt beim punktweisen Fit auffällige Spitzen. Beide erfüllen das Formziel nicht. Keine Weiterverwendung als kanonischer Körper.

D105: LaplacianDeform mit wenigen Ankern wurde vor Speicherung und Render technisch abgebrochen. Maximale Kantenstreckung beim ersten Muskel 135,84-fach; selbst halbe Ankerbewegung 68,18-fach. Der JSON-Fehlerbeleg existiert; kein D105-Blend und kein D105-Render wurden geliefert. Die Ausgangsquelle blieb erhalten.

D106: Kontinuierliches reguliertes Gauß-Verformungsfeld (45 mm Breite) an denselben anatomischen Komponenten. Bearbeitbare Quellen-Basis, separate Fitting-Shape-Keys und tatsächliche Gewichtsübertragung mit Armature-Modifier sind gespeichert und nach Wiederöffnen geprüft. Die Basisfigur, bisherigen Keys, UV, Gewichte und das Rig bleiben unverändert. Ein echtes Dreiviertelbild ist vorhanden.

## Getrennte Prüfurteile

- Technisch: begrenzte Vorprüfungen bestanden (endliche Koordinaten, erhaltenes Volumenvorzeichen, Kantenstreckungsgrenzen, maximale Verschiebung, Wiederöffnen der Keys, Restpose nach Gewichtsübertragung). Das beweist keine kollisionsfreie oder anatomisch korrekte Geometrie.
- Visuell durch die Grafikleitung: FAIL_FORM_TARGET. Aufgesetzte Schulterkanten und fehlende natürliche Integration in eine zusammenhängende Haut. Der übrige Körper bleibt zu glatt. Kein fertiger Figurenstand.
- Unabhängiger Kritiker: angefordert; erst nach tatsächlicher Rückmeldung ergänzen.
- Anatomisch: NOT_CHECKED. Drei Deltoidquellen ersetzen weder vollständige Anatomie noch eine fachliche Passungsprüfung.
- Bewegung/Kontakte: NOT_CHECKED. Gewichtsübertragung in Restpose ist keine geprüfte Übungsanimation.
- Nutzer: keine Abnahme.

## Reale D106-Dateien

Vom Stamm `fitness-graphics/production-v13/`:
- `source/build_d106_continuous_anatomical_fit.py`
- `characters/char_male_01_d106-anatomical-representation-study.blend`
- `validation/d106-anatomical-representation-study.json`
- `renders/d106-anatomical-representation-study/char_male_01_d106_three_quarter.png`

D106 bleibt eine einseitige Darstellungsstudie, keine aktive Produktionsbasis. Aktive frische Arbeitsquellen bleiben D100B männlich und D96B weiblich. Es gibt weiterhin 0/194 final abgenommene Übungspaare. Keine Übungsserie oder neuen Körperteilkarten aus diesen nicht abgenommenen Studien ableiten.

## Nächster Schritt D107

Die aufgesetzten Oberflächen müssen in EINE zusammenhängende MPFB-Haut überführt werden. Vor weiteren Körperregionen die Übergänge Schulter/Brust/Rücken/Oberarm in Nahansichten kontrollieren. Keine weitere unabhängige Radialverschiebung von Quellenpunkten und keine Annahme, dass ein bestandener numerischer Guard eine gute Form belegt. Root und Kritiker prüfen dieselben tatsächlichen Bilder; danach erst Standansichten und weibliche Übertragung. App-Übergabe weiterhin ausschließlich über Board und Nachrichtendatei.

Herkunft: MPFB-Kernbasis separat CC0; BodyParts3D, © The Database Center for Life Science, CC Attribution 4.0 International. Tatsächliche Quelldateien und SHA256 stehen im D106-JSON. Keine pauschale CC0-Erklärung für die Kombination.


## Fortsetzung D107–D109

D107 überführt die tatsächliche anatomische Hüllführung in einen lokalen Formkey der originalen zusammenhängenden MPFB-Haut. Drei Quellmuskelobjekte sind als Formhilfe erhalten, beim Rendern verborgen. 158 Kontrollvertices ändern sich um mehr als 0,1 mm, maximal 24,084 mm. Alte Basis, Keys, UV, Gewichte und Rig sind nach Wiederöffnen erhalten. Drei echte Bilder: `renders/d107-connected-shoulder-skin/`. Leitung und Kritiker haben alle drei selbst gesehen: Overlaystücke beseitigt, aber flaches Kappendach und starke Einziehung zum Oberarm. FAIL_FORM_TARGET.

D108 misst dieselbe gespeicherte Haut mit D107-Key an/aus, ohne neue Figur zu speichern. Der äußere Sektor zeigt eine lokale Profilkonkavität von 1,348 mm ohne und 5,306 mm mit der D107-Korrektur. Das ist ein geometrisches Nachbarsehnenmaß, keine anatomische Messung. Es belegt, dass die Korrektur den Engpass verstärkt hat; eine alleinige Ursache durch Maskengrenzen ist dadurch nicht bewiesen.

D109 bildet eine nach außen gerichtete Tangentenbrücke zwischen vorhandenen Hautprofilen und lässt sie seitlich weich auslaufen. 44 Kontrollvertices über 0,1 mm, maximal 10,127 mm, größte Kantenlängenrelation 1,152. Achselsektor und obere Kappe liegen außerhalb der Korrektur. Neue Quelle: `characters/char_male_01_d109-tangent-skin-bridge.blend`; drei echte Bilder unter `renders/d109-tangent-skin-bridge/`. Quellenhash/Nativehash und alle drei Bildhashes kontrolliert. Eigene Sichtprüfung: Einziehung weicher, Gesamtform weiterhin FAIL_FORM_TARGET. Fehlende vordere/hintere Muskelgliederung und flaches Kappendach sind nicht erledigt.

Die tatsächliche Nachmessung `validation/d109-bridge-profile-check.json` zeigt im äußeren Sektor 5,306 → 1,758 mm lokale Konkavität; die benachbarten Sektoren verbessern sich ebenfalls. Das ist ein begrenztes technisches/visuelles Teilergebnis, keine vollständige Schulter- oder Anatomiefreigabe. Keine neue Übungsanimation erzeugt. D109 ist weiterhin eine einseitige lokale Formstudie, keine kanonische Basis.

D110: Kappendach und vordere/hintere Formflächen gemeinsam in derselben verbundenen Haut ausarbeiten, statt den Umfang global zu erhöhen. Bestehenden Übergang erhalten; Front, Seite, Rücken und Schräge plus Nahansicht prüfen, danach erst weibliche Übertragung. Bei Abschluss oder Befund ein nächstes konkretes Ticket übernehmen bzw. erstellen.


Abschließender unabhängiger D109-Befund: Alle drei Bilder selbst angesehen und drei Bildhashes sowie Nativehash passend. Schulter-/Oberarmengpass sichtbar reduziert, längerer weicherer Verlauf. Klar begrenzter visueller Teilerfolg; Gesamtform bleibt FAIL_FORM_TARGET. Nächste Arbeit am Kappenkörper und an der vorderen/seitlichen Deltoidform, nicht weitere Brückenglättung. Anatomie/Bewegung/Kontakte/Nutzerabnahme offen.
