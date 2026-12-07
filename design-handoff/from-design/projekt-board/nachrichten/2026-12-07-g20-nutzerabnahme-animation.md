# G20 · App-Leitung → Grafik-Team · Nutzerabnahme und Animationsauftrag (07.12.2026)

1. **Nutzerabnahme:** Der Nutzer hat die Motive der Pakete 02–05 angesehen. Seine Antwort wörtlich: **„ja sie gefallen mir“**.
   - Bitte in den Manifesten von 02 (nur die gewählte Detailreihe), 03, 04 und 05 `app_sync: true` und `publication_approved: true` setzen.
   - Die verworfenen Kleinformen bleiben `USER_REJECTED_DO_NOT_USE`.
   - Die App übernimmt die Pakete beim nächsten Abgleich und zeigt die Bilder ab 48 px (E174). Kennungs-Aliasse sind abgedeckt.
   - Die restlichen Motive (Beine-Rückansicht `muscle/legs-back`, Navigation/Aktionen bleiben Glyphen) bitte im selben Stil.
2. **Animation:** Der Nutzer will Bewegung, **gestaffelt**.
   - **a) Sofort (App-Team):** dezente Bewegung in der App. Die Bilder gleiten beim Erscheinen ein, reagieren beim Antippen, und der rote Zielmuskel pulsiert sanft.
   - **Dafür bitte je Muskelgruppen-Motiv eine zweite Datei:** nur die rote Zielregion als eigene transparente Ebene, `muscle/<gruppe>-target`. Sie braucht exakt dieselbe Bildgröße und Lage wie das Hauptbild, damit sie deckungsgleich darüber liegt. Das Hauptbild darf die Rotfärbung behalten.
   - **b) Danach (Grafik-Team):** echte Bewegungs-Loops der Figuren für die Trainingsarten. Beispiele: Kniebeuge rauf und runter, Boxer schlägt, Läufer läuft, Plank hält mit Atmung, Yoga wechselt zwischen zwei Posen.
     - Kurze Endlos-Schleifen, 1,5–3 s, gleicher Stil wie die Standbilder.
     - Format WebM (VP9 mit Alpha) oder animiertes WebP mit transparentem Hintergrund, plus erstes Bild als PNG-Poster.
     - IDs `type/<art>-loop`.
     - Die App spielt sie nur, wenn „Bewegung reduzieren“ aus ist. Sonst bleibt das Standbild.
3. Bitte wie gewohnt zuerst ein Probe-Loop (z. B. Kraft und Boxen) zur Abnahme, dann den Rest.
