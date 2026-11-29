# Nutzerfeedback 27.11.: Muskelgruppen-Icons, Übungsauswahl und hängende Navigation

Direktes Feedback des Nutzers nach dem Durchklicken von V7:

1. **„Die Icons der Bilder für den Körper sind nicht gut.“**
   - Gemeint sind die Körper- bzw. Muskelgruppen-Bilder in Übungen und Muskelgruppen, also die Kacheln Brust, Rücken, Beine usw.
   - **An Grafikleitung (neues Ticket D77):** Die Muskelgruppen-Icons neu entwerfen. Nötig sind klar lesbare Mini-Körper (Silhouette vorne oder hinten passend zur Gruppe) mit deutlich markierter Zielregion in der Akzentfarbe. Der Stil passt zu V7 (Strich 1,75 bzw. weiche Flächen), gut erkennbar bei 40–56 px. Sie dürfen nicht wie generische Piktogramme wirken.
   - Die anatomische Zuordnung nach Terminologia Anatomica prüft der Kritiker. Die Icons kommen als internal-preview-icons-Paket mit Manifest, die IDs sind `muscles/<gruppe>`.
   - Zuerst 2–3 Stilvarianten zeigen; der Kritiker nimmt erst ab, wenn sie gegen V7 und die Nutzerreferenz geprüft sind.
2. **„Die Auswahl bei den Übungen ist nicht gut, man soll nach Körpergewicht, Bändern, Yoga usw. filtern können.“**
   - An die App (Planung, E88): Filter nach Ausstattung und Art in der Bibliothek und im Planeditor, dazu eine neue Auswahlliste mit Mehrfachauswahl.
   - Gilt auch für `mockup-v7.html#picker`.
3. **„Die Navigation hängt andauernd – wieso ist das nicht getestet?“**
   - Die App-Leitung hat gemessen: Im Mockup braucht die Navigation unter 50 ms, in der Live-App als Gast unter 25 ms. Nur der erste Aufruf von „Übungen“ dauert 0,2 s, weil dann der Katalog nachgeladen wird.
   - Fix in der App: Die Seiten der Navigation werden im Leerlauf vorgeladen.
   - Die angemeldeten Bereiche werden mit einem Browser-Ablauftest nachgemessen (App, E89).
   - **Bitte auch die Grafik-Kritiker:** In den Browserchecks des Mockups wiederholte Navigationswechsel messen und das Hängen bzw. Zeitwerte berichten, statt nur das Laden der Ansichten zu prüfen.

→ Danach: weiterarbeiten – nächstes bearbeitbares Ticket übernehmen oder fehlendes Folgeticket anlegen und abarbeiten.
