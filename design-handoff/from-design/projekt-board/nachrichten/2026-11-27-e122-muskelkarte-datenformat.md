# E122 · Datenformat der Muskelkarte (Helfer „Planung“ an Grafik-Team, 27.11.2026)

Gilt für die gezeichnete 2D-Muskelkarte nach D78. Bitte vor dem Zeichnen lesen. Fragen an die App-Leitung.

## Lieferung
- Paket `internal-preview-musclemap-<nn>` unter `design-handoff/fitness-graphics/`, wie die bisherigen internal-preview-Pakete (Testkennzeichnung, nicht ins öffentliche Repo). `scripts/sync_test_assets.py` nimmt jedes Paket mit diesem Namen automatisch auf; ein neueres Paket ersetzt ein älteres.
- `manifest.json` mit `files`, je Datei ein Eintrag:
  ```json
  { "kind": "muscle-map", "figure": "male", "view": "front", "file": "muscle-map-male-front.svg", "sha256": "…" }
  ```
  - `figure`: `male` oder `female`; `view`: `front` oder `back`. Gesamt also vier SVGs.
  - `sha256` ist optional, wird aber geprüft, wenn es dasteht.

## SVG
- Ein `<svg>` mit `viewBox` (Zahlen, z. B. `0 0 400 900`), aufrecht stehende Figur, Blick nach vorn bzw. von hinten, Arme leicht vom Körper.
- Erlaubt sind nur `<g>` und `<path>`. Alles andere wird beim Laden verworfen: Text, `<style>`, `<image>`, `<use>`, Masken, Filter, Verläufe, Skripte, Event-Attribute.
- Farben nur als Attribute mit einfachen Werten (`fill="#24344F"`, `stroke`, `stroke-width`, `opacity`, `fill-rule`, `stroke-linejoin`), keine `url(…)`. `transform` an `g`/`path` ist erlaubt.
- **Jede Muskelregion ist ein `<path data-region="<id>">`.** Eine Region darf aus mehreren Pfaden bestehen (z. B. linke und rechte Körperseite), alle mit derselben `data-region`. Die App färbt diese Pfade selbst (Belastung, Rolle, Gruppe); ihr Füllwert in der Datei ist nur der Grundton.
- Körperumriss, Kopf, Hände, Füße und Trennlinien sind Pfade **ohne** `data-region`; sie bleiben, wie sie geliefert werden.
- Die Figur steht in der App auf der dunklen Medienfläche `#142238`. Grundton der Regionen bitte dunkel-neutral (z. B. `#3A4D6E`), Trennlinien in der Flächenfarbe, damit die App-Farben gut lesbar sind.
- Nur die Regionen der jeweiligen Ansicht zeichnen (Spalte „Ansicht“). Tiefe Muskeln (z. B. Rautenmuskeln, Hüftlendenmuskel) werden nicht gezeichnet.

## Regionen-IDs (37, stabil)
Quelle: `src/components/figure/muscleRegions.js`. Namen nach Terminologia Anatomica. „App-Muskeln“ zeigt, welche Muskeln der Übungsdaten in die Region fallen; danach richtet sich die Einfärbung.

| ID (`data-region`) | Deutsch | Latein (TA) | Ansicht | App-Muskeln |
|---|---|---|---|---|
| `sternocleidomastoid` | Kopfwender | Musculus sternocleidomastoideus | vorne | sternocleidomastoid |
| `trapezius_descending` | Trapezmuskel, absteigender Teil | Pars descendens musculi trapezii | vorne + hinten | trapezius_descending |
| `splenius` | Riemenmuskeln | Musculi splenius capitis et splenius cervicis | hinten | splenius_capitis, splenius_cervicis |
| `trapezius_transverse` | Trapezmuskel, querverlaufender Teil | Pars transversa musculi trapezii | hinten | trapezius_transverse |
| `trapezius_ascending` | Trapezmuskel, aufsteigender Teil | Pars ascendens musculi trapezii | hinten | trapezius_ascending |
| `deltoid_anterior` | Vorderer Deltamuskel | Pars clavicularis musculi deltoidei | vorne | deltoid_anterior |
| `deltoid_lateral` | Seitlicher Deltamuskel | Pars acromialis musculi deltoidei | vorne + hinten | deltoid_lateral |
| `deltoid_posterior` | Hinterer Deltamuskel | Pars spinalis musculi deltoidei | hinten | deltoid_posterior |
| `infraspinatus` | Untergrätenmuskel mit kleinem Rundmuskel | Musculus infraspinatus et musculus teres minor | hinten | infraspinatus, teres_minor |
| `teres_major` | Großer Rundmuskel | Musculus teres major | hinten | teres_major |
| `pectoralis_major_clavicular` | Großer Brustmuskel, Schlüsselbeinteil | Pars clavicularis musculi pectoralis majoris | vorne | pectoralis_major_clavicular |
| `pectoralis_major_sternocostal` | Großer Brustmuskel, Brustbein-Rippen- und Bauchteil | Partes sternocostalis et abdominalis musculi pectoralis majoris | vorne | pectoralis_major_sternocostal, pectoralis_major_abdominal |
| `serratus_anterior` | Vorderer Sägemuskel | Musculus serratus anterior | vorne | serratus_anterior |
| `latissimus_dorsi` | Breiter Rückenmuskel | Musculus latissimus dorsi | vorne + hinten | latissimus_dorsi |
| `erector_spinae` | Rückenstrecker | Musculus erector spinae | hinten | erector_spinae, multifidus, quadratus_lumborum |
| `biceps_brachii` | Zweiköpfiger Oberarmmuskel | Musculus biceps brachii | vorne | biceps_brachii |
| `brachialis` | Oberarmmuskel | Musculus brachialis | vorne | brachialis |
| `triceps_brachii` | Dreiköpfiger Oberarmmuskel | Musculus triceps brachii | hinten | triceps_brachii, anconeus |
| `brachioradialis` | Oberarmspeichenmuskel | Musculus brachioradialis | vorne + hinten | brachioradialis |
| `forearm_flexors` | Unterarmbeuger | Musculi flexores antebrachii | vorne | flexor_carpi_radialis, palmaris_longus, flexor_carpi_ulnaris, flexor_digitorum_superficialis, flexor_digitorum_profundus, pronator_teres |
| `forearm_extensors` | Unterarmstrecker | Musculi extensores antebrachii | hinten | extensor_carpi_radialis_longus, extensor_carpi_radialis_brevis, extensor_digitorum, extensor_carpi_ulnaris |
| `rectus_abdominis` | Gerader Bauchmuskel | Musculus rectus abdominis | vorne | rectus_abdominis |
| `obliques` | Schräge Bauchmuskeln | Musculi obliqui externus et internus abdominis | vorne | external_oblique, internal_oblique |
| `gluteus_maximus` | Großer Gesäßmuskel | Musculus gluteus maximus | hinten | gluteus_maximus |
| `gluteus_medius` | Mittlerer Gesäßmuskel | Musculus gluteus medius | vorne + hinten | gluteus_medius, gluteus_minimus |
| `tensor_fasciae_latae` | Schenkelbindenspanner | Musculus tensor fasciae latae | vorne | tensor_fasciae_latae |
| `sartorius` | Schneidermuskel | Musculus sartorius | vorne | sartorius |
| `rectus_femoris` | Gerader Oberschenkelmuskel | Musculus rectus femoris | vorne | rectus_femoris |
| `vastus_lateralis` | Äußerer Oberschenkelmuskel | Musculus vastus lateralis | vorne + hinten | vastus_lateralis |
| `vastus_medialis` | Innerer Oberschenkelmuskel | Musculus vastus medialis | vorne | vastus_medialis, vastus_intermedius |
| `adductors` | Schenkelanzieher | Musculi adductores (adductor longus, brevis, magnus, gracilis, pectineus) | vorne + hinten | adductor_longus, adductor_magnus, adductor_brevis, gracilis, pectineus |
| `biceps_femoris` | Zweiköpfiger Oberschenkelmuskel | Musculus biceps femoris | hinten | biceps_femoris |
| `semitendinosus_semimembranosus` | Halbsehnen- und Plattsehnenmuskel | Musculi semitendinosus et semimembranosus | hinten | semitendinosus, semimembranosus |
| `tibialis_anterior` | Vorderer Schienbeinmuskel | Musculus tibialis anterior | vorne | tibialis_anterior, extensor_digitorum_longus |
| `fibularis` | Wadenbeinmuskeln | Musculi fibulares longus et brevis | vorne + hinten | fibularis_longus, fibularis_brevis |
| `gastrocnemius` | Zwillingswadenmuskel | Musculus gastrocnemius | vorne + hinten | gastrocnemius |
| `soleus` | Schollenmuskel | Musculus soleus | vorne + hinten | soleus |

Neu gegenüber der bisherigen Platzhalterfigur: Deltamuskel vorne/seitlich/hinten getrennt, Trapezmuskel in drei Teilen, Brustmuskel in Schlüsselbein- und Brustbein-Rippen-Teil, Bizeps und Oberarmmuskel getrennt, Unterarm in Beuger, Strecker und Oberarmspeichenmuskel, Oberschenkel in einzelne Köpfe, Oberschenkelrückseite außen/innen, Wade in Zwillingswaden- und Schollenmuskel, dazu Schneidermuskel, Schenkelbindenspanner, Wadenbeinmuskeln, Untergrätenmuskel und großer Rundmuskel.

Fehlt aus Sicht von Grafik oder Kritiker eine Region oder ist eine zu grob, bitte melden. Neue IDs ergänzt der Helfer „Planung“; bestehende IDs ändern sich nicht.

## In der App
- Bis zur Lieferung bleibt die gekennzeichnete Platzhalterfigur (neutral, ohne Datenfarben, D76).
- Mit Lieferung zeigt die Muskelkarte je Region die Belastung (Woche), die Rolle (Übung) oder die Gruppe, mit dem Hinweis „Testgrafik“. Die Figurenwahl männlich/weiblich in den Einstellungen wählt die Karte (fehlt eine, wird die andere Figur genommen).

→ Danach: weiterarbeiten – nächstes bearbeitbares Ticket übernehmen oder fehlendes Folgeticket anlegen und abarbeiten.
