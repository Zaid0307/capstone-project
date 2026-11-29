# D120 · Eine gemeinsame Querschnittsführung, weibliche frische Basis

29.11.2026. EineOriginalBodykey-Probe aufD96B hergestellt,vier echte finaleAnsichten undidentischeSourceNahansicht selbst angesehen. EigenesUrteil **FAIL_FORM_TARGET**. Die distaleVorderfülle wurde tatsächlich zurückgenommen, aberdieReferenzmuskelgliederung istnicht erreicht. KeineAnatomie-,Outfit-,Bewegungs- oderNutzerfreigabe. Board bleibt beiRoot.

## Finale aktuelle Lieferung

Pfade relativ zu fitness-graphics/production-v13/.

- Ursprung characters/char_female_01/char_female_01_d96b-fresh-mpfb-hems.blend, unveränderterSHA256f87bf5fac6299e64dd0cd136bbd95642e3d3f396ce12d5251b934884134c3c83.
- Genau eine aktuelleKandidatendatei characters/char_female_01/char_female_01_d120-continuous-arm-guide.blend, **finalerSHA2565d197f3949044c42f40de8e81b5fa5cc9a5074c66d9c9174d8460051eff1f89a**.
- source/build_d120_female_continuous_arm_guide.py und tatsächlicheEndgeometrieprüfung source/check_d120_actual_section_result.py.
- validation/d120-female-continuous-arm-guide.json mit allen96gemessenenRays,Weltpunkten,gewähltenZielprofilen,Tangenten und nachträglichwirklichgemessenenIstquerschnitten.
- renders/d120-female-continuous-arm-guide/char_female_01_d120_front.png, char_female_01_d120_side.png, char_female_01_d120_three_quarter.png und char_female_01_d120_left_upperarm_closeup.png.
- MatchedSourceNahbild char_female_01_d96b_matched_source_closeup.png imgleichenOrdner ist einebytegleicheKopie dertatsächlichfrühergerendertenD96B-Nahansicht; nicht alsneuerRender ausgegeben. DerselbeUrsprungshash und dieselbeKamera/Material/Licht sind imJSONbelegt.

FinaleBildhashes tatsächlich erneut gegenJSON geprüft: Fronta1228936c0bd1a8b2adceae58b495d38d12ec3554ee16379914579c91a83bf43; Seite81f5b2e010864f454521f65d050c4d662691002c7d9c7ad66f8a637580b0c773; Schräge0f44ae4c70951088c9c8408da79da59d89f584d16a63b022f4d5d3926b22ad19; Nahbild eeea6f1d12eaa05ab39f3623c714934a49b43e03226e233256be6ebf4ba43443. MatchedSourcebd9e37452deecada205d7a7a59b383e0c8b41daeb887714591957d34cf2096a9. Allefünf stimmen. Nativehash ebenfalls erneut geprüft.

## Gemeinsame Führung statt fünf addierter Hügel

D112wurde NICHT fortaddiert. AufderfrischenD96B genau einKey D120_L_continuous_section_guide relativzurBasis,Wert1. Keine sichtbarenMuskelzusatzmeshes,keineTexturnachzeichnung undkeineKleidungsbearbeitung.

AusgewerteteOriginalhaut mitBVH-Radialrays in sechs Ebenen der tatsächlichenH→E-Rigachse gemessen: je16Winkel,also96echteHautschnittpunkte. Sourceknots bei5,45,85,125,165,205mm. MedialeStrahlen naheSchulterwurzel gehen durchdenangesetztenTorso und sindkeinefreienArmradii; medialeAnwendunggeschützt.

GemeinsameabsoluteQuerschnittsprofile: gewählteFront/Außen/Hinten-Radien,gemesseneAngularrestform überzusammenhängendesQuerschnittsverhältnis erhalten. Shape-preservingHermite über dieselben sechsLängsstationen undperiodischeHermite-Tangenten überdenWinkel. KeinAufsummieren derfünfD112-Lobes. SchmalegeschützteÜbergangszonen und glatte12mm-tanh-Sättigung begrenzen die Anwendung; mathematischeGuideglätte istkeineanatomische oder vollständigeMasken-/Renderflächenfreigabe.

## Gemessene Ausgangs-, gewählte Ziel- und tatsächliche Endradien

Frontwerte inMillimetern; medizinischunbestätigte künstlerischeZielwerte,keineMuskelzentren:

| Station | TatsächlicheQuelle | gewähltesGuide-Ziel | TatsächlicheFinalhaut |
|---|---:|---:|---:|
| 5mm | 65,449 | 65,449 | 64,544 |
| 45mm | 59,524 | 59,000 | 57,794 |
| 85mm | 50,156 | 53,000 | 51,409 |
| 125mm | 52,934 | 56,500 | 53,903 |
| 165mm | 56,418 | 51,500 | 51,568 |
| 205mm | 46,191 | 44,500 | 44,521 |

Deralte distaleFrontbauch bei165mm ist damitnachweislichum4,849mm zurückgenommen. DieZielwerte sindnichtüberallidentisch mitderausgewertetenEndhaut; Kontrollmesh,Subdivision,Raumgewichtung undBegrenzung wirkenmit. KeineexakteZielerfüllung durch bloßesParametereintragen behauptet.

GewählteAußenradien:70,323/67,500/59,000/50,500/41,500/36,133mm. GewählteHintenradien:77,277/73,551/69,000/64,000/53,500/43,211mm. SämtlicheIstwerte undWeltpunkte zusätzlichimJSON.

191Kontrollpunkte ummehrals0,1mm verändert,davon119nachinnen. GrößtewirklicheKontroll-Weltverschiebung6,472mm,unter12mm.18935geschützteKontrollpunkte und rechteSeite jeweils neuesDelta0. AlterBasis/Topologie/UV/Gruppen/Gewichte/Körpermatrix/RestRig/alteKeys/Actionnamensignaturen vor/nach undnach erneutemNativeöffnen identisch. Hand/Ellbogen durch tatsächlichenScope/Endfade geschützt. KeinBewegungsbeleg daraus.

Eineunbegrenzte rechnerischeRadiusanforderungvon36,989mm trittammedialhinterenAnsatz(0,198052;0,024839;1,281523)auf. IhrAnwendungsgewicht beträgt nur0,002691 und ihrwirkliches gesättigtesDelta0,032mm. Keine37mmKörperänderung undkeinSchutz-PASSaus einerfalschverstandenenRohanforderung. DasBeispiel zeigt außerdemGrenzenradialerFührung amangeschlossenenTorso.

## Technische Endtangentenreparatur und Archivgrenze

BeimNachprüfen wurdefestgestellt,dasszwarinnereStationenC1-Tangentenhatten,aberäußeresKonstanthalten anerstem/letztemKnoten einenAbleitungsknick zulassenkonnte. Implementierung in derselben einenAusgabedatei korrigiert: Endtangenten werden biszumfestenNull-Fade kurzlinearfortgesetzt. DieselbensechsZielprofile,keinezweiteStilvariante. AllevierzugehörigenBilder danach wirklichneugerendert und finalerneut angesehen/gehasht.

NumerischeTangentenprüfung anallenStationen: maximaleLinks-/Rechts-Differenz beiSchritt1e−5m0,008934,bei1e−6m0,0008935. MitzehnfachkleineremSchritt gehtdasResiduum entsprechendzurück; dasstützt denbeabsichtigtenC1-Guideübergang,keineAnatomie-/Ganzoberflächenfreigabe.

DerfrüheZwischenhash905dad27efe1fff831ea1096d1f8ed44fd354bf3f908256b4761b536dfefb059 ist überholt. DerReparaturlaufhattebereitsneu gespeichert,alsdasvollständigeArchivangefordert/ausgeführt wurde. Eswurdeversäumt,vorStartderReparatureinenvollständigenCheckpointanzulegen. AlteNative/JSON/ungepatchterSource sind deshalbnichtnachträglich alsOriginalbeleg verfügbar. EineHashguard verhinderte,dassderneueStandfalschalsalterkopiertwird. Untervalidation/archive/d120-pre-c1/ liegen nurklarhistorischeTeilbelege(zweiunersetzteAltbilder/SourceNahbild)und eineausdrücklichpostpatchbenannteSourcekopie sowieREADME/archive-limit.json. Kein vollständigesArchiv behauptet.

## Eigene finale Sichtprüfung

AllefinalenVollbilder undMatchedCloseups nachEndtangentenfix erneut selbst angesehen. Derseitliche/distaleVorderverlauf wirkt etwasruhiger undwenigeraufgesetzt alsD112. Dennochbleiben Schulter undOberarm imneutralenMaterialüberwiegendglatt alsgemeinsameMasse lesbar. EineüberzeugenderundeDeltoidkappe mitnatürlichverbundenen,längs differenziertenVorder-/Hintermuskelbäuchen desZielbilds istnichterreicht. DieGesamtwirkungbleibtweitgehenddiefrischeBasis. **FAIL_FORM_TARGET** bleibt.

DerhiergeschützteKleidungs-Kontrollstand istkeine neueShrinkwrap-/Dicken-/Bewegungsfreigabe. KeinAnatomie-PASS,keineSerienübertragung,keineweitereNative-Stilvariante. Root undunabhängigerKritiker beurteilen ausschließlichdasaktuelle finalgehashteSet.
