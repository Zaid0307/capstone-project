# D69A – Formversuch und Quelldiagnose

26.11.2026. Genau ein separater Formkandidat, drei neue Standbilder. Keine neue Animation.

## Tatsächliches Ergebnis

Native: fitness-graphics/production-v13/animations/char_male_01_d69a-muscle-bellies.blend.
Bilder: fitness-graphics/production-v13/renders/d69a-muscle-bellies/char_male_01_d69a_front.png, char_male_01_d69a_back.png und char_male_01_d69a_three_quarter.png.
Berichte: validation/d69a-muscle-bellies.json und validation/d69a-native-check.json unter production-v13.

Drei eigene additive ShapeKeys bilden lokale Schulter-, Oberarm- und Brustvolumina am vorhandenen verbundenen Mesh. Körper und Fittingreference teilen das Mesh; die Keys wurden einmal angelegt. 6.862 nach Gewichten geschützte Vertices erhalten keine neuen Deltas. Keine globale Skalierung und keine neuen Muskelinseln.

Die drei Bilder wurden tatsächlich angesehen. Mehr Masse ist sichtbar, das Formziel ist dennoch verfehlt: Schulteroberseite flach/eckig, Oberarme ballonartig statt natürlich gegliederter Bizeps-/Trizepsmasse, Brustübergänge zu weich/aufgesetzt. Rücken im Versuch unverändert. Strenge unabhängige Kritik: from-design/brief-01-abnahme/d69a-abnahme.md. Status FAIL_FORM. Keine Nutzerfreigabe und keine neue Clipserie.

## Technisch getrennt

Native erneut geöffnet. Basis, Topologie, Gewichte, Matrix, Rest-Rig und vollständige vorhandene Actionkurven sind gegenüber D69 unverändert. 1.704 Vertices ändern sich um mehr als 0,1 mm; zusätzliche maximale Weltverschiebung 48,07 mm. Im Native-Gegenvergleich geschützte Hand-/Fußgruppen: zusätzliche Verschiebung 0,0 mm. Das belegt Bearbeitungsintegrität, keine anatomische Form und keine Bewegungs-/Kontaktfreigabe.

## Diagnose späterer Quelle V43

Read-only Vergleich: validation/d69a-v43-source-diagnosis.json. D67 und char_male_01_v43-figuren-upper-torso.blend haben exakt gleiche Basisvertices, Topologie und Rest-Rig. Die gemeinsamen Keys haben identische Deltas und Werte. V43 ergänzt lediglich Shoulder_upper_arm_form_v38 (1.040 Vertices; maximal 20,41 mm lokale Verschiebung) und Shoulder_chest_upper_back_v43 (1.673 Vertices; maximal 15,54 mm). Das V43-Herstellungsskript nutzt ebenfalls glatte lokale Volumenfelder. Die tatsächliche alte Clay-Front wurde zusätzlich angesehen; sie zeigt ebenfalls eine überwiegend glatte, schlanke Grundform.

V43 ist keine unabhängig anatomisch besser modellierte Muskelbasis. Keine Migration vorgenommen. Beide Quelldateien blieben hashgleich. Eine dritte bloße Feld-/Amplitudenvariante wäre nicht durch diesen Befund begründet.

## Notwendige Fortsetzung

Mit der Grafikleitung einen anderen kontrollierbaren Formansatz abstimmen: tatsächliche anatomische Muskelbäuche und Anschlüsse auf der zusammenhängenden Oberfläche mit separaten Formguides und lokalen Querschnitten ausarbeiten. Deltoid nicht als breite Schulterplatte, Bizeps/Trizeps nicht als symmetrisches radiales Aufblasen. Zuerst Schulter-/Oberarm-/Brustkomplex; danach Rücken. Neue Render erst nach konkretem begründetem Formplan. Kontakt, Kleidung, Gelenkdeformation und Appgröße bleiben nach Körperänderung NOT_CHECKED.

Weiterarbeiten: nächste notwendige Diagnose bzw. begründete Formkorrektur nach Abstimmung übernehmen; keine Serienproduktion vor Formabnahme.
