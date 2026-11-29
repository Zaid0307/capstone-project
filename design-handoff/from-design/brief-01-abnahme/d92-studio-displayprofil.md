# D92 · Konsistentes Studio-Displayprofil

28.11.2026. Tatsächlich hergestellt und wieder geöffnet: fitness-graphics/production-v13/animations/char_female_01_d92-studio-profile.blend. Produktionscheck: validation/d92-female-studio-profile.json; reproduzierbare Quelle source/render_d92_studio_profile.py.

Zwei echte600×900Front-/Rückenbilder liegen unter renders/d92-female-studio-profile/char_female_01_d92_front.png und char_female_01_d92_back.png. Root hat beide selbst angesehen. Gegenüber D89 ist die sehr helle Hautdarstellung gedämpft und die Form besser beurteilbar. Keine Muskelgeometrie hinzugefügt; Körperform bleibt nicht freigegeben.

Frisch in Blender gelesen: weiblicheD89Quelle nutzte Standard/None/Belichtung0/Gamma1. MännlicheD88Quelle nutzte AgX/MediumHighContrast/Belichtung-0.35/Gamma1. D92 setzt weiblich dieselben vier Displaywerte; Materialien bleiben unverändert. Lichter/Kamera entsprechen der D86/D89-Diagnose, damit die Darstellungsänderung ausdrücklich erkennbar bleibt.

Alle Mesh-Kontroll- und Shape-Key-Koordinaten einschließlich Keywerte nach Speichern/Wiederöffnen gegen den geladenen D89-Zustand identisch. EchterA01AActionkurvenhash erhalten. OriginalD89-Dateihash vor/nach unverändert. Dies ist keine neue Kollisions-/Bewegungs-/Anatomieprüfung.

D92 ist eine reine Darstellungsreferenz, kein zweiter kanonischer Geometriezweig. D93 baut die notwendige Outfitkontaktkorrektur auf D89 auf und übernimmt das dokumentierte Profil ausdrücklich. Keine Formverbesserung aus Farbmanagement ableiten.
