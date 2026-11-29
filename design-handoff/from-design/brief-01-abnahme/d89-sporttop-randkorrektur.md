# D89 · Lokale Sporttop-Randkorrektur

Abschluss28.11.2026. **Begrenzte statische Randverbesserung bestätigt**, keine Gesamt-Outfit-, Figuren-, Anatomie- oder Bewegungsfreigabe. Root und unabhängiger Kritiker haben beide realen Bilder ebenfalls angesehen. D86-Körperform bleibt FAIL_FORM_TARGET.

## Lieferung

Pfade relativ zu fitness-graphics/production-v13/:

- Quelle animations/char_female_01_d86-unified-working-base.blend unverändert, SHA2569c0b272a862ed52c6fbc3dadc59097edd09be8f0085a6f5b1e1cc6daabc93fb1.
- Neue editierbare Native animations/char_female_01_d89-top-boundary-candidate.blend, SHA256982caea59639186da9fbf803c53cfe6e55c0e42893373e0f325c86af3652e351.
- Diagnose source/diagnose_d89_top_boundary.py; Herstellung source/build_d89_top_boundary.py.
- Technischer Bericht validation/d89-top-boundary-candidate.json.
- Vergleichbare vollständige bekleidete Front/Rücken600×900 unter renders/d89-top-boundary-candidate/char_female_01_d89_front.png und char_female_01_d89_back.png. FrontSHA0f3de2c42e3716524b9c5547842c1998aaf1af7284cf64657b81b1791e62e6a2; RückenSHA391d9cdb68b0f891e52c2eec309dd07fc60681e76e0ae088275beb49dc4dfb5b.

## Ursache tatsächlich isoliert

Die vorhandenen Hals-/Armlochränder sind bereits im Kontrollmesh zickzack: Hals40Punkte,max108Grad lokale Richtungsänderung; Armlöcherje28Punkte,max106Grad. RestArmature verändert das nicht. Subdivision1 reduziert die größten Richtungswechsel nur auf52–54Grad. Shrinkwrap verändert den Halsrand praktisch nicht und ist hier nicht die primäre Zackenursache. Unterbrustsaum war bereits deutlich glatter.

## Gezielte Bearbeitung

Nur drei Hals-/Armlochloops geglättet, sechsTaubin-Paare mit0,5/-0,53; unmittelbare benachbarte Innenreihe mit45ProzentDelta nachgeführt. Neuer editierbarer ShapeKey D89_smooth_neck_armhole_boundaries.148Kontrollpunkte über0,01mm geändert, maximaleWeltverschiebung18,115mm. SaumDelta0. Kein neuer Schnitt, keine Körper-/Rig-/UV-/Gewichts-/Material-/Actionänderung. Quelldatei erhalten.

Native erneut geöffnet: erfasste Basis/Topologie/UV/Gruppen/Gewichte/Matrizen/Modifier/Materialien allerMeshes erhalten. Körper und übrigeMeshes behalten ihre Keys; amSporttop nur neuerRandkey. A01A-Action1630Kurven/Frame1–49 mitHashcfb37f160d95230adfe864bcfedaa2f4ac41c9f95dacc4cedca6c06fb8a813f2 unverändert.

Am ausgewerteten Rand vorSolidify fallen die größtenRichtungswechsel amHals von51,55auf20,48Grad, anArmlöchern von53,78auf16,37Grad; keineRandwinkel mehr über30Grad. Saumstatistik unverändert. Günstige statische Mittelflächenprobe1580ausgewerteterVertices vorSolidify: kleinster signierterNearestTriangle-Abstand2,208mm,0Werteunter-0,5mm. Das ist kein Vollflächen-/Dicken-/Bewegungskollisionsbeleg.

## Sichtprüfung und Grenzen

Beide tatsächlichen Bilder selbst angesehen: große D86-Zacken amAusschnitt und denTrägern deutlich beruhigt. Outfitidentität,Abdeckung,Unterbrustsaum und ganzeFigur bleiben erkennbar erhalten. Kleinere Schulter-/Nackenansätze sind in dieserVollkörpergröße nur eingeschränkt beurteilbar. DieKörpermuskulatur bleibt zu glatt; Haar-/Schuhform separat offen. WeißesHautlicht begrenzt feineVolumenbeurteilung. Keine dunklenLinien alsMuskelersatz hinzugefügt.

D91 folgt: seitlicheRestansicht und eine kritische vorhandeneA01A-Phase mit tatsächlichemSolidifyMesh/Abstandsprobe; keine neueÜbungsserie. SavedNative behält die echteAction, beideD89Diagnosebilder sind transientRest. HistorischeKontaktzahlen werden nicht übernommen.
