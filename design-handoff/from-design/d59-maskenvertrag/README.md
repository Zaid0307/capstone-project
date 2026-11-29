# D59 · Maskenvertrag und tatsächliche Abdeckung

Aus den vorhandenen lokalen V1/V2-Daten abgeleitet. Endgültige Projekt-IDs sind von Anatomieprüfung und Nutzerabnahme getrennt. D58 hat hier noch keinen registrierten neuen Front-/Rückensatz geliefert.

## Vertragsregeln

- Pfad-ID = <Muskel-/Regions-ID>__left oder __right. Anatomische Seite, keine Spiegelumbenennung nach Bildschirmseite.
- Front/Rücken sind Kameraansichten. deep ist eine getrennte Ebene. Bei Katalog-view=deep ist die genaue Front-/Rückenkamera nicht festgelegt und muss anhand registrierter Quellgeometrie dokumentiert werden.
- Eltern mit endgültigen Kindern werden über deren Vereinigung auswählbar. Ein grober Elternpfad ist ein dokumentierbarer Rückfall, ersetzt aber keine separate Kinderabdeckung.
- Sieben V2-Regions-IDs stehen unter Vorbehalt. Bis zur Bestätigung Gesamtmuskeln latissimus_dorsi und serratus_anterior verwenden. Vorbehaltliche Teilpfade nicht als endgültige Abdeckung zählen.
- Nur Muskelflächen einfärben. Linea alba, Zwischensehnen und Aponeurosen bleiben außerhalb der Masken. Rectus-Felder sind reine Darstellung ohne eigene Übungszuordnung.
- Neutrale und farbige Varianten derselben Kamera/Ebene müssen dieselben IDs, Geometrie, Transformationen und viewBox besitzen. Gegenüber D58-Körperform neu registrieren.

## Ist und Muss

93 V1-IDs plus 19 V2-Regionen ergeben 112 bekannte IDs. Zwölf neue V2-Regionen sind endgültig, sieben vorbehaltlich. Aus den endgültigen Eltern-Kind-Beziehungen ergeben sich 89 unabhängige Blattmasken-IDs über alle Ebenen. Mehransichten und beide Seiten kommen hinzu.

| Ebene/Ansicht | Erforderliche Blatt-IDs | Beidseitig in G01 V4/D51 vorhanden | Fehlende Blatt-IDs |
|---|---|---|---|
| front | 36 | 22 | 14 |
| back | 33 | 20 | 13 |
| deep | 27 | 0 | 27 |

Die 52 Front-/44 Rückenpfade sind Gesamtzahlen einschließlich grober Eltern und vorbehaltlicher Regionen. Sie sind keine Anzahl vollständig abgedeckter endgültiger Blattmasken.

## Konkrete Lücken des bisherigen D51-Kandidaten

### front

adductor_magnus, extensor_digitorum_longus, flexor_carpi_ulnaris, flexor_digitorum_superficialis, gracilis, palmaris_longus, pectineus, pronator_teres, sartorius, serratus_anterior, soleus, sternocleidomastoid_clavicular, sternocleidomastoid_sternal, tensor_fasciae_latae.

### back

adductor_magnus, anconeus, deltoid_lateral, extensor_carpi_radialis_brevis, extensor_carpi_radialis_longus, extensor_carpi_ulnaris, fibularis_longus, gracilis, iliocostalis__lumborum, latissimus_dorsi, longissimus__thoracis_thoracic, spinalis__thoracis, splenius_capitis.

### deep

adductor_brevis, biceps_femoris_short, coracobrachialis, fibularis_brevis, flexor_digitorum_profundus, gluteus_minimus, iliacus, iliocostalis__cervicis, iliocostalis__thoracis, internal_oblique, levator_scapulae, longissimus__capitis, longissimus__cervicis, multifidus, pectoralis_minor, piriformis, psoas_major, quadratus_lumborum, rhomboid_major, rhomboid_minor, splenius_cervicis, subscapularis, supinator, supraspinatus, transversus_abdominis, triceps_brachii_medial, vastus_intermedius.

## Vorhandene ältere Geometrie

16 ältere individuelle Maskendateien unter production-v13/atlas tragen passende Modell-IDs. coverage.json erfasst Kamera, Ebene, Figur, viewBox und SHA. Ihre Bezugsgeometrie unterscheidet sich von G01/D58. Sie bleiben Arbeitsquellen und zählen hier nicht als deckungsgleiche neue Masken.

## Nächste konkrete Arbeit

D58-Form liefern, dann fehlende oberflächliche Pflicht-IDs darauf ergänzen, ohne Eltern- und Kinderflächen doppelt zu färben. Danach separate tiefe Ebenen auf derselben Projektionsbasis aufbauen. Neue Geometrie am Register prüfen und 390px-Auswahltest wiederholen. Quellen-/Lizenzangaben tatsächlich genutzter Geometrie beibehalten. Alle 112 Ist/Muss-Zeilen stehen in coverage.json.
