# D93 · Lokalisierte Kleidungsdiagnose, durch neuen Figurenweg beendet

28.11.2026. Ausschließlich Diagnose, **keineD93Native und keineD93Korrekturbilder erzeugt**. Neue verbindliche Boardentscheidung 2026-11-27-d78-nutzerentscheidung-figurenweg.md verlangt frischeMPFB-Basen; deshalb kein weiterer Altquellen-Reparaturzweig. D89/D91 bleiben technische Fehlerreferenzen.

Echte Quelle animations/char_female_01_d89-top-boundary-candidate.blend unter production-v13 unverändert. Diagnose JSON validation/d93-top-local-contact-diagnosis.json und validation/d93-top-control-influences.json; Skripte source/diagnose_d93_top_contact.py und source/diagnose_d93_control_influences.py. Alle temporärenEinflussgruppen nur inMemory; nichts anNative gespeichert.

Renderhaut und Fittingreferenz besitzen beide HelperMaske und liefern an denbeprobtenTopregionen gleicheAbstände. AuffälligeNächstflächen gehören nach tatsächlich interpoliertenGruppen zu upperarm01/02 links/rechts, nicht zuJointCubes. Helperartefakt als Ursache hier widerlegt.

Frame1: vorShrinkwrap min−12,684mm/38negativeVertices unter−0,5mm; nachShrinkwrap min−2,056mm/4; nachSolidify min−14,820mm/12. Frame13 nachShrinkwrap−0,093mm/0unter−0,5mm, nachSolidify−9,781mm/2. Frame25 nachShrinkwrap undSolidify+1,352mm/0. Rest nachShrinkwrap undSolidify+2,208mm/0. ExakteWeltdreiecke, kein Vollflächen-/Innen-Außen-Nachweis.

TatsächlichesSolidify: Dicke0,8mm,Offset1,evenOffsetFalse,qualityNormalsFalse. Darum bedeutet−14,8mmSignedNearestNormal ausdrücklich NICHT14,8mmDickenverschiebung: Nächstfläche/Normalenzeichen können imengenAchselraum wechseln. Keinepauschale15mmAufpolsterung durchgeführt.

TemporäreOneHot-Kontrollgruppen ordnen die kritischenausgewertetenPunkte zu:578←Source83/85,981←297/299; weitere negativePunkte stammen u.a.93/109,308/326 undArmloch-Seiten48/49/96/97 bzw258/259/311/312. Einige untere/lateraleTopkontrollpunkte tragen erheblicheOberarmgewichte trotzTorsoseitenlage. Das wäre eine begründete lokaleWeight-/Armloch-Folgediagnose, wurde aber durch die neueBasisentscheidung vor tatsächlicherKorrektur gestoppt.

Keine neueKontakt-/Outfit-/Körperfreigabe. FürD96mitnehmen: frischesTop benötigt bewussteThorax-/Armlochgewichte, saubereKontrollränder und getrenntePrüfung derausgewertetenDickenoberfläche inRest/Bewegung. AltebestehendeKleidung nicht als automatischpassenddeklarieren. D96frischeweiblicheMPFBQuelle ist der nächsteProduktionsschritt.
