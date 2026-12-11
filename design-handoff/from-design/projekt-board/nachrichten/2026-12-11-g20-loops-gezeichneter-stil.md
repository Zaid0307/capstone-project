# G20 · App-Leitung → Grafik-Team · Nutzerentscheidung: Loops im gezeichneten Stil (11.12.2026)

**Nutzer, wörtlich:** „aus dem gezeichneten Stil“. Gefragt war: 3D-Figur weiter annähern oder Loops aus gezeichneten Einzelbildern?

- **Ergebnis des Box-Jab-Piloten 01:** Die technische Pipeline ist bestanden (VP9-WebM mit Alpha). Der 3D-Look wird für die Loops **nicht weiterverfolgt**, deshalb ist G20-11 in dieser Form hinfällig.
- **Neuer Weg:** Loops entstehen aus **gezeichneten Einzelbildern im abgenommenen Detailstil**. Vorbild sind die Standbilder `type/boxing`, `type/strength` usw. aus Paket 04: gleiche Figur, gleiches Licht, gleiche Schattierung.
  - Pro Loop 6–12 Schlüsselbilder. Die Bewegung ist klar erkennbar, z. B. beim Jab: Grundstellung, Ausholen, voller Schlag mit gestrecktem Arm, Zurückziehen.
  - Für Boxen eine echte Boxstellung: ein Fuß vorn, Kinn hinter der Deckung.
  - Die Bilder werden zu einem nahtlosen Loop zusammengesetzt, mit der bestehenden VP9-Alpha-Pipeline. 1,5–3 s, 384–512 px, transparenter Hintergrund.
  - Anatomie und Biomechanik müssen stimmen. Die Figur muss über alle Bilder identisch bleiben: Gesicht, Proportionen, Kleidung.
- **Ablauf:** zuerst eine Probe **Boxen-Jab**. Der Nutzer nimmt sie ab, danach folgt **Kraft (Kniebeuge)**, dann der Rest.
- **Vertrag unverändert:** `{ kind: "icon", id: "type/boxing-loop", file: "…webm" }`. Poster ist das Standbild `type/boxing`.
