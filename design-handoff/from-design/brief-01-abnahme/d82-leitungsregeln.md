# D82 · Leitungsregeln für die anatomische Formführung

27.11.2026. D81 hat den tatsächlichen Renderstack untersucht. Fehlende Muskelgliederung wird nicht durch vollständig überschriebene Shape-Keys erklärt. Der nächste Modellierungsschritt verwendet reale anatomische Referenzkomponenten statt einer weiteren unbegründeten Amplitudenvariante.

## Tatsächliche lokale Quellen

Vorhanden: atlas/bodyparts3d-reference-unfitted.blend mit neun relevanten linken Schulter-/Armkomponenten und assets/anatomy/bodyparts3d/landmark-bones/. Details und Grenzen: d81-renderkoerper-quellen.md. Root hat das vorhandene echte renders/anatomy-source-unfitted/all_axis_negative_y.png selbst angesehen. Das ist ein ungepasster anatomischer Quellenkörper mit anderer Armhaltung, keine neue fertige Appfigur.

## Verbindliche Grenzen

- Quell- und Zielanker mit Koordinaten, Auswahlregel, Transform und Restfehler erfassen. Quellen-/Rig-Anker sind Arbeitslandmarken, keine medizinisch bestätigten Gelenkzentren.
- Unbekannte Rohmaßeinheiten nicht als bestätigte Millimeter ausgeben. Normierte Ähnlichkeit und Größentest können eine lokale Arbeitsregistrierung ermöglichen; ihre Grenzen ausdrücklich nennen.
- Schulter-/Ellbogenachse, Armrotation sowie Vorder-/Rückseite getrennt prüfen. Zwei passende Endpunkte allein fixieren die Verdrehung nicht.
- Keine Komponenten verschiedener BodyParts3D-Hauptversionen mischen. Lokale Knochen- und Muskelprovenienz derselben Archivversion prüfen.
- Guides getrennt von Renderhaut und tiefen Masken halten. Eine schematische Guidespassung ist keine anatomische Haut-/Maskenfreigabe.
- Bei ungesicherter Registrierung zuerst echte Guidediagnose liefern. Nur belastbar zugeordnete Formen auf der zusammenhängenden Oberfläche weiterarbeiten; keine isolierten Muskelnetze als Skin ausgeben.
- Rendervergleich zuerst in derselben Front-/Schrägkamera wie D75/D78; keine anders beleuchtete Schönheitsperspektive als alleiniger Fortschrittsbeleg.
- Geschützte Geometrie vor/nach tatsächlich effektiv vergleichen; Basis/Topologie/UV/Gewichte/Action und ausgewertete Oberfläche getrennt behandeln.

## Offizielle Gegenprüfung der Quelle

Die offizielle [Datenbankbeschreibung](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/desc.html) beschreibt einen erwachsenen männlichen Ganzkörper-Quellkörper. Daraus folgt keine direkte weibliche Passung. Die [Release-4.0-Hinweise](https://lifesciencedb.jp/bp3d/info_en/userGuide/releaseNotes/release-4.0.html) nennen geänderte Koordinaten bei Hauptversionen und schließen das Vermischen unterschiedlicher Versionen aus. Diese HTML-Primärquellen wurden am27.11.2026 tatsächlich gelesen. Eine explizite Maßeinheitsbestätigung wurde daraus nicht gewonnen.

D83 bewertet reale neue Ansichten unabhängig. D84 untersucht parallel die tatsächliche weibliche Basis. Körperteilbilder, Masken und Serienanimationen bleiben von der ausstehenden Figurenabnahme abhängig. Danach nächstes bearbeitbares Ticket bzw. konkrete Korrektur abarbeiten.
