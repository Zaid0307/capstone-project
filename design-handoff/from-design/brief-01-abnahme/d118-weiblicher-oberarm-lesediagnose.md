# D118 · Nur-Lese-Diagnose der weiblichen Oberarmwölbung

29.11.2026. **READ_ONLY_DIAGNOSIS_NO_NEW_MODEL**. Keine neueNative,kein neuerBodykey,keineweitereSculptvariante undkeinRender gespeichert. Ausschließlich vorhandenenD112-Key in der geladenenSzene aus/an und seine fünf vorhandenen Beiträge temporär einzeln ausgewertet,danach Originaldaten/Wert inMemory wiederhergestellt. DerNativehash vor/nach ist identisch.

Quelle unter production-v13: characters/char_female_01/char_female_01_d112-upperarm-sculpt.blend,SHA256aac7b6a37ecbe95fce432fe2b0ab510e40b548f6690f5d2aca6f557bd890f3e7. TatsächlicherD112-Herstellungsquelltext source/build_d112_female_upperarm_sculpt.py ist imJSONmitHash referenziert. VollständigeMesswerte,Koordinaten undHüllkurven: validation/d118-female-upperarm-readonly-diagnosis.json.

D112-Formurteil vonLeitung,Hersteller undKritiker bleibt **FAIL_FORM_TARGET**. Normalsignale sind keineAnatomieprüfung.

## Tatsächliche Auswertung

44496Vertices am tatsächlich ausgewertetenRenderkörper nach dessen Armature-/Mask-/Subdivisionkette. Keyaus undKeyan besitzen identische Auswertungstopologie; rechteSeite maximaleWeltänderung0. Die fünf rekonstruierten Quellbeiträge summieren sich zumgespeichertenD112-Key mit maximal5,944e−8lokalemKoordinatenfehler. Das sichert die kausaleZuordnung derKomponenten; kein manuell angenommenerMuskelname wird dadurch anatomisch bestätigt.

Drei Längssektoren entlang der tatsächlichenRigachseH→E; Grenzen sind Messdefinitionen,keine Muskelgrenzen:

| Sektor relativ zuH | Ausgewertete Punkte | Größte tatsächliche Keyänderung | Größte Normalendrehung |
|---|---:|---:|---:|
| Schulter/proximal −45…65mm | 453 | 5,047mm | 8,20° |
| Armmitte65…150mm | 489 | 6,903mm | 9,71° |
| Auslauf150…223mm | 328 | 5,429mm | 11,14° |

EchteMaximalpunkte vor→nach in Weltmetern:

- Schulter: (0,231360;−0,043330;1,388517) → (0,234836;−0,045177;1,391674).
- Armmitte: (0,274474;−0,072399;1,250751) → (0,274497;−0,079301;1,250675).
- Auslauf: (0,285770;−0,074934;1,234057) → (0,285638;−0,080358;1,233862).

Die stärksteNormalendrehung11,14° liegt bei derAuslaufzone nahe (0,299585;−0,074018;1,231058). KeineBehauptung einer10Grad-Anatomiegrenze; derWert lokalisiert die tatsächlicheKrümmungsänderung.

## Welche Änderung erzeugt welchen Buckel?

DieKomponenten wurden am echten ausgewertetenKörper einzeln geprüft,nicht nur ihreCodeamplituden gelesen.

| VorhandenerD112-Beitrag | TatsächlicheWirkung | Zuordnung |
|---|---|---|
| cap | Proximal bis5,047mm, Normalenbis4,29° | Vergrößertdie bereits breite Schulterkappe, ohnealleinGliederung zuerzeugen. |
| transition | Armmitte bis3,268mm nachinnen, Normalenbis5,28° | VerstärktdenEinzug unterhalbderKappe; zusammenmitseparatenpositivenBäuchen entsteht ein stärkerabgesetzterÜbergang. |
| anterior | Armmitte6,903mm,Normalen8,58°;Auslauf5,429mm/11,14° | Hauptursachederneuen vorderenArmwölbung und ihrer kürzeren distalenAbnahme. |
| posterior | Armmitte6,374mm,Normalen5,84° | Vergrößert die hintereHülle in derMitte; istkeinNachweis getrennterTrizepsköpfe. |
| interspace | Armmitte1,912mmnachinnen,Normalen3,06° | Zusätzliche seitlicheEinziehung; ersetztkeine durchgehendeanatomischeFormführung. |

## Bestandsform versus neue Aufblähung

Gemessene diskreteHüllkurven: Punkte innerhalb±13mm umdieAchsstation und±0,45rad umFront/Außen/Hinten. Das sind diskreteRadius-/Projektionsextrema,keineexakte kontinuierlicheSchnittebene oderBildsilhouette. NahederArmwurzel können Brust-/Achselübergänge in dieMessauswahl gelangen; dort keine reineDeltoidzuordnung behaupten.

VordereHülle inMillimetern:

| Achsstation | Keyaus | Keyan |
|---|---:|---:|
| 85mm | 51,74 | 53,52 |
| 105mm | 50,75 | 56,91 |
| 125mm | 54,08 | 60,99 |
| 145mm | 56,82 | 62,32 |
| 165mm | 57,18 | 60,37 |
| 185mm | 56,78 | 57,84 |
| 205mm | 50,25 | 50,25 |

**Bestand:** SchonKeyaus besitzt nachderEinziehungbei85–105mm eine breite distaleVorderwölbung bisetwa165mm. DerunruhigeGrundverlauf ist deshalbnicht vollständigneu.

**Neu:** DasAnteriorfeld baut vorundüberdiesemBestandsvolumen auf. Zwischen85und105mm steigt seinHüllenbeitrag von1,78auf6,16mm; dasgrößtegesampelteVordervolumen verschiebtsich von165auf145mm und wächst auf62,32mm. Diese isolierteÜberlagerung erklärtdenneuenkompaktenBuckel wesentlichbesser alsdieBehauptung,dergesamteArm sei einfachzuflach gewesen.

Außen vergrößertD112 dieKappe bei−15/5/25mm um4,51/4,34/3,90mm undzieht bei65/85/105mm um0,55/1,32/0,57mm ein. Hinten entstehen neueBeiträge vonetwa5–6mm bei85–145mm. SeparatepositiveBäuche plusseparateEinzüge haben damitmehrere konkurrierendeLängsmaxima/Übergänge,keine gemeinsameOberflächenführung.

## Ein kleiner gemeinsamer Modellierungsplan

1. Für die nächsteProbe D112ausschalten und aufderfrischenD96B-Form arbeiten; keine weiterenAmplitudevarianten addieren. EinegemeinsameH→E-Führung verwenden: H=(0,186059;−0,019655;1,347933),E=(0,355495;−0,017092;1,162907),Achse=(0,675319;0,010216;−0,737455). Das sind echteRigkoordinaten,keinebestätigtenmedizinischenGelenkzentren.
2. Entlangdieser einenFührung wenigegekoppelteQuerschnittsstationen führen;Front-,Außen- undRückenkontur sindTeiledesselbenQuerschnitts. StattfünfaddierterLobes die kompletteLängsoberfläche mitgemeinsamenTangenten/C1-Übergängen formen. Die schonvorhandene distaleVorderwölbung ausdrücklich mitgestalten, nicht zusätzlicheBäuche darüberlegen. Außenkappe mitlangemfließendemAuslauf,einlängsgerichteterVorderverlauf und einabgestimmterHinterverlauf;keineeingeschnitteneNegativrille.
3. Koordinatenstationen fürdiese gemeinsameFührung (nurGuidepositionen,nichtMuskelzentren): t=5mm:C=(0,189435;−0,019604;1,344246);45mm:(0,216448;−0,019195;1,314747);85mm:(0,243461;−0,018787;1,285249);125mm:(0,270474;−0,018378;1,255751);165mm:(0,297486;−0,017969;1,226253);205mm:(0,324499;−0,017561;1,196755). Übergang bis223mm ohneDelta auslaufenlassen,Ellbogen/Hand/Rechtsseite/UV/Gewichte/Rig schützen. DieZielradien erstan tatsächlichenSchnittkurven/Referenz undgemeinsamerTangente bestimmen;diegesampeltenMaxima hier sind keinefertigeAnatomievorlage.

Danach genau einebegrenzte OriginalBodykey-Probe mitdenselbenVollkameras undMatchedCloseup prüfen. Nicht nurmaxDelta,sondern wirklicheLängsprofile/Normalsprünge und sichtbareorganischeÜbergänge beurteilen. KeineAnatomie-,Bewegungs-,Kontakt-,Outfit- oderNutzerfreigabe durchdieseDiagnose.
