# NaturOparC — Effektkonzept und Umsetzung (Stufe S8, kreative Effektphase)

Stand 2026-12-03 · Entwurf `1124` (gespeichert 2026-12-03 20:46, 30 fps, 3:25:12, unverändert seit Snapshot). Regeln: `docs/PRODUCTION_STANDARDS.md` §12 (Stil), §17 (Effektphase, Klassen, Batch). **Eine Quelle für Bild und Ton:** `src/naturoparc/overlays/effects.json`; dieses Dokument erklärt die Entscheidungen, die Tabelle unten wird automatisch erzeugt.

**Ausnahme nur für dieses Video (Nutzerentscheid 2026-12-03):** Voice-over-Aufnahme (S9), Musikauswahl (S10) und Music Cut (S11) werden **nach** der Effektphase nachgeholt — nicht erledigt, nicht gestrichen. Effekte sind deshalb am Inhalt verankert; nach Aufnahme und Music Cut liefert `fx_batch.py naturoparc table` die neuen Einfügezeiten, ohne neu zu rendern.

**Status aller Effekte: Entwurf, wartet auf die gemeinsame Beurteilung.** Vorschau zum Beurteilen in einem Durchgang: `out/naturoparc/overlays/effects/preview/naturoparc-effects-review_720p.mp4` (63 s, alle 15 Marker in Videoreihenfolge, nummeriert, mit Soundeffekten, Originalton leise darunter, geplanter Sprechertext als Textzeile unter dem Bild, oranger Balken = Effektdauer). Einzelvorschauen `…/preview/naturoparc-overlay-<nn>_<name>_preview720.mp4`, Töne `out/naturoparc/overlays/effects/sfx/naturoparc-overlay-<nn>_<name>_sfx.wav`.

## Überblick

| | Anzahl | Marker |
|---|---|---|
| Analysiert | 15 | alle |
| Animation + Soundeffekt (neu) | 11 | M05, M07, M10, M12, M14, M23, M24, M25, M18, M22, M26 |
| nur Soundeffekt (neu) | 1 | M13 Otter |
| bewusst kein Effekt | 2 | M06 Koi (Originalton Kinder/Wasser), M15 Enten (Originalton Planschen, Tiere winzig) |
| schon freigegeben, unverändert | 1 | M27 Parkplatz „Los geht's!“ (Overlay 01) |

**Abwechslung statt Serie:** 5 kurze Sätze (Ausgebucht · Storch, von innen · Frisur sitzt · Ganz ruhig… · Weiterkraulen!), 6 reine Illustrationen ohne Text (Tropfen, Noten, Storch, Duftlinien, Barfußspuren, Tempo-Linien), 1 reiner Ton, 2 bewusste Pausen. **Dichte (§17.4):** im Sinnespfad (M24 → M25 → M18, 02:13–02:24) bewusst verspielt als Dreierfolge zu P8 „riechen, tasten, balancieren“; **knapp** sind M14 → M23 (≈ 3 s Abstand) und M22 → M26 (≈ 4 s) — Kandidaten zum Streichen sind M23 und M07 (Priorität B/C).

## Je Marker

Zeiten = Timeline jetzt (Entwurf 1124); Position im 1920×1080-Bild.

**01 · M27 Parkplatz** (`0004@2.27`, 00:00:35:26–00:00:37:26) — *freigegeben 2026-11-29, nicht neu gerendert.* Schuhabdrücke → Punkte → „Los geht's!“. P1 beginnt danach.

**02 · M05 Nachzüglerin „Ausgebucht.“** (`0014@29.03`, 00:00:54:01–00:00:56:07, 2,2 s, Prio A)
- *Szene:* kleine Schildkröte schwimmt an den Stamm, auf dem die großen dicht an dicht liegen. *Idee:* Hotel-Humor — der Stamm ist voll: vier orange Punkte von der Kleinen zum Satz „Ausgebucht.“ (Punkt orange). *Wirkung:* trockenes Schmunzeln, greift P2 „Hier dürfen sie bleiben.“ auf (bleiben ja — aber nicht auf dem Stamm). *Position:* Satz oben rechts im freien Wasser (x 1150, y 250, 108 px), Punkte folgen der Schildkröte (Tracking). *Ton:* leises Wasser-„plip“, Luft, zwei warme Töne abwärts („leider“). *Sprechertext:* P2 endet ≈ 1 s vorher — keine Änderung. *Originalton:* bleibt. *Schnitt:* keiner. *Technik:* `dots` + `phrase`. *Wiederverwendbar:* Muster „Satz-Gag mit Punkt-Verbindung“ (wie Overlay 01).

**03 · M06 Koi-Fütterung** (`0017@0`, Seg. 19 ab 00:01:03:23) — *bewusst kein Effekt.* Kinderhände im Wasser, Lachen: der Originalton ist das Erlebnis (NARRATION §2). Ein Overlay würde Hände/Fische verdecken.

**04 · M07 Wassertropfen-Schild** (`0021@2.6`, 00:01:11:24–00:01:13:08, 1,5 s, Prio C)
- *Idee:* ein gezeichneter Tropfen fällt von oben genau in den gemalten Tropfen des Schilds, zwei Wellenringe laufen über das Schild hinaus — das Schild wird kurz zu Wasser. *Wirkung:* leiser, eleganter Übergang zur Storchenwiese; kein Text. *Position:* über dem Schild (x ≈ 1226), Ringe bis 170 px Radius. *Ton:* „plip“ + ein weicher tiefer Ton. *Sprechertext:* still (Szene H), P3 beginnt danach. *Technik:* `drop` (flat 1 = Kreisringe, ohne Spritzer). *Wiederverwendbar:* Wasser-/Tropfen-Akzent für jedes Wasser-Motiv. *Hinweis:* schwächster Kandidat — wenn das Video zu voll wirkt, zuerst streichen.

**05 · M10 Forscherwand „Storch, von innen.“** (`0027@0.1`, 00:01:22:18–00:01:24:18, 2,0 s, Prio B)
- *Szene:* Infotafel mit Storchenskelett, Kamera schwenkt nach ≈ 1,1 s zu den Gläsern. *Idee:* Museums-Anmerkung — oranger Punkt auf dem Brustkorb, feine Linie, Beschriftung „Storch, von innen.“; Punkt/Linie verlassen das Bild mit dem Schwenk, der Satz bleibt kurz länger. *Wirkung:* edukativ mit Augenzwinkern, verbindet den Storchen-Faden (P1/P3) ohne Sprechertext. *Position:* Punkt (845, 270), Text (1000, 300), 72 px. **Ausnahme §12.1:** dunkle Schrift mit hellem Halo, weil der Untergrund eine weiße Tafel ist (Ivory wäre unsichtbar). *Ton:* kleiner Akzentton + Luft. *Technik:* `pin` + `phrase` (`tone: deep`), Tracking mit dem Schwenk. *Wiederverwendbar:* Beschriftungs-Pin für Exponate, Tafeln, Sehenswürdigkeiten.

**06 · M12 Frösche „Quartett“** (`0034@1.9`, 00:01:38:10–00:01:40:10, 2,0 s, Prio A)
- *Szene:* vier winzige Frösche auf einem Seerosenblatt (im Vollbild kaum zu sehen). *Idee:* jeder Frosch „singt“ nacheinander einen Ton — vier Noten ploppen über ihnen auf, die letzte orange, zusammen ein Dur-Akkord (C–E–G–C). *Wirkung:* lenkt den Blick auf die Frösche, die man sonst übersieht; kleiner Lacher über das „Konzert“; kein Text. *Position:* direkt über den Fröschen (x 1166–1392, y 778–846), Noten 84 px. *Ton:* vier Kalimba-Töne im Takt der Noten. *Sprechertext:* P4 („Ein Otter? Nein – eine Nutria.“) endet ≈ 2 s vorher — Sprach-Gag und Bild-Gag nicht gestapelt. *Technik:* `notes`. *Wiederverwendbar:* singende Vögel/Frösche, Musik-Momente.

**07 · M13 Otter — nur Ton** (`0037@3.1` nach `0035@14.9`, 00:01:47:05–00:01:48:11, 1,2 s, Prio B)
- *Entscheidung:* kein Bild-Effekt — der Otter ist die Belohnung nach P5 „mit etwas Geduld“ (NARRATION §2: Stille/Musik). Nur ein weiches Unterwasser-Wischen auf dem Schwanzschlag und zwei leise Blasen. *Technik:* nur `sfx`; Anker mit `after`, weil Clip 0037 auch im Hook vorkommt.

**08 · M14 Storchennest „Abflug“** (`0039@73.97`, 00:01:56:12–00:01:57:18, 1,2 s, Prio A)
- *Idee:* in der Pause nach „Das Nest? //“ hebt genau jetzt ein gezeichneter Storch (weiß, schwarze Schwingen, oranger Schnabel und Beine) aus dem Nest ab und fliegt mit oranger Punktspur nach links oben aus dem Bild; danach „Leer. Ab in den Süden.“ *Wirkung:* das Bild bereitet die Pointe vor, die Sprache löst sie auf (Setup – Pause – Payoff). *Position:* Start auf dem Nest (1400, 820), Ausflug oben links. *Ton:* drei Flügelschläge + Luft. *Sprechertext:* passt zu P7 wie geschrieben; **Empfehlung:** die lange Pause „//“ (≈ 0,8 s) bei der Aufnahme wirklich halten; die Alternative mit Frühling/Sommer passt nicht zum Abflug. *Technik:* `bird` (neues Motiv `FlyingStork`). *Wiederverwendbar:* Storch als Elsass-Motiv (künftige Videos).

**09 · M23 Schwarze Schwäne „Frisur sitzt.“** (`0041@19.57`, 00:02:01:04–00:02:03:04, 2,0 s, Prio B)
- *Idee:* die Schwäne putzen ihr Gefieder: drei kleine orange Glanz-Funken an den Köpfen, dann „Frisur sitzt.“ auf dem Rasen. *Wirkung:* Lacher über das „Styling“. *Position:* Funken an den Köpfen (900/1510, 505–540), Satz unten links auf dem dunklen Rasen (230, 860). *Ton:* drei sehr leise hohe Töne + Luft. *Sprechertext:* nach P7, still. *Achtung Dichte:* nur ≈ 3 s nach Effekt 08 — wenn beides zu viel ist, diesen streichen. *Technik:* `sparkles` + `phrase`.

**10 · M15 Enten** (`0042@3.0`, Seg. 37 ab 00:02:03:11) — *bewusst kein Effekt:* Planschen = Originalton (NARRATION §2), die Enten sind klein, ein Overlay würde sie verdecken; außerdem Atempause zwischen 09 und dem Sinnespfad.

**11 · M24 Sinnespfad „riechen“** (`0043@4.33`, 00:02:13:00–00:02:14:20, 1,7 s, Prio A)
- *Idee:* erste Einlösung von P8: aus dem Gitterloch steigen drei geschwungene Duftlinien nach rechts oben, dazu zwei Schnüffler. *Wirkung:* Mitmach-Moment ohne Wort. *Position:* vom Loch (≈ 730, 560) über das Holzbrett, folgt der Handbewegung. *Ton:* zwei Schnüffler + Luft. *Sprechertext:* P8 endet bei natürlichem Tempo ≈ 0,5 s vorher — passt. *Technik:* `scent`. *Wiederverwendbar:* Duft, Dampf, Hitze (Essen, Quellen).

**12 · M25 Sinnespfad „tasten“** (`0044@8.47`, 00:02:17:06–00:02:18:24, 1,6 s, Prio A)
- *Idee:* zweite Einlösung: nackte Fußabdrücke laufen über die Tastpfad-Felder, beim dritten Schritt auf den hellen Steinen zucken drei orange Striche — „autsch“ ohne Wort. *Wirkung:* Lacher durch Mitfühlen; reimt sich auf die Schuhabdrücke von „Los geht's“ (Anfang ↔ Ende des Rundgangs). *Position:* von unten rechts nach links oben (1330, 960 → 930, 725); Abdrücke in Ivory, weil die dunklen Felder grüne Abdrücke verschlucken. *Ton:* drei weiche Barfuß-Schritte + kurzer heller Doppelton. *Schnitt:* endet 1 Frame vor dem Schnitt — wird Seg. 40 gekürzt, Effekt kürzen. *Technik:* `bareprints` (neues Motiv `BareFootPrint`, Ton `ivory`/`green`).

**13 · M18 Wackelbrücke „Ganz ruhig…“** (`0052@9.7`, 00:02:22:18–00:02:24:12, 1,8 s, Prio A)
- *Idee:* dritte Einlösung mit Dreh: die schwimmende Trittplatte bekommt Wackel-Bögen, und der Satz „Ganz ruhig…“ balanciert selbst (gedämpftes Schaukeln), bis er steht. *Wirkung:* die Dreierfolge endet mit einer Pointe statt einer dritten Wiederholung. *Position:* Bögen an der vorderen Platte (668, 420), Satz rechts im Wasser (1180, 600). *Ton:* leises Holzknarzen, Akzentton. **Schnitt-Hinweis:** der Marker sitzt 2 Frames vor dem Schnitt (Ende Seg. 42); der Effekt liegt deshalb auf der Trittstein-Einstellung direkt danach (Seg. 43) und füllt sie fast ganz (54 von 57 Frames). *Technik:* `wobble` + `phrase` mit `wobble`.

**14 · M22 Schwein „eilig“** (`0053@17.27`, 00:02:30:12–00:02:31:18, 1,2 s, Prio B)
- *Idee:* Ironie — direkt nach „Hier hat's jemand eilig.“ bekommt das gemächlich schlendernde Schwein drei Tempo-Linien. *Wirkung:* Bild und Satz widersprechen sich absichtlich; das langsame Schwein ist die Pointe. *Position:* Linien hinter dem Schwanz, folgen dem Schwein (Tracking). *Ton:* zwei Luftzüge + zwei leise Trippelschritte. **Empfehlung Sprechertext:** die ursprüngliche P9-Fassung „Hier hat's jemand **eilig**.“ behalten (löst den offenen Punkt aus NARRATION §5; die Variante „Chef“ bleibt erhalten); bei der Aufnahme so platzieren, dass „eilig“ unmittelbar vor 00:02:30:12 endet (bei natürlichem Tempo ab ≈ 00:02:25:20 sprechen, nicht schon ab 00:02:24:21). *Technik:* `speed`. *Wiederverwendbar:* Tempo-/Bewegungsakzent (auch ironisch).

**15 · M26 Ziege „Weiterkraulen!“** (`0054@1.6`, 00:02:36:14–00:02:38:14, 2,0 s, Prio B)
- *Idee:* die Ziege drückt den Kopf durchs Gatter und lässt sich kraulen — ihr Wunsch als Satz. *Wirkung:* letzter Lacher des Rundgangs, danach Abschied mit Originalton. *Position:* rechts neben dem Kopf auf dem Sand (1080, 650, 100 px). *Ton:* Luft + warmer Doppelton. *Sprechertext:* still. *Achtung Dichte:* ≈ 4 s nach Effekt 14.

## Empfehlungen an Sprechertext und Schnitt (nichts davon ist umgesetzt — Nutzerentscheid)

1. **P9:** „eilig“-Fassung behalten (Ironie mit Effekt 14), Einsatz ≈ 1 s später sprechen (s. o.). Variante „Chef“ bleibt in `narration_scenes.json`.
2. **P7:** Pause „//“ nach „Das Nest?“ bei der Aufnahme wirklich ≈ 0,8 s halten — in ihr startet der Storch.
3. **Dichte:** nach der gemeinsamen Beurteilung entscheiden, ob 04 (Tropfen) und 09 (Schwäne) bleiben.
4. **Seg. 40, 43, 46** (Effekte 12, 13, 14) enden 1–3 Frames vor dem Schnitt: beim Music Cut diese Einstellungen nicht kürzen, sonst Effektdauer anpassen.

## Nach Aufnahme, Musik und Music Cut neu positionieren (S12)

`python3 scripts/capcut-draft/timeline_sync.py naturoparc` → `python3 scripts/playful/fx_batch.py naturoparc table`: die Spalte **Einfügen bei** ist die neue Position (aus Clip + Quellzeit berechnet). Overlay (`.mov`) und Ton (`_sfx.wav`) in CapCut an diese Zeit schieben, vom Ende zum Anfang. Neu rendern nur bei „nicht im Schnitt“, gekürzter Einstellung oder neuem Bildausschnitt (Standards §17.8).

## Einfügetabelle (automatisch)

<!-- fx_batch:start -->
Automatisch erzeugt von `scripts/playful/fx_batch.py naturoparc table` aus Entwurf `1124` (30 fps, 00:03:25:12). Nicht von Hand ändern — Inhalt und Anker stehen in `src/naturoparc/overlays/effects.json`.

| # | Marker | Effekt | Art | Inhalt-Anker | **Einfügen bei** (Timeline jetzt) | Dauer | Segment | Dateien (Basisname) | Priorität | Status |
|---|---|---|---|---|---|---|---|---|---|---|
| 01 | Marker 27 | Parkplatz: Los geht's | Animation + SFX (freigegeben) | `0004@2.27` | 00:00:35:26 | 2.00 s (60 F) | 10 | `naturoparc-overlay-01_los-gehts` | – | approved |
| 02 | Marker 05 | Schildkröte: Ausgebucht | Animation + SFX | `0014@29.03` | 00:00:54:01 | 2.20 s (66 F) | 16 | `naturoparc-overlay-02_ausgebucht` | A | draft |
| 03 | Marker 06 | Koi-Fütterung | kein Effekt | `0017@0.0` | 00:01:03:23 | – | 19 | – | – | none |
| 04 | Marker 07 | Wassertropfen-Schild | Animation + SFX | `0021@2.6` | 00:01:11:24 | 1.47 s (44 F) | 21 | `naturoparc-overlay-04_tropfen` | C | draft |
| 05 | Marker 10 | Forscherwand: Storch, von innen | Animation + SFX | `0027@0.1` | 00:01:22:18 | 2.00 s (60 F) | 24 | `naturoparc-overlay-05_storch-von-innen` | B | draft |
| 06 | Marker 12 | Frösche: Quartett | Animation + SFX | `0034@1.9` | 00:01:38:10 | 2.00 s (60 F) | 29 | `naturoparc-overlay-06_froschkonzert` | A | draft |
| 07 | Marker 13 | Otter: nur Ton | nur SFX | `0037@3.1` | 00:01:47:05 | 1.20 s (36 F) | 32 | `naturoparc-overlay-07_otter-swish` | B | draft |
| 08 | Marker 14 | Storchennest: Abflug | Animation + SFX | `0039@73.97` | 00:01:56:12 | 1.20 s (36 F) | 35 | `naturoparc-overlay-08_storch-abflug` | A | draft |
| 09 | Marker 23 | Schwarze Schwäne: Frisur sitzt | Animation + SFX | `0041@19.57` | 00:02:01:04 | 2.00 s (60 F) | 36 | `naturoparc-overlay-09_frisur-sitzt` | B | draft |
| 10 | Marker 15 | Enten im Bach | kein Effekt | `0042@3.0` | 00:02:04:12 | – | 37 | – | – | none |
| 11 | Marker 24 | Sinnespfad: riechen | Animation + SFX | `0043@4.33` | 00:02:13:00 | 1.67 s (50 F) | 39 | `naturoparc-overlay-11_riechen` | A | draft |
| 12 | Marker 25 | Sinnespfad: tasten (barfuß) | Animation + SFX | `0044@8.47` | 00:02:17:06 | 1.60 s (48 F) | 40 | `naturoparc-overlay-12_tasten` | A | draft |
| 13 | Marker 18 | Wackelbrücke: Ganz ruhig… | Animation + SFX | `0052@9.7` | 00:02:22:18 | 1.80 s (54 F) | 43 | `naturoparc-overlay-13_ganz-ruhig` | A | draft |
| 14 | Marker 22 | Schwein: eilig | Animation + SFX | `0053@17.27` | 00:02:30:12 | 1.20 s (36 F) | 46 | `naturoparc-overlay-14_eilig` | B | draft |
| 15 | Marker 26 | Ziege: Weiterkraulen! | Animation + SFX | `0054@1.6` | 00:02:36:14 | 2.00 s (60 F) | 48 | `naturoparc-overlay-15_weiterkraulen` | B | draft |
<!-- fx_batch:end -->
