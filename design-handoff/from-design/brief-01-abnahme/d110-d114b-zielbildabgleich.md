# D110–D114B: Zielbildabgleich und echte Produktionsproben

29.11.2026. Nutzerurteil: Figur weiterhin zu weit vom Zielbild. Referenz approved-style.png sowie frühe Figurenbilder bleiben Maßstab für Masse und Muskelarchitektur. Keine Gesamtfreigabe.

## Was tatsächlich produziert wurde

| Probe | Reale Dateien unter production-v13 | Visueller Befund |
|---|---|---|
| D110 Schulter | source/build_d110_sculpted_deltoid_planes.py; characters/char_male_01_d110-sculpted-deltoid-planes.blend; validation/d110-sculpted-deltoid-planes.json; sechs tatsächliche Bilder unter renders/d110-sculpted-deltoid-planes/ | Leitung und Kritiker: isolierter oberer Höcker statt natürlicher kräftiger Kappe; FAIL_FORM_TARGET. Baseline und Kandidat unter identischem stärker gerichtetem Licht. Keine Übernahme. |
| D111 männlicher Rumpf | source/build_d111_torso_sculpt.py; characters/char_male_01_d111-torso-sculpt.blend; validation/d111-torso-sculpt.json; drei tatsächliche Bilder unter renders/d111-torso-sculpt/ | Leitung und Kritiker: Bauchrelief vorhanden, aber knopfig; Brustunterkante wulstig und unruhig. FAIL_FORM_TARGET. |
| D112 weibliche Schulter/Arm | source/build_d112_female_upperarm_sculpt.py; characters/char_female_01/char_female_01_d112-upperarm-sculpt.blend; validation/d112-female-upperarm-sculpt.json; vier Bilder plus tatsächliches Quellvergleichsdetail unter renders/d112-female-upperarm-sculpt/ | Leitung sieht Schräge/Nahansicht, Kritiker alle fünf Bilder: örtlicher Oberarmbauch, Gesamtgliederung weiter unzureichend. Nicht jeden Grundfehler dem neuen Key zuschreiben. FAIL_FORM_TARGET. |
| D113 Makro-Ursachenvergleich | source/build_d113_averageweight_study.py; characters/char_male_01_d113-averageweight-study.blend; validation/d113-averageweight-study.json; sechs identische Vergleichsansichten unter renders/d113-averageweight-study/ | Weniger äußeres Bauch-/Taillenvolumen, keine neue Muskelarchitektur. Kritiker alle sechs Bilder, Leitung beide Torsodetails selbst gesehen. FAIL_FORM_TARGET. |
| D114/D114B durchgehender Rectus | source/build_d114b_continuous_rectus_sculpt.py; characters/char_male_01_d114b-continuous-rectus-sculpt.blend; validation/d114b-continuous-rectus-sculpt.json; textures/d114b-rectus-displacement.exr; vier Bilder unter renders/d114b-continuous-rectus-sculpt/ | Eigene Skulpturverdrängung auf tatsächlicher zusammenhängender Haut, kein Farb-Bauchbild. Leitung alle vier Bilder: Relief sichtbar, aber zu gleichförmige rechteckige Balken und lange zentrale Rille; Übergang zu Brust/Schrägmuskeln fehlt. Gesamtfigur FAIL_FORM_TARGET. Unabhängiger Kritiker bestätigt nach allen vier tatsächlichen Bildern und passenden Bild-/Native-/EXRhashes ebenfalls FAIL_FORM_TARGET: Leiterwirkung, gerade Mittelfurche und abrupte Außenränder. |

## Technische Grenzen

D110–D112 bewahren die kontrollierte ursprüngliche Basis, alte Keys, UVs, Hautgewichte und Rest-Rig. D111 wurde auch auf tatsächlicher ausgewerteter Oberfläche mit Keys an/aus geprüft. D113 ändert genau acht Makro-Keywerte; alle anderen Daten bleiben erhalten. Der alte UI-Wert kann .64 anzeigen, weil dies eine explizite manuelle Keymix-Gegenprobe ist; Reapply kann sie zurücksetzen. Der berechnete 27,45%-Anteil bezeichnet einen maxweight-Zielblend, KEINEN Körperfettwert.

D114 wurde vor Native/Render wegen eines fehlerhaften Vergleichs angehalten: Die absichtlich neu hinzugefügten Maskengewichte waren im Vergleich mit den ursprünglichen Gewichten enthalten. Kein D114-Blend/Render geliefert. D114B prüft die ursprünglichen Gewichte unter ausdrücklichem Ausschluss nur der neuen Maske; diese sind erhalten. Ebenfalls erhalten: ursprüngliche UV-Layer, Kontrolltopologie, Basis, Keys, Rig. Zusätzliche Projektions-UV, neue Maske, eine zusätzliche Unterteilungsstufe zur Skulpturabtastung und ein tatsächlicher Displace-Modifier sind dokumentierte Änderungen. Die Skulpturtextur ist als Float-EXR vorhanden und im Blend eingebettet. Tatsächlich 1.382 ausgewertete Vertices über 0,1 mm verändert, maximal 10,972 mm. Dies ist keine Topologie-/Bindungsfreigabe für Animationen.

Technische Kontrollen sind von den visuellen Urteilen getrennt. Anatomie, Muskelansätze, Bewegung, Haut-/Kleidungskontakte und Nutzerfreigabe bleiben offen. Alle Studien lokal; keine Installation, App-Änderung oder kostenpflichtige Produktion. Keine Studie ersetzt eine finale Figur oder Übungsanimation. Weiterhin 0/194 finale Übungspaare.

## Neue Ausrichtung

D115 muss an einer zusammenhängenden plastischen Architektur von Brust, seitlichem Rumpf und Bauch ansetzen; regelmäßige rechteckige Relieffelder reichen nicht. Ziel sind größere organische Volumina mit geschwungenen/tapernden Grenzen und flachen Sehnenunterbrechungen. Schulterproblem bleibt gesondert offen. Erst kritisch geprüfte Teilformen zusammenführen; keine Sammeldatei aus drei verworfenen Studien.

D116: Beide Figuren als Gesamtfigur mit Front/Seite/Rücken/Schräge gegen dieselben Zielbilder prüfen, bevor Mini-Körperbilder, Masken oder Übungsserie abgeleitet werden. D113 ist eine Ursachenprobe, keine neue kanonische Quelle. Aktive frische Arbeitsbasen bleiben D100B und D96B.


## D115: echte lokale Verbesserung, kein Zielbildabschluss

Quelle `characters/char_male_01_d115-continuous-rectus-sculpt.blend`, Herstellung `source/build_d115_organic_torso_sculpt.py`, tatsächliche technische Daten `validation/d115-continuous-rectus-sculpt.json`; Skulpturquelle `textures/d115-rectus-displacement.exr` zusätzlich im Blend eingebettet. Vier Bilder unter `renders/d115-continuous-rectus-sculpt/` (BaselineDetail, Detail, Front, Schräge). Beide Prüfer haben alle vier tatsächlich gesehen; der Kritiker hat vier Bildhashes und den Nativehash unabhängig passend geprüft.

Das Bauchrelief wurde gegenüber D114B durch geschwungene/tapernde Außenformen, wechselnde Sehnenkurven, weichere zentrale Faszie und breiteren seitlichen Übergang verändert. Maximal9,767 mm echte ausgewertete Normalverdrängung an2.826 ausgewerteten Punkten über0,1 mm. Kein stärkeres Aufblasen der vorigen Balken; die tatsächliche Skulpturform ist geändert.

**Lokaler visueller Teilerfolg:** weniger Leiterraster, weichere Mittelfurche und organischere Bauchbäuche. **Gesamturteil beider Prüfer bleibt FAIL_FORM_TARGET:** isolierte Bauchzone auf überwiegend glattem Rumpf, Brust-/Seitenanschluss und Gesamtmuskulatur nicht auf Referenzniveau. Keine Anatomie-, Bewegungs-, Kontakt- oder Nutzerfreigabe. D115 ist keine kanonische Figur.

D117 und D118 sind inzwischen tatsächliche Quellen-Diagnosen mit eigenen JSON-/Markdownberichten: Brustplateau und verstärkte Unterkantensteigung aus D111 bzw. konkurrierende Einzelwölbungen/Einzüge am weiblichen Arm aus D112. Folgende Produktionsschritte D119/D120 verwenden gemeinsam geführte absolute Oberflächen statt weiterer addierter Einzelhügel. Erst echte Ergebnisse prüfen, dann über Zusammenführung entscheiden.
