> Aktualisierung 28.11.2026: Für die Muskelkarte ist der frühere 3D-Ableitungszwang durch die App-Nachricht `projekt-board/nachrichten/2026-11-27-d78-nutzerentscheidung-figurenweg.md` und E122 ersetzt: separat gezeichnete 2D-SVGs mit stabilen Regionen. Eine einheitliche Figurenidentität/Bildsprache bleibt Ziel. Die gemeinsame 3D-Basis gilt für Animationsfiguren, Körperteilbilder und Übungs-Thumbnails; neue frische MPFB-Basen D95/D96, keine verworfene Altstudie als kanonische Basis. Der Text darunter ist historischer Vertrag und gilt nur, soweit er diesen neueren Vorgaben nicht widerspricht.
# D77/D80 · Gemeinsame Figurenquelle für alle Medien

27.11.2026. Verbindlicher Arbeitsvertrag nach neuestem Nutzerfeedback. Arbeitsstand, keine Formfreigabe.

## Quelle und Abhängigkeiten

Eine kanonische bearbeitbare Figur je Geschlecht liefert Vollkörperansichten, Übungsanimationen, Muskelkarte und Körperteilbilder. Proportionen, Outfit, Material und Figuridentität bleiben nachvollziehbar gleich. Neue Medien referenzieren den tatsächlich benutzten Blend-Pfad und dessen SHA-256, Figur-ID, Ansicht/Kamera, Pose und Renderparameter. Zusätzlich gemeinsame kanonische Geometrieversion und Basisquelle mit Hash erfassen, getrennt von der abgeleiteten Animations-/Renderdatei mit eigenem Hash. Verschiedene Dateihashes dürfen dieselbe geprüfte Geometrie referenzieren; eine geänderte Körpergeometrie braucht eine neue prüfbare Revision. Quellenhash allein belegt keine Anatomie.

D78 ist derzeit nur eine einseitige Schulter-/Oberarmkorrektur. Selbst eine erfolgreiche D79-Prüfung wäre keine Ganzkörper-, weibliche Figuren-, Masken- oder Bewegungsfreigabe. Anschließend müssen Brust/Rücken/Beine/Gesäß, beide Seiten, beide Figuren und Bewegungsverformung bearbeitet und geprüft werden.

## Körperteilbilder

| Liefer-ID | Ansicht | Zielregion und Abgrenzung |
|---|---|---|
| muscles/chest | vorne | Brust oberhalb Rippenbogen, getrennt von Schulter/Bauch |
| muscles/back | hinten | Rücken zwischen Nacken/Schulterblättern und Becken, ohne Gesäß |
| muscles/abs | vorne | Bauchregion zwischen Rippenbogen und Becken |
| muscles/shoulders | vorne; ergänzend hinten | seitliche Schulterkappen, getrennt von Brust/Oberarm |
| muscles/arms | vorne; ergänzend hinten | Ober-/Unterarme, Hände und Schulter getrennt halten |
| muscles/legs | vorne | Ober-/Unterschenkel, Becken/Gesäß nicht pauschal einschließen |
| muscles/glutes | hinten | beide Gesäßhälften der hinteren Beckenregion, unterhalb unteren Rückens und oberhalb hinterem Oberschenkel; Akzent über Shorts ausdrücklich schematisch |

Bisherige Dateien unter icons/muscleGroups/ bleiben historische Kandidaten; neue Paket-IDs muscles/<gruppe> entsprechen D77-Appauftrag. Keine stillschweigende ID-Umbenennung in der App, sondern explizite Zuordnung im neuen Manifest. Gesäß ist als eigenes offenes Boardticket erfasst. Allgemeine UI-Aktionsicons sind von diesen Figurenbildern getrennt.

Für jede Variante dieselbe Figur und Kamera verwenden. Zwei bis drei Varianten dürfen Material/Akzent/ruhige Hintergrundfläche verändern, nicht Körperbau. Gleicher Bildrahmen und optische Größe. Keine Labels in die Bilder einbrennen; zugängliche Namen und Gruppenbeschriftungen im Manifest liefern.

Zuerst 40 und 56 px auf V7-Hell/Dunkel prüfen: Umriss lesbar, Zielregion sofort unterscheidbar, Gesäß erkennbar, keine feinen Haar-/Muskelstriche als einzige Hervorhebung. Vollfigur vs. Ausschnitt bewusst dokumentieren, keine versehentlich abgeschnittenen Gliedmaßen.

## Masken und Bewegung

Regionshervorhebungen der Mini-Bilder sind keine einzelnen anatomischen Muskelmasken. Bestehendes app-muscle-mask-coverage-v1.json meldet 81 Leaf-IDs, Kandidaten für 8 IDs, 0 freigegebene Masken. Das ist der vorhandene Registerstand, keine neue Vollständigkeitsprüfung. Künftige Muskelmasken müssen auf den tatsächlich freigegebenen Körper neu registriert/geprüft werden; alte Masken passen nach Formänderung nicht automatisch.

D67 bleibt unveränderter Testclip. Formänderungen erfordern erneute Haut-/Kleidungs-, Geräte-/Boden- und Bewegungsprüfung. Keine Testpose als fertige Übung zählen. Endgültige Nutzerabnahme bleibt separat.

## Abfolge

D78 lokale Korrektur → D79 unabhängige Referenzprüfung → notwendige Gesamtfigur-Folgetickets → Nutzerprüfung der Figur → D77 abgeleitete Körperteilbilder und Maskenpassung → D80 Mockup mit denselben geprüften Medien → neuer Bewegungspilot → endliche Serie. Bei Fehler konkrete Korrekturkarte anlegen und abarbeiten; keine Serienvervielfältigung eines abgelehnten Körpers.


