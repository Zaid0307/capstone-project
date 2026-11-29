# D84 · Weibliche Figurenbasis und Formdiagnose

27.11.2026. Nur vorhandene Quellen und Belege geprüft; keine Figur verändert, keine neue Stilrichtung, Animation oder Freigabe erzeugt. BRIEF-01 sowie professional-3d und Inspection/Delivery gelesen. Die männliche D82-Korrektur bleibt der laufende Formversuch.

## Tatsächliche Quellen

Alle folgenden Pfade relativ zu fitness-graphics/production-v13/.

- Letzte gefundene weibliche Formstudie: animations/char_female_01_v43-figuren-upper-torso.blend. Selbst berechneter SHA256 d2379e6feadf6266e253cb09fc72c4a09e6e8604c167acbdc9bd732d452b4e34 stimmt mit validation/v43-figuren-upper-torso.json überein. Dort ist die Quelle V42 und der Key Shoulder_chest_upper_back_v43 dokumentiert. Das ist kein neu geöffneter Native-PASS.
- Spätere Bewegungsquelle: animations/char_female_01_glute_bridge-a01a-contact-candidate.blend. Selbst berechneter SHA256 a53794b62dee56ad58898b6c05f3df28e3ec2a0a8c1e9bbba79831a61e2d6721 stimmt mit validation/glute-bridge-a01a-contact.json überein. Dieser Bericht nennt als Quelle die V38-Squat-Datei, NICHT V43. Beide Zweige sind daher nicht ohne Geometrievergleich austauschbar.
- data/latest-assembled-character-candidates.json zeigt weiterhin V33 vom08.11.2026 und canonical_user_approval=false. Dieser Zeiger erfasst die vorhandene spätere V43-Formstudie nicht. Kein Zeiger wurde geändert.

## Selbst angesehene Bilder und Befund

Frühe Referenz fitness-graphics/references/approved-style.png tatsächlich angesehen. Zusätzlich unter renders/v43-figuren-upper-torso/ char_female_01_clay_form_front.png, char_female_01_clay_form_rear.png, char_female_01_stencil_form_front.png und char_female_01_stencil_form_rear.png selbst angesehen.

Clayfront-SHA256 61764a9370a4e2828fc93b6fd3030d7e1a37fa2a176ef65fbea836cc53d72fac. Clayrücken-SHA256 2cd0a982a5bf56b87a3ea8794409a864044f7989fd650db76c1b3db88658e979. Beide neu berechnet.

Urteil zur sichtbaren Referenzform: **FAIL_FORM_TARGET**.

| Region | Eigener sichtbarer Befund | Erforderliche Formarbeit |
|---|---|---|
| Schulter/Oberarm | Schmale, glatte Übergänge; keine kräftige eigenständig lesbare Deltoidkappe oder längs differenzierte Oberarmmassen | Dasselbe anatomisch geführte Prinzip wie beim Mann, mit eigenen weiblichen Landmarken/Proportionen; keine männlichen Delta-Koordinaten blind kopieren |
| Rücken | Neutrale Rückansicht weitgehend glatt; Schulterblatt-/Latissimusregion und oberer Rücken nicht plastisch gegliedert | Zusammenhängende Trapezius-, Schulterblatt- und Rückenbreite ausarbeiten, ohne harte aufgesetzte Buckel |
| Rumpf | Taille erkennbar, aber kräftige sportliche Rumpfgliederung der Referenz fehlt | Echte räumliche Übergänge Rippenbogen/seitlicher Rumpf; keine aufgemalten Bauchlinien als Ersatz |
| Gesäß/Beine | Glatte eher schlanke Gesamtmasse; Gesäß-/Oberschenkel-/Wadenformen der athletischen Referenz nicht erreicht | Gesäßvolumen und Verbindung zum hinteren Oberschenkel sowie Quadrizeps/Waden proportional ausarbeiten; Becken/Knie nicht aufblasen |
| Material | Stencilbilder tragen sichtbare Muskelzeichnung, Clay zeigt fehlende plastische Gliederung | Neuester neutrale-3D-Brief bleibt maßgeblich. Die alte grüne Textur darf Geometriemängel nicht verdecken |
| Outfit | Stencilansichten zeigen dunkles Sporttop/Leggings und Schuhe; verdecken große Teile von Rücken, Becken und Beinen | Kontur und Überlagerung später mit derselben freigegebenen Körpergeometrie prüfen; Regionen über Kleidung sind keine sichtbaren Einzelmuskeln |

Claybilder sind interne unmaskierte Fitting-/Formdiagnosen mit abgeschnittenem Fußbereich und ohne Outfit, keine exportierbaren App-Figuren. Stencilbilder zeigen Outfit, aber keine finale Material- oder Anatomiefreigabe.

## Rig und Kleidung: streng getrennte Evidenz

In diesem D84-Schritt keine Blender-Native neu geöffnet. Aktuelles Rig, Gewichte, Shape-Key-Auswertung, Kleidungsabstände und Bewegung daher **NOT_CHECKED**. Frühere Dateien sind nur gelesene Fremdbelege: V29-Audit nennt Leggings-/Sporttop-Shrinkwrapziele char_female_01_unmasked_body_fit_reference; V33-Audit meldet erhaltene ältere Geometrie-/Rigverträge. Diese historischen Prüfungen gelten nicht automatisch für V43 oder eine neue Formkorrektur.

A01A-Produktionsbericht bezeichnet den Clip ausdrücklich als GEOMETRIC_WORKING_CANDIDATE_ONLY, Anatomie NOT_EXPERT_REVIEWED. Eine gemeldete begrenzte Bodenkontaktprobe ersetzt keine heutige Sicht-/Bewegungsfreigabe.

## Konkrete nächste Arbeit nach D82

1. Erfolgreiches Formprinzip von D82 übernehmen, aber weiblichen kanonischen Körper, eigene Schulter-/Ellbogenlandmarken und vorhandene Outfitabhängigkeiten zuerst frisch in Blender prüfen.
2. Weiblichen Formzweig und Bewegungszweig anhand Basis/Topologie/Keys/Rig vergleichen. Keine Behauptung einer gemeinsamen aktuellen Quelle ohne diesen Vergleich.
3. Zunächst gleiche Front-/Schrägdiagnose für Schulter/Oberarm; danach Rücken/Gesäß/Beine. Technische Integrität und sichtbare Form getrennt prüfen, Nutzerabnahme bleibt offen.
4. Nach freigegebener Ganzkörpergeometrie Outfit nachführen und Bewegung/Kontakte erneut prüfen. Körperteilbilder einschließlich Gesäß aus exakt derselben dokumentierten Geometrie ableiten; alte Masken neu registrieren.

Keine parallele Clipserie und keine ungeprüfte Übertragung des männlichen Kandidaten. D84 ist Diagnose, kein Fertigstatus der weiblichen Figur.
