# D119 – eine Brustformprobe auf frischem D100B

29.11.2026. **Eigene Sichtprüfung: FAIL_FORM_TARGET.** Keine kanonische Integration, keine Anatomie- oder Bewegungsfreigabe. Root und unabhängiger Kritiker wurden mit den echten Bildpfaden informiert.

## Tatsächlich geliefert

- Bearbeitbare Native: `fitness-graphics/production-v13/characters/char_male_01_d119-pectoral-reshape.blend`.
- Produktionsquelle: `fitness-graphics/production-v13/source/build_d119_pectoral_reshape.py`.
- Gezielte Nachprüfung: `fitness-graphics/production-v13/source/check_d119_pectoral_profiles.py`.
- Prüfbelege/Hash/Parameter/Profile: `fitness-graphics/production-v13/validation/d119-pectoral-reshape.json`.
- Genau ein Kandidat mit Front, Schräge und Torsodetail sowie einem passenden Baseline-Torsodetail unter `fitness-graphics/production-v13/renders/d119-pectoral-reshape/`.

Alle vier Bilder einschließlich der Baseline und die unveränderte Übersichtsreferenz `fitness-graphics/references/approved-style.png` wurden tatsächlich angesehen. Es wurde keine separate Render-Muskeloberfläche erzeugt. Die Native enthält genau einen neuen bearbeitbaren Formkey `D119_broad_pectoral_target_surface` auf dem originalen Körper.

## Verfahren

Frisches D100B, keine D111-Felder, keine alten Schulterstudien, keine D115-Integration. Aus tatsächlichen vorderen BVH-Proben der ausgewerteten Ausgangshaut wurde eine gemeinsame absolute Zieloberfläche aufgebaut. Monotone kubische Hermiteinterpolation in Quer-/Längsrichtung verbindet die dokumentierten Anker. Künstlerische Zielkorrekturen lassen einen breiten, in beiden Richtungen variierenden Brustscheitel entstehen und erlauben im unteren Bereich begrenzte Einwärtskorrektur. Das ist eine lokale künstlerische Formführung, keine medizinisch belegte Pectoralisregistrierung.

Die Differenz zwischen Ziel und tatsächlicher ausgewerteter Ausgangsfront führt den originalen Kontrollkörper. Raumgrenzen blenden die Änderung mit weichen Tangenten aus. Kein konstanter 20-mm-Versatz, keine Gauß-Einzelhügel. Scope: vordere Haut, |x|<0.205 und 1.30<z<1.46. Extremes seitliches Interpolationsstützmaterial liegt teilweise außerhalb des Rumpfes; dort wurde der innere Stützwert verwendet und der angewendete Einfluss am äußeren Rand auf null gesetzt. Dies ist eine ausdrücklich künstlerische Randbedingung.

## Technische Belege

- Maximale neue Kontrollverschiebung: **18.438 mm**, tatsächliche ausgewertete Verschiebung: **17.473 mm**, unter dem 25-mm-Limit.
- 338 Kontrollpunkte über 0.1 mm geändert; 18.797 Kontrollpunkte außerhalb des Scopes mit neuer Deltaänderung exakt null.
- Ursprüngliche Basis, Topologie, UV, Gewichte, Gruppenzuordnung, alte Keykoordinaten/-werte und Rest-Rig nach Wiederöffnen signaturgleich. Die Signatur prüft keine eigenständige Motion-Abnahme oder vollständige Animationskurvenvalidierung.
- Quelle unverändert. D119-Key im Speicher ausgeschaltet: alle 132 tatsächlichen D117-Proben wieder deckungsgleich mit D100B.
- Neutrales vorhandenes Studiolicht beibehalten; Kameras identisch zur D111-Vergleichsgeometrie. Kein neuer Beleuchtungstrick.

## Tatsächliche Formbewertung

Verbesserung: Die zwei punktförmigen Brustnippelwölbungen der Ausgangsform werden deutlich reduziert. Die Brustmasse liest sich breiter und zusammenhängender. Das vorherige nahezu konstante 20-mm-Projektionsplateau ist verschwunden.

**Nicht erreicht:** Die Unterkante bleibt als schwere, fast waagerechte dunkle Ablage sichtbar. Die vordere/seitliche Verbindung und der obere Brustverlauf wirken weiterhin zu glatt; die Gliederung ist weit vom Referenzziel entfernt. Die bessere Einzelregion begründet keine Gesamtfreigabe der Figur.

Die BVH-Nachprüfung bestätigt die verbleibende Steilheit: Bei x=130 mm ist die stärkste untere gemessene dy/dz-Steigung **−1.673** bei z=1.3375, gegenüber **−1.036** der Ausgangshaut an derselben Stelle. Bei x=80 mm beträgt sie **−1.045** gegenüber **−0.484**. Ein geringerer Maximalversatz verhindert somit noch keine schwere Kante. Das ist ein konkreter Restfehler des einen gelieferten Kandidaten, kein Anlass zur blinden Wiederholung.

| Schnitt | gemessene Einwärts-/Vorwärtsänderung |
|---|---|
| x=30 mm | +0.037…+7.563 mm vorwärts |
| x=80 mm | −2.751…+15.306 mm |
| x=130 mm | −1.830…+17.412 mm |
| x=180 mm | −0.181…+7.525 mm |

## Grenze und nächster notwendiger Entscheid

Root/Kritiker müssen die tatsächliche breite Brustform gegen das Ziel bewerten, bevor eine weitere Korrektur oder Integration erfolgt. Falls die Kritik die Unterkantenablage bestätigt: Die Krone muss mit einem längeren, weniger steilen unteren Formverlauf geführt werden, und die quer fast waagerechte Kante braucht eine nachvollziehbare mediale/laterale Anbindung. Keine weitere zusätzliche breite Schicht auf D119 stapeln. Die vorliegende einzelne editierbare Quelle bewahrt den genau überprüfbaren Arbeitsstand.

Technik: lokale geschützte Daten geprüft. Visuell: **FAIL_FORM_TARGET**. Anatomisch: **NOT_CHECKED**. Bewegung/Rigkontakte/Kleidung bei Bewegung: **NOT_CHECKED**. Vier positive X-Schnitte ersetzen keine vollständige Oberflächenprüfung. D115/Board und andere Quellen unberührt.
