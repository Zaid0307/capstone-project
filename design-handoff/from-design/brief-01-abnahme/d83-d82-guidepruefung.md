# D83 · Unabhängige D82-Guideprüfung

27.11.2026. Alle vier tatsächlichen neuen Bilder selbst angesehen. Ergebnis: **vorläufige Arbeitshilfe für eine begrenzte Formstudie; anatomische Registrierung NOT_CHECKED, unveränderte Haut weiterhin FAIL_FORM_TARGET**. Keine endgültige Guide-, Figuren-, Masken- oder Bewegungsfreigabe.

## Tatsächliche Lieferung

Basis fitness-graphics/production-v13/:

| Datei | Unabhängig gelesener SHA256, identisch zum Produktionsbericht |
|---|---|
| renders/d82-registered-arm-guides/char_male_01_d82_skin_front.png | fe3508caf248f6e42f1047a4ddae1dc625190048cb82acabe0934e05490a4749 |
| renders/d82-registered-arm-guides/char_male_01_d82_skin_three_quarter.png | bf56d9289767f665aa0eef989455c441a74bc54168cdb9553a924fb20af500b4 |
| renders/d82-registered-arm-guides/char_male_01_d82_guides_front.png | eb797b951ba2de3af63454a9b88d20ed4c5a7e8b3bec22f30f04a6325c68d5e9 |
| renders/d82-registered-arm-guides/char_male_01_d82_guides_three_quarter.png | 10e126b6ed214daba88476ef8ef1b76600e6314a9eabd213dc7d8cc59ac5a8ab |
| animations/char_male_01_d82-registered-arm-guides.blend | 1667cc4439a6f360672d14259e88bf434870445b3d9f11581bf24aa245d719aa |

validation/d82-registered-arm-guides.json tatsächlich gelesen. Bericht dokumentiert gemeinsame Transformation, Quelleinheiten ausdrücklich unbestätigt, geometrische Schulter-/Ellbogenproxies mit Auswahlregeln und Indices, Rotation ohne Spiegelung laut Determinante sowie fehlende unabhängige Twist-Landmarkenprüfung. Diese Blenderberechnungen wurden hier gelesen, nicht neu in Blender ausgeführt.

## Eigene Sichtbefunde

1. Beide Guideansichten zeigen zusammenhängend angeordnete Referenzteile ungefähr entlang der erwarteten linken Oberarmachse. Kein offenkundiger Links/Rechts-Wechsel. Das ist ein begrenzter räumlicher Plausibilitätsbefund, keine fachanatomische Passungsbestätigung.
2. Die Haut ist im Guidepass ausgeblendet; Kopfhaar und Shorts bleiben als grober Kontext. Schulter-/Brust-/Achselanschluss und relative Tiefe/Umfang lassen sich so nicht sicher gegen die Körperoberfläche beurteilen. Fast einheitliches Cyan lässt die neun Komponenten nur schwer individuell zuordnen. Für genauer beanspruchte Registrierung wäre gemeinsamer Körper-/Guidekontext mit unterscheidbaren Komponenten und Ankern notwendig.
3. Die Schulterführung hat Quellkanten und flache auslaufende Abschnitte, die nicht unmittelbar als natürliche Hautoberfläche kopiert werden dürfen. Guidegeometrie darf nicht als neun sichtbare Muskelinseln den Skin ersetzen.
4. Beide unüberlagerten Skinansichten zeigen die zuvor abgelehnte D78-Form. Das entspricht dem angekündigten unveränderten Skin, ist kein Produktionsfehler dieser Guideprobe und keine neue Formverbesserung. Flache/weiche Schulter und zu wenig getrennte Oberarmmasse bleiben sichtbar.

## Registrierungsgrenzen

Zwei durch Transformation fast exakt passende Anker beweisen nicht automatisch weitere unabhängige Landmarken. Der Schulterproxy ist ein Kugelfit über gewählte Humerusvertices, der Ellbogenproxy ein distaler Schwerpunkt. Beide sind ausdrücklich keine fachlich bestätigten Gelenkzentren. Quellachsen werden im Produktionsbericht aus Sternum/Wirbelrelation und Seitenmetadaten abgeleitet; einzelne anatomische Muskelursprünge/-ansätze und der Twist wurden nicht unabhängig validiert.

Eine gemeinsame Transformation bewahrt relative Geometrie der Quellmuskelteile, behebt aber nicht alle Unterschiede zwischen quellseitiger Armhaltung und Zielrestpose am Rumpf. Daher keine Behauptung einer anatomisch korrekt registrierten Schulter-/Torsoverbindung aus diesen zwei Bildern oder kleinen Ankerresiduen ableiten. Maßstab bleibt Abstandsanpassung in Rohkoordinaten, keine verifizierte Millimeterkonvertierung.

## Konkrete nächste Formarbeit

Die Referenzteile dürfen als vorläufige räumliche Arbeitshilfe einer ausdrücklich ungeprüften lokalen Skinprobe dienen. Ziel ist eine kompakte runde Deltoidhülle mit organischem Schultergürtelanschluss sowie unterscheidbare längsgerichtete Bizeps-/Trizepsvolumina unter einer zusammenhängenden Haut. Quellkanten, tiefe Sehnenverläufe und Einzelmuskelspalten nicht in die Haut schneiden. Geschützte Ellbogen-/Hand-/Rig-/UV-Bereiche weiter getrennt prüfen.

Bei unklarer Relativlage zuerst eine gezielte gemeinsame Guide-/Körperdiagnose, keine neue umfassende Render- oder Animationsserie. Danach genau die zwei gleichen unüberlagerten Skinansichten neutral rendern und tatsächlich gegen die frühen Zielbilder prüfen. Funktionierende Transformation und Quellenherkunft sind keine Formabnahme. Ganze Figur, Gegenseite, weibliche Figur, Maskenpassung und Bewegung bleiben offen. Root pflegt das Board; keine parallele Boardänderung durch den Kritiker.
