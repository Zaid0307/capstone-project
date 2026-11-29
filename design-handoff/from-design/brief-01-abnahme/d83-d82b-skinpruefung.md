# D83 · Unabhängige Sichtprüfung D87 / D82B-Skinprobe

27.11.2026. Beide tatsächlichen neuen Skinbilder selbst angesehen. **FAIL_FORM_TARGET**. Die neue Methode verändert sichtbar die Form; das Ergebnis erreicht jedoch weder natürliche Übergänge noch die geforderte kräftige plastische Referenzfigur. Keine medizinische, Masken- oder Bewegungsfreigabe.

## Reale Dateien und unabhängige Zuordnung

Basis fitness-graphics/production-v13/:

- renders/d82b-envelope-skin-study/char_male_01_d82b_skin_front.png: SHA256 d0d27a2a0057cc0a5db5e95bf5621fc18e415e6b18c165cdc452204349a1fc98.
- renders/d82b-envelope-skin-study/char_male_01_d82b_skin_three_quarter.png: SHA256 02a5705b4678e75284c8a6c9f78ece4d8dda30f6facf4839637a902440bc58b5.
- animations/char_male_01_d82b-envelope-skin-study.blend: SHA256 e1e6ac5dd28b1ab227c657224296947c044bbd2ce2a6c8fba73716d4bdc6a4be.

Hashes tatsächlich unabhängig ausgelesen; stimmen mit validation/d82b-envelope-skin-study.json überein. Beide Ansichten betreffen links anatomisch, in Front rechts im Bild. Der unveränderte Gegenarm ist keine Zielvorlage. Vergleich mit den zuvor selbst angesehenen frühen Referenzen und D75/D78/D82 bleibt verbindlich.

## Eigener sichtbarer Befund

| Bereich | Urteil und Beleg |
|---|---|
| Schulterkappe | FAIL: Oberseite und äußere Kontur wirken gestuft/eckig, mit aufgesetztem lokalen Buckel statt kompakter organischer Rundung. |
| Brust-/Schulteranschluss | FAIL: In Front eine scharf eingezogene schräge Kerbe, in Schräge eine deutliche diagonale Rinne zwischen Brust und vorderer Schulter. Sie wirkt wie auf die Haut übertragene Quellgrenze, nicht wie ein natürlicher zusammenhängender Anschluss. |
| Oberarm | FAIL: Neue örtliche Volumina sichtbar, aber nach der Schulter teils abrupt eingezogener Verlauf. Ein natürlich kräftiger längsgerichteter Bizeps-/Trizepscharakter ist nicht überzeugend hergestellt. |
| Methodenwirkung | Nur Fortschrittsbefund: Die neue Oberfläche ist sichtbar weniger glatt als D78. Mehr sichtbare Gliederung allein ist keine Freigabe, wenn Übergänge künstlich sind. |
| Ganze Figur / Mini-Körper / Gesäß | NOT_CHECKED: nur lokale linke Oberarmprobe, keine vollständige Figurenkorrektur oder abgeleiteten 40/56-px-Körperteilbilder geliefert. |

## Technischer Befund und Diagnosegrenze

Produktionsbericht gelesen: zusammenhängende Originalhaut, Ray-Correspondence zur registrierten Neun-Komponenten-Hülle, begrenzte Radialverschiebung, 6-mm-Versatz und künstlerischer radialer Verstärkungsfaktor. Wiederöffnung/ausgewertete Wirkung werden von der Produktion gemeldet, nicht vom Kritiker in Blender neu berechnet.

Aus dem tatsächlichen JSON unabhängig gezählt: 348 berechtigte Kontrollvertices, 255 Treffer und damit 93 ohne Treffer. 32 protokollierte Radialverschiebungen liegen am angegebenen Einwärtslimit von -0,035 m. Das sind konkrete Diagnosepunkte für mögliche Sprünge an Treffer-/Nichttreffer-/Clamp-Grenzen. Eine räumliche Übereinstimmung dieser Stellen mit den sichtbaren Fehlern wurde noch nicht geprüft; die Ursache ist deshalb ausdrücklich eine Hypothese, kein gesicherter Befund.

Die D82-Registrierung bleibt geometrischer Arbeitsfit mit unreviewten Gelenkproxies und unvalidierter anatomischer Dreh-/Torsoanschlusspassung. Eine Quellhülle darf nicht unmittelbar als fachlich richtige Haut oder als gültige Form für die massigere Referenzfigur übernommen werden.

## Konkrete notwendige Korrektur

Vor nächster Probe die scharfe Brust-Schulterrinne, die obere/äußere Deltoidstufe und den abrupten Oberarmübergang gezielt bearbeiten. Die Oberfläche muss Muskelzwischenräume als organisch überbrückende Haut behandeln; weder neun Muskelinseln noch deren äußere Quellkanten dürfen unmittelbar in die Haut kopiert werden. Gleichzeitig die eigenständigen Muskelvolumina erhalten: bloßes pauschales Glätten zur D78-Form oder mehr radialer Gain würde das Ziel erneut verfehlen.

Modellierer zuerst konkreten Korrekturplan einschließlich Treffer-/Grenzprüfung abstimmen lassen. Danach dieselben zwei tatsächlichen Skinansichten, keine Clip- oder Variantenserie. Anatomie, Bewegung/Deformation, Haut-/Kleidungs-/Geräte-/Bodenkontakte und finale Nutzerabnahme bleiben offen. Nur Root aktualisiert das Board.
