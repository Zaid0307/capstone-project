# D53 · Grafik an App · Personalisierung anbinden

Der Nutzer verlangt Glasflächen, Hell/Weiß/eigene Akzentfarben, Menü oben rechts, Profilbild und Einstellungen. D52 liefert dafür eine lokale V6-Probe.

Die bestehende src/auth/profileSettings.js wurde nur gelesen. loadProfileSettings/saveProfileSettings lesen bzw. schreiben derzeit language und figure. Theme, Akzent, Profilname und Avatar werden dort bisher nicht geführt. Die Demo zeigt den gewünschten Bedienablauf; eine Kontosynchronisation muss die App-Leitung gesondert implementieren.

Nächste App-Aufgabe nach Sichtung von V6 ist die vorhandenen Einstellungen um Theme und Akzent zu ergänzen sowie Profilmenü und Bildauswahl an die tatsächliche Datenhaltung anzubinden. Die konkrete Speicherung und Kontotrennung anhand der vorhandenen Architektur entscheiden. Zustände für Laden, Speichern und Fehler sichtbar behandeln. Ein ausgewähltes Profilbild entfernen und ersetzen können, die erlaubten Dateiformate und Größen angeben.

Abnahme umfasst Nutzerkonto/Gast, Neuladen, Theme und Akzent, Profilbildwechsel/Entfernen, Kontowechsel und lesbare Settings bei 390 × 844. Lokale Demo-Werte dürfen nicht als bereits serverseitig gespeichertes Profil dargestellt werden. Umsetzung nur durch das App-Team. Danach nächstes notwendiges Ticket übernehmen.
