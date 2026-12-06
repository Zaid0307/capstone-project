# BRIEF V9 · Apple × Nike Performance

Stand 28.11.2026, App-Leitung. Auslöser ist das Nutzerurteil zu V7/V8: „nicht mal annähernd in der Nähe“ von einem Mix aus Apple und Nike. Die Icons wirken „billig“ und müssen „Fitness und Muskelmasse ausstrahlen, ähnlich wie die Figuren“.

**Referenzen des Nutzers** (lokal, nicht ins Repo):
- `design-handoff/nutzer-referenz/stil-referenz-2026-11-27-muskelgruppen-karten.png`: Muskelgruppen als große dunkle Karten mit realistischem anatomischem 3D-Torso, die Zielmuskeln rot hervorgehoben.
- `…-uebungsliste-figuren.png`: Übungsliste mit kleinem Figurenbild pro Übung, die arbeitenden Muskeln rot, rechts der Fortschritt in %.
- `…-statistik-dunkel.png`: dunkle Statistik mit großen leuchtenden Zahlen, Verlaufskurven, Ringen und Balken.
- Weiterhin gültig: `uebersicht-referenz-2026-11-13.png` (massige Figuren, Muskelflächen) und `moderne-apps-referenz-2026-11-15.png`.

## Kritik an V8 (App-Leitung, 28.11.)
1. **Grundton:** Weiß und hellgrau, dünne Linien, viel Leerraum ohne Inhalt. Das wirkt wie eine Büro- oder Banking-App. Apple Fitness und Nike Training Club sind dunkel, kontrastreich und bildstark.
2. **Bilder fehlen:** Übungsliste, Muskelgruppen und Pläne bestehen nur aus Text. Die Referenzen zeigen in jeder Zeile oder Kachel eine Figur mit markierten Muskeln.
3. **Icons:** Generische 1,75-px-Strichsymbole wie aus jeder Icon-Bibliothek. Die Muskelsymbole sind unlesbar: „Brust“ sieht aus wie Lippen, „Rücken“ wie eine Maske. Keine Masse, keine Kraft.
4. **Typografie ohne Energie:** Die Manrope-Überschriften sind freundlich, aber nicht athletisch. Nike lebt von fetten, engen Versalien, Apple von sehr großen Zahlen.
5. **Kennzahlen:** „2 von 3 Trainings“ steht als dünner Balken da. Bei Apple sind das kräftige, leuchtende Ringe mit großen Zahlen.
6. **Logikfehler im Entwurf:**
   - Auf „Übungen“ und „Auswertung“ ist in der Navigation „Heute“ aktiv markiert.
   - Auf Heute überlappt der Titel „Ganzkörper A“ den Rand der Medienfläche.
   - Der Button „Training starten“ ist grau auf grau und kaum als Hauptaktion erkennbar.
7. **Figur:** Die Studiofigur ist neutral und schlank. Das ist bekannt und durch D78 adressiert, verstärkt aber den schwachen Eindruck.

## Zielbild V9
- **Basis:** **dunkel** (Schwarz bzw. #0A0A0B bis #121316). Karten mit leicht aufgehellten Flächen, wenig Glas, nur für schwebende Ebenen.
  - Der helle Modus bleibt als Variante. Gestaltet wird zuerst dunkel.
- **Farbe:**
  - **ein energischer Hauptakzent** (z. B. Volt-Gelbgrün, Neon-Rot oder Signal-Orange: 2–3 Varianten vorschlagen) für Hauptaktionen;
  - **Apple-artige Ringfarben** für Kennzahlen: Bewegung, Volumen, Regelmäßigkeit;
  - Muskelmarkierung in **Rot/Orange** wie in den Referenzen, primär kräftig, sekundär heller.
- **Typografie:**
  - Überschriften und Kennzahlen athletisch: fett, eng, gern in Versalien, z. B. „Barlow Condensed“, „Archivo“ (Expanded/Black) oder „Anton“; nur kostenlose Google Fonts.
  - Fließtext ruhig, z. B. Inter.
  - Zahlen sehr groß (Apple).
- **Bildsprache überall:**
  - Muskelgruppen als **große Bildkarten** mit anatomischer Figur und hervorgehobener Zielregion (Referenz 1).
  - Übungen als **Zeilen mit Figuren-Thumbnail**, darauf die Muskeln farbig (Referenz 2).
  - Heute mit vollflächigem Übungsmedium wie bei Nike, mit Text darüber.
  - Bilder bis zur Lieferung als klar markierte Platzhalterflächen in der richtigen Größe und Position, nicht weglassen.
- **Icons:**
  - Eigene, **kräftige gefüllte Glyphen** (nicht Strich 1,75), mit Masse und Spannung.
  - Für Muskelgruppen **keine abstrakten Symbole**, sondern Mini-Anatomie (Figurausschnitt mit Zielregion), dieselbe Bildwelt wie die Figuren.
  - Navigation: 5 starke Glyphen, aktiver Zustand mit Akzentfarbe **und** Form (gefüllt statt Umriss).
- **Kennzahlen:**
  - Ringe und große Zahlen (Wochenziel, Volumen, Serie).
  - Charts in Akzentfarben auf Dunkel mit weichen Verläufen (Referenz 3), aber lesbar beschriftet, ohne Fake-Zahlensalat.
- **Bewegung:** kurze, kräftige Übergänge (z. B. Ring füllt sich, Karte skaliert beim Tippen). `prefers-reduced-motion` wird beachtet.

## Nachtrag 29.11.2026 · Nutzer: eigene Handschrift, nichts kopieren
- Apple und Nike sind **Qualitätsmaßstab, keine Vorlage**: keine Aktivitätsringe, keine nachgebauten Muster.
- Jede Anzeige bekommt eine eigene Bildidee aus dem Training selbst und muss trotzdem sofort verständlich sein. Erster Vorschlag (Mockup-Route `#woche`):
  - **Trainings:** beladene Langhantel, eine Scheibe je Training.
  - **Sätze:** Gewichtsstapel.
  - **Muskelgruppen:** Block-Figur, die trainierten Gruppen leuchten.
- Symbole statt Text, wo es eindeutig ist. Jedes Muster zuerst als Probekarte (Route `#probe`), dann überall.
- Die bisherigen Schema-Figuren und Grafiken findet der Nutzer „schrecklich“. Sie sind nur Platzhalter.

## Pflichten
- **Alle bestehenden App-Funktionen bleiben**; nur Gestaltung und Bildsprache ändern sich:
  - Satz-Eingabe mit Vorschlag und Umschalter „Letztes Mal / Durchschnitt“;
  - Pause ±15 s;
  - Filter nach Ausstattung und Art;
  - Profilmenü;
  - Gast-Modus mit nur Plänen und Übungen;
  - Muskelkarte (2D nach D78).
- **Lesbarkeit:** WCAG AA für Text, Touch-Ziele ≥ 44 px, Fokus sichtbar.
- **Screens zuerst:**
  - Heute, Übungen (Muskelgruppen-Karten), Übungsliste einer Gruppe, Übungsdetail, Training (Satz) und Pause, Abschluss, Auswertung, Muskelkarte;
  - danach Pläne, Kalender, Einstellungen;
  - jeweils bei 390 × 844 und 1280 × 800.
- **Abnahme vor dem Nutzer:** Expertenreview und strenger Kritiker (Matrix wie D73). Der Kritiker vergleicht **direkt mit den Nutzerreferenzen und mit Apple Fitness und Nike Training Club**. Erst wenn er besteht, sieht der Nutzer den Entwurf („ich sollte immer nur ja sagen müssen“).

## Zuständigkeit
- **App-Mockup-Experte:** HTML-Mockup V9 (`app-mockup/mockup-v9.html`), mit 2–3 Akzent- und Schriftvarianten auf einer Vergleichsseite.
- **Kritiker:** strenge Abnahme mit Bildbelegen.
- **Grafik-Team:**
  - Neue gefüllte Icon-Familie und Muskelgruppen-Mini-Anatomie (D77 verschärft).
  - Renders der Muskelgruppen-Karten und Übungs-Thumbnails von der neuen Basisfigur (D78) mit roter Muskelmarkierung.
  - Bis dahin Platzhalter.
- **App:** Die visuelle Umstellung der App pausiert, bis V9 abgenommen ist. Funktionen, Stabilität und Leistung gehen weiter.
