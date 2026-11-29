# D117 – Brustplatten: Diagnose der tatsächlich ausgewerteten Haut

Stand: 29.11.2026. Nur lesende Figurenprüfung; keine neue Skulptur, keine Render, keine Native gespeichert. D115, dessen Quellen und das Board wurden nicht verändert.

**Urteil:** D111 bleibt **FAIL_FORM_TARGET** gemäß den vorhandenen tatsächlichen Front-/Schräg-/Detailprüfungen von Root und unabhängigem Kritiker. Die folgenden Zahlen sind eine Ursachenlokalisierung, keine visuelle oder anatomische Freigabe.

## Methode und Nachweise

Die originale Körperoberfläche `char_male_01_canonical_body` wurde nach den aktiven Modifikatoren in Weltkoordinaten in einen BVH übernommen. Bei x=0.03/0.08/0.13/0.18 wurden z=1.30…1.46 in 5-mm-Schritten entlang +Y von y=−1 abgetastet. Verwendet wurde nur der Körper, keine Kleidung oder zusätzliche Muskeloberfläche. Numerische Meter-Konvention entsprechend der bestehenden 1.83-m-Figur, keine physiologische Maßeinheitenableitung.

D100B und D111 wurden geöffnet. In D111 wurden ausschließlich im Arbeitsspeicher vier Zustände ausgewertet: alle drei D111-Keys an, Brustkey aus, alle D111-Keys aus, nur Brustkey an. Nach dem Ausschalten aller D111-Keys stimmt jede der 132 vorderen Hautproben **exakt mit D100B überein** (maximale Y-Differenz 0). Beide Quelldateihashes sind vor/nach der Auswertung unverändert.

Vollständige Proben, Oberflächennormalen, Flächenindizes, isolierte Projektionsgewinne und Nachbarsteigungen: `fitness-graphics/production-v13/validation/d117-pectoral-profile-diagnostic.json`. Reproduzierbare rein lesende Auswertung: `fitness-graphics/production-v13/source/diagnose_d117_pectoral_profiles.py`.

## Konkreter Befund

Positive Gewinne bedeuten weiter nach vorn, nicht anatomische Muskeldicke. Die isolierte Brustwirkung vergleicht D111 mit und ohne Brustkey bei identischem Zustand der übrigen zwei Keys.

| X | größte Vorprojektion des Brustkeys | steilste untere Rampe | tatsächliche Hautsteigung dy/dz: D100B → D111 alle an |
|---|---:|---|---:|
| 30 mm | 14.886 mm | z=1.3225: +2.310 mm je 5 mm Höhe | −0.452 → −0.897 |
| 80 mm | 20.000 mm | z=1.3225: +4.348 mm je 5 mm Höhe | −0.695 → −1.564 |
| 130 mm | 19.992 mm | z=1.3275: +3.462 mm je 5 mm Höhe | −0.962 → −1.609 |
| 180 mm | 12.110 mm | z=1.3375: +0.928 mm je 5 mm Höhe | −0.863 → −1.023 |

Bei x=80 mm ist die Zusatzprojektion über z=1.355…1.395 fast konstant **19.953…20.000 mm**. Bei x=130 mm sind es **19.759…19.992 mm**. Das ist tatsächlich ein breites zusätzliches Versatzplateau; die bestehende Grundwölbung wird dort weitgehend nach vorn versetzt, statt in eine neue zusammenhängende Pectoralisform umgebaut zu werden.

Die untere Rampe erhöht die bereits deutliche Vorwölbung der Basis erheblich: Bei x=80 mm wird die vordere Hautsteigung in der gemessenen 5-mm-Strecke mehr als verdoppelt. Das bestätigt eine geometrische Verstärkung der unteren Kante durch den Brustkey nach Subdivision. Es beweist nicht, dass jede sichtbare Welligkeit allein diese Ursache hat; Licht, seitliche Übergänge und die vollständige 3D-Krümmung sind damit nicht isoliert geprüft.

Das vorhandene D111-Verfahren erklärt die Messung nachvollziehbar: feste 20-mm-Projektion, breiter flacher Innenbereich und etwa 28-mm-Unterkantenrampe auf der bereits gewölbten Ausgangshaut. Die Wirkung verschwindet weder im Rig noch in den nachfolgenden Modifikatoren.

## Nächster kleiner, begründeter Formschritt

Keine zusätzliche gleichmäßige Auswärtsverschiebung und keine weitere Reihe punktförmiger Bäuche. Auf der frischen D100B-Haut einen einzelnen editierbaren **Pectoralis-Formkey** erstellen, der die tatsächlich vorhandene Wölbung in eine breite flache Muskelkrone umformt. Eine begrenzte Einwärtskorrektur muss erlaubt sein, wenn sonst der ursprüngliche untere Wulst unter der neuen Form erhalten bleibt.

Dazu aus den gemessenen vorderen Querschnitten eine gemeinsam geführte Zieloberfläche ableiten: ruhige breite Brustmasse, medialer weicher Anschluss am Sternum, obere Verbindung zum Schlüsselbein und seitlich nach oben zum vorderen Achselansatz verlaufende Form. Die Krone muss in Längs- und Querrichtung variieren; kein 20-mm-Plateau über der bestehenden Brust. Unterhalb der Masse die vorhandene Haut tangententreu überbrücken, statt einen zusätzlichen gerollten Unterkantenwulst aufzusetzen. Anschlusspositionen bleiben künstlerische Arbeitslandmarken, keine medizinisch geprüften Ansätze.

Vor einem Render denselben BVH-Vergleich verwenden: Verlauf des absoluten Y-Profils, Zusatzprojektion und Steigungswechsel getrennt prüfen. Ein reduzierter Zahlenwert allein ist kein Formpass. Dann genau dieselbe Front/Schräge/Detailansicht gegen Referenz prüfen: zusammenhängende breite Muskelmasse statt Ringkante, keine Knötchen oder harte seitliche Stufe. Schlüsselbein, Schulterkorrekturen, distaler Arm und Abdomen/D115 dürfen nicht mit diesem diagnostischen Key vermischt werden. Basis, UV, Gewichte und Rig müssen unverändert bleiben.

## Abnahmegrenzen

- Technisch: Quellen unverändert; tatsächliche ausgewertete Hautprofile vorhanden; D111-all-off/D100B in den Proben identisch.
- Visuell: D111 **FAIL_FORM_TARGET**, keine neue Bildfreigabe in D117.
- Anatomisch: **NOT_CHECKED**; keine Ursprungs-/Ansatz- oder Muskelmaskenfreigabe.
- Bewegung/Kleidungskontakte: **NOT_CHECKED**.
- Abdeckung: vier positive X-Schnitte, eine statische Pose und vordere Y-Projektion; keine vollständige Oberflächen-, Symmetrie- oder Dickenauswertung. Steigungen sind endliche Differenzen mit 5-mm-Abstand.
