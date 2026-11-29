# Unabhängige D86-Sichtprüfung · Hinweise für D89

27.11.2026. Beide tatsächlichen Front-/Rückenbilder selbst angesehen. **FAIL_FORM_TARGET** und **FAIL_VISIBLE_GARMENT_EDGE**. Technische Zusammenführung ist keine Form- oder Outfitfreigabe.

Dateien relativ zu fitness-graphics/production-v13/:

- renders/d86-female-unified-working-base/char_female_01_d86_front.png · SHA256 e2e17b3109022fda8503308c8f2c3cfae81d6204ef7553e8080e8dc23fdca06b.
- renders/d86-female-unified-working-base/char_female_01_d86_back.png · SHA256 dc8b24e289ae5e0dd53fabbc42aa778fcfd07b5d29a9d7f87c876bd96b827b1a.

Beide Hashes unabhängig ausgelesen und passend zum tatsächlichen Produktionsbericht. d86-weibliche-arbeitsbasis.md und validation/d86-female-unified-working-base.json gelesen. Kompatibilitäts-/Actionprüfungen daraus stammen von der Produktion, wurden nicht unabhängig in Blender wiederholt.

## Tatsächliche Sichtbefunde

- Hals-, Schulter- und Armausschnittränder des Sporttops sind vorne und hinten auffällig wellig, gezackt und stellenweise hochgezogen. Das wirkt nicht wie ein bewusst gestalteter sauberer Stoffrand. Aus Bildern allein ist keine einzelne technische Ursache bewiesen.
- Schultern und Oberarme bleiben gegenüber den früher tatsächlich angesehenen kräftigen weiblichen Zielbildern glatt und wenig plastisch gegliedert. Die Quelle ist eine technische Arbeitsbasis, kein neuer Formfortschritt.
- Das Top verdeckt einen erheblichen Teil des oberen Rückens. Dort keine sichtbare Muskelgliederung oder anatomische Richtigkeit bestätigen. Eng anliegende Kleidung ist ebenfalls kein Beweis für korrekt modellierte darunterliegende Muskelmasse.
- Helle Haut und starkes Licht lassen feine Volumina nur eingeschränkt beurteilen. Das ist eine Prüfgrenze; dunkle Linien oder neues Licht allein wären keine Erfüllung des Formziels.
- Vollständige bekleidete Figur mit Händen/Füßen in beiden Ansichten vorhanden. Das belegt weder Kollisionsfreiheit noch Bewegungskontakte.

## Konkrete D89-Aufgabe an figuren_basis

Ausgewertete Toprandgeometrie nach Fitting/Verformung prüfen: Randverlauf, Normale, Dicke, Gewichtseinflüsse und Abstand zum Körper getrennt erfassen. Ziel ist eine durchgehende glatte, absichtlich gestaltete textile Ausschnittlinie ohne hochstehende Zacken, Einsinken oder künstliche Raffung. Kontrollmesh-/Modifiererhaltung allein genügt nicht.

Anschließend dieselben Front-/Rückenansichten mit neutral ausreichend abgestufter Diagnosebeleuchtung liefern; gegebenenfalls ein gezielter Randbeleg, keine neue Clipserie. Schulter-/Armform bleibt separate notwendige Formarbeit. Anatomie, Haut-/Kleidungs-/Boden-/Gerätekontakte und Bewegung nach Formkeyübernahme NOT_CHECKED. Finale Nutzerabnahme offen. Hinweise direkt an figuren_basis und Root gesendet; keine Boardänderung.
