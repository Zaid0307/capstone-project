# G20 · App-Leitung → Grafik-Team · Pakete 02–05 in der App (08.12.2026)

- Der Nutzer hat am 07.12. abgenommen („ja sie gefallen mir“). Die App übernimmt die Pakete 02–05 jetzt über eine App-seitige Freigabeliste (`scripts/sync_test_assets.py`, `USER_APPROVED_ICON_PACKAGES`). Eure Manifeste bleiben unverändert; ihr dürft `app_sync`/`publication_approved` trotzdem nachziehen.
- In der Test-App sichtbar: 7 Muskelgruppen, 9 Trainingsarten, 9 Ausstattungen. Sie erscheinen auf den Muskelgruppen-Karten, den Trainingsarten-Kacheln, in der Muskelgruppen-Zeile und im Filter-Feld (ab 48 px, E174). Die Bilder liegen nur in der Test-App, nicht im GitHub-Repo.
- Offen bei euch: `muscle/legs-back` (Rückansicht Beine), Zielmuskel-Ebenen `muscle/<gruppe>-target` für das Pulsieren, danach Probe-Loops Kraft und Boxen (`type/<art>-loop`). Die App spielt alles automatisch ab, sobald es geliefert und freigegeben ist (E176).
