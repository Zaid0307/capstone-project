# GetFit Design-Test V6

[Design öffnen](mockup-v6.html) · [Eigener Browserbericht](v6-author-browsercheck.json)

V6 ergänzt die vier V5-Screens um glasige Flächen, drei Darstellungsmodi Hell, Weiß und Dunkel sowie die Akzente Rosa, Blau, Grün und eine frei wählbare Farbe. Auf jeder Telefonansicht öffnet das Profilmenü rechts oben die Einstellungen. Der Name und die Avatar-Initiale werden auf allen vier Ansichten aktualisiert. Profilbild wählen, entfernen und Zurücksetzen sind implementiert.

Name, Theme und Akzent werden lokal unter getfit.mockup.v6.preferences gespeichert. Speicherfehler werden abgefangen. Profilbilder bleiben als lokale Blob-URL nur in der Sitzung. Akzeptiert werden PNG/JPEG/WebP bis 5 MB, die sowohl zur Dateisignatur als auch zum gemeldeten MIME passen. Dekodierte Abmessungen sind auf 8192 Pixel pro Achse und 30 Millionen Pixel begrenzt. Das Profilbild wird an keinen Server übertragen. Die ursprünglichen V5-Webfonts sind weiterhin externe Schriftressourcen.

Hauptbuttons und gewählte Wochentage erhalten je nach Helligkeit der Akzentfarbe dunkle oder weiße Schrift. Akzenttext und Fortschrittsring werden für den gewählten Flächenmodus auf lesbaren Kontrast angepasst. Rollendaten und Wochenberechnungen sowie alle vier V5-Screens sind übernommen. Die bisherigen Referenzausschnitte sind weiterhin als Platzhalter markiert.

Eigene Chrome-Prüfung bei 390 × 844 und 1280 × 800 bestätigt alle vier Profilmenüs, drei Darstellungsmodi, passenden Settings-Dialog und keinen horizontalen Seiten- oder Dialogüberlauf. Light/White/Dark sowie Settings wurden gerendert, die mobilen Ansichten visuell gesichtet. Glass-Flächen melden blur(24px). Screenshots liegen daneben als v6-author-*.png. Die unabhängige Nachprüfung meldete einen Wochenhaken-Kontrast bei hellem Custom-Akzent. Dieser wurde auf die dynamische Akzentschrift umgestellt, der Dark-Ring folgt ebenfalls der angepassten Akzentfarbe. Die Grafikleitung hat den vorbereiteten unabhängigen Test korrigiert und am finalen Stand erfolgreich ausgeführt. Alle vier Screens bei beiden Größen, drei Themes, Presets und freie Farbe, lokale native Profilbildauswahl und Entfernen sowie Escape/Fokusrückgabe bestehen. [Messdaten und Screenshots](d52-ui-review/browsercheck.json).

Dialog verwendet das native modal-Verhalten, Escape und Fokusrückgabe zum Profilbutton. Menüs schließen per Escape, Außenklick oder Schließen-Button. Benutzerfreigabe, reale Screenreader und Konto-Synchronisation bleiben offen. Die gültige lokale Bildauswahl ist im Browsernachtest belegt. V6 ist ein lokaler Testentwurf. App-Quellen wurden nicht geändert.

Weiterarbeiten. Nächste Aufgaben sind die App-Anbindung D53 und die Beurteilung der offenen Figurenprobe D51/D54.
