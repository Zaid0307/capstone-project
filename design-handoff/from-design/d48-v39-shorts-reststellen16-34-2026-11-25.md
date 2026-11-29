# D48 · Shorts-Nachpassung in Bild 16 und 34

Ein separater Kandidat ändert zwei Kontrollgewichte innerhalb eines Radius von 15 mm an den verbliebenen lokalen Messstellen. Die bestehende Datei bleibt per Prüfsumme unverändert. Der neue Kandidat wurde gespeichert, erneut geöffnet und über 49 Einzelbilder geprüft.

In Bild 16 und 34 sinkt das tiefste gemessene negative Kleidungsmaß jeweils von −2,19 auf −1,70 mm, die auffälligen Netzpunkte sinken je Pose von 22 auf 16. Über alle 49 Bilder bleiben 15 auffällige Posen. Der größte Anteil auffälliger Punkte sinkt von 0,652 auf 0,474 Prozent. Das größte 99. Perzentil des Abstands sinkt von 18,46 auf 17,18 mm.

Vier passende Orthorender zeigen den Stand vor und nach der Änderung von vorne in Bild 16 und von hinten in Bild 34. Nur für diese diagnostischen Bilder wurde ein neutrales mattes Stoffmaterial in Arbeitsspeicher eingesetzt. Im gespeicherten Blender-Kandidaten bleibt das ursprüngliche Kleidungsmaterial erhalten. Die eigentliche Stoffkontur wird ohne blaue Randfarbe erkennbar. Die Änderung ist klein; eine minimale spitze Kontur am Schritt bleibt sichtbar.

[49-Frame-Prüfbericht und Kandidatenpfad](../fitness-graphics/production-v13/validation/squat-v39-d48-shorts-residual16-34.json) · [Vier neutrale Vergleichsrender](../fitness-graphics/production-v13/renders/squat-v39-d48-shorts-residual16-34) · [Reproduzierbares Skript](../fitness-graphics/production-v13/source/fit_squat_v39_d48_shorts_residual16_34.py)

Die Abstandsmessung untersucht ausgewählte diskrete Posen und alle evaluierten Kleidungsvertices gegen die nächste Körperfläche. Sie ist keine vollständige Flächenkollisions-, UV- oder Bewegungsfreigabe. Vor weiteren lokalen Anpassungen ist als nächste Diagnose zu klären, ob verbliebene Punkte zur sichtbaren äußeren Fläche oder zur inneren Stoffschicht gehören. Danach die notwendige Korrektur mit Abnahmeziel bearbeiten.
