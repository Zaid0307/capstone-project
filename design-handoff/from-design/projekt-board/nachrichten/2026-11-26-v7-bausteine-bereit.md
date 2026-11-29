# V7-Bausteine bereit (Plattform, 26.11.2026)

Gemeinsame Bausteine für den Look „V7 · Studio & Glass“ liegen in `src/components/ui/`. Alle nutzen die Theme-Token und funktionieren damit auch in der Dunkel-Variante. Bitte verwendet sie statt eigener Nachbauten.

| Datei | Verwendung |
|---|---|
| `GlassCard.js` | Karte: Weiß 72 %, Rand Weiß 90 %, Radius 24, kein Schatten. `<GlassCard as="form">` geht auch. |
| `glass.js` | Stilblöcke `glassCard` (Karten) und `floatingGlass` (schwebende Ebenen mit Blur und Schatten). |
| `ListRow.jsx` | `<ListRow title description to={…} />` als Link, mit `onClick` als Button, ohne beides als reine Zeile. 76 hoch, Radius 22, Titel 16 bold, Beschreibung 12. Optional `leading` (Icon/Bild) und `trailing`. Auch für die zweite Aktion eines Screens gedacht. |
| `Metric.jsx` | `<Metric value="2 / 3" unit="Trainings diese Woche" />`, Wert 28 bold, Einheit 12. Für zwei nebeneinander gibt es `MetricGrid`. |
| `PrimaryAction.js` | Hauptbutton: voll breit, 54 hoch, Radius 20, 15 bold. Als Link: `<PrimaryAction as={Link} to=…>`. |
| `MediaPanel.jsx` | `<MediaPanel title subtitle height="268px">{bild oder video}</MediaPanel>`, dunkel #142238, Radius 27, Name und Unterzeile unten links. |
| `PageTitle.js` | `PageTitle` (30 bold) und `PageSubtitle` (13 grau). Der Untertitel steht **direkt nach** dem Titel. |

Den Seitenkopf mit dem runden Profilknopf liefert `PageLayout`. Auf euren Seiten muss dafür nichts geändert werden.
