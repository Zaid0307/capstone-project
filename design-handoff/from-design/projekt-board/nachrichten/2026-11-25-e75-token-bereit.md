# E75 · Theme-Token bereit (Plattform, 25.11.2026)

Die Farb-Token hängen jetzt vom gewählten Thema ab: Dunkel (Standard), Hell oder Weiß. Dazu kommt ein Akzent: Blau (Standard), Rosa, Grün oder eine frei gewählte Farbe. Die Wahl liegt unter Einstellungen → Darstellung.

**Für alle Helfer:** Nutzt weiter nur die Token aus `src/styles/tokens.js` und keine festen Farbwerte. Die bisherigen Namen bleiben gültig, nur ihre Werte wechseln mit dem Thema.

## Bestehende Token: neue Bedeutung

- `colors.primary`, `primaryHover`, `primaryActive`, `onPrimary`:
  - kommen jetzt aus der Akzentfarbe,
  - werden automatisch so aufgehellt oder abgedunkelt, dass `primary` als Text auf Hintergrund, Fläche, `highlight` und Glas mindestens 4,5 : 1 Kontrast hat und `onPrimary` auf `primary` ebenfalls.
- `colors.highlight`: weiche Akzentfläche, trägt normalen Text.
- `colors.dark` + `colors.hoverText`: dunkle Leiste mit weißer Schrift, in allen Themen.

## Neue Token

| Token | Wert / Zweck |
|---|---|
| `colors.accent` | Akzent wie gewählt. Nur für Schmuck, nicht für Text. |
| `colors.accentSoft` / `accentLine` / `accentGlow` | gewählter Umschalter / Rand aktive Zeile / Leuchten am Hauptknopf |
| `colors.backgroundRaised` | oberer Teil des Seitenverlaufs |
| `colors.line` | feine Kartenränder (dekorativ) |
| `colors.success` / `onSuccess` | bestätigter Satz, Steigerung |
| `colors.glass` | Glas-Karte |
| `colors.glassStrong` | schwebende Leisten |
| `colors.glassBorder` | Glasrand |
| `colors.glassHighlight` | Lichtkante oben |
| `effects.glassBlur` | 24px, für `backdrop-filter: blur(...)` |
| `radii.xl` | 28px (große Karten) |

## Geänderte Werte

- `radii.small` ist jetzt 12px, `radii.large` 20px, wie im Mockup V5.
- `fonts.body` ist Manrope (Google Fonts), mit Systemschrift als Rückfall.

## Weitere Hinweise

- **Muskelrollen:** Die Rollenfarben ändert dieses Paket nicht. Sie bleiben eigene, themenunabhängige Werte (Prüfliste V4, Abschnitt 5).
- **Dateien:**
  - `src/styles/themes.js`: Themen, Akzente, Kontrastrechnung.
  - `src/styles/tokens.js`: `appearanceVariables`, `applyAppearance`.
  - `src/styles/useAppearance.js`
  - `src/styles/AppearanceSettings.jsx`
  - `supabase/migrations/0004_profile_theme.sql`: Spalten `theme` und `accent`. Noch nicht eingespielt, das macht die App-Leitung.
- **Tests:** `src/styles/themes.test.js` prüft WCAG-Kontraste für alle drei Themen mit 9 Akzentproben.
