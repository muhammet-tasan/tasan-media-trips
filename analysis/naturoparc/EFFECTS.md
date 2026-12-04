# NaturOparC — Effektkonzept und Umsetzung (Stufe S8, kreative Effektphase)

Stand 2026-12-03 · Entwurf `1124` (gespeichert 2026-12-03 20:46, 30 fps, 3:25:12, unverändert seit Snapshot). Regeln: `docs/PRODUCTION_STANDARDS.md` §12 (Stil), §17 (Effektphase, Klassen, Batch). **Eine Quelle für Bild und Ton:** `src/naturoparc/overlays/effects.json`; dieses Dokument erklärt die Entscheidungen, die Tabelle unten wird automatisch erzeugt.

**Ausnahme nur für dieses Video (Nutzerentscheid 2026-12-03):** Voice-over-Aufnahme (S9), Musikauswahl (S10) und Music Cut (S11) werden **nach** der Effektphase nachgeholt — nicht erledigt, nicht gestrichen. Effekte sind deshalb am Inhalt verankert; nach Aufnahme und Music Cut liefert `fx_batch.py naturoparc table` die neuen Einfügezeiten, ohne neu zu rendern.

**Runde 4 (2026-12-04, freigegeben):** 10 Marker überarbeitet/neu, „einen Tick lustiger“ — Abschnitt „Runde 4“ unten; vom Nutzer ohne Änderung freigegeben („es ist alles ok“), 4K-ProRes-4444-Alpha + WAV exportiert, Einfügetabelle unten neu erzeugt. `02_ausgebucht` und `14_eilig` in `final/` sind ersetzt (nicht mehr verwenden).

**FINAL (Nutzer, 2026-12-04):** freigegeben und exportiert **01, 02, 04, 06, 07 (Variante B, nur Ton), 09, 11, 12, 13, 14, 15** — Dateien in `out/naturoparc/overlays/final/` (ProRes 4444 mit Alpha, 3840×2160, 30 fps, ohne Tonspur; Töne als WAV 48 kHz), Einbau nach der **CapCut-Einfügetabelle** am Ende dieses Dokuments (auch `out/naturoparc/overlays/final/EINFUEGEN.md`). **Nicht verwendet:** 05, 08 (Entwürfe bleiben in `effects.json`, `status: rejected`), 03/10 bewusst ohne Effekt. Letzte Korrektur 07: Wasserklang ersetzt durch einen deutlich erkennbaren echten Platscher (BigSoundBank #1519 „Splash, big“, CC0), Einsatz Frame 1 = Abtauchen des Otters (Clip 0037 ≈ 3,13 s, an Einzelbildern geprüft), danach der unveränderte Applaus aus Variante B. **S8 bleibt offen bis zum vorläufigen Einbau in CapCut**; S9 Voice-over, S10 Musik, S11 Music Cut weiterhin verschoben, nicht erledigt.

**Externe Klänge in den finalen Dateien (Lizenzen geprüft 2026-12-04, Details `scripts/playful/sfx_library.json`):** 06 BigSoundBank #0819 „One frog“ — CC0; 07 BigSoundBank #1519 „Splash, big #1“ + #0812 „Applause about 25-50 people #1“ — CC0 (Nennung freiwillig: „Sounds: BigSoundBank.com“); 14 Mixkit #3 „Pig grunting“ — Mixkit Sound Effects Free License (YouTube/kommerziell erlaubt, keine Nennung nötig; **nicht** erlaubt: Datei einzeln weitergeben, bei Rechte-Diensten wie Content ID registrieren). BigSoundBank-Quellen sind die öffentlichen MP3-Vorhörfassungen (WAV-Download nur per Hand hinter Anti-Bot-Seite); alle übrigen Töne lokal synthetisiert (rechtefrei).

Stand nach Beurteilung 2 (Nutzer, 2026-12-04): freigegeben 01, 02, 04, 09, 11, 12, 15; **gestrichen 05** (Entwurf bleibt, kein Export); Runde 3 wartet auf Freigabe: 06 (nur Ton neu: echte Froschaufnahme), 07 (drei Klangvarianten A/B/C zur Wahl), 13 (Tracking der Wackel-Bögen), 14 (echtes Schweine-Oink); 03/10 ohne Effekt, 08 weiter nicht erwähnt (Entwurf). **Prüfvideo Runde 3** (06, 07 A–C, 13, 14; 26 s): `out/naturoparc/overlays/effects/preview/naturoparc-effects-review-changes_720p.mp4`. Details: Abschnitt „Beurteilung 2 und Runde 3“.

Stand nach der ersten gemeinsamen Beurteilung (Nutzer, 2026-12-03, Nummern = Prüfvideo): freigegeben unverändert 01, 02, 09, 11, 12; freigegeben mit Ergänzung 04, 05; überarbeitet 06, 07, 13, 14, 15 (Runde 2, wartet auf Freigabe); 03 und 10 bewusst ohne Effekt; 08 vom Nutzer nicht erwähnt (unverändert, Entwurf). **Prüfvideo Runde 2** (nur die geänderten 04, 05, 06, 07, 13, 14, 15, 31 s): `out/naturoparc/overlays/effects/preview/naturoparc-effects-review-changes_720p.mp4`. Details: Abschnitt „Beurteilung und Runde 2“.

Runde 1 — Vorschau zum Beurteilen in einem Durchgang: `out/naturoparc/overlays/effects/preview/naturoparc-effects-review_720p.mp4` (63 s, alle 15 Marker in Videoreihenfolge, nummeriert, mit Soundeffekten, Originalton leise darunter, geplanter Sprechertext als Textzeile unter dem Bild, oranger Balken = Effektdauer). Einzelvorschauen `…/preview/naturoparc-overlay-<nn>_<name>_preview720.mp4`, Töne `out/naturoparc/overlays/effects/sfx/naturoparc-overlay-<nn>_<name>_sfx.wav`.

## Überblick

| | Anzahl | Marker |
|---|---|---|
| Analysiert | 15 | alle |
| Animation + Soundeffekt (neu) | 11 | M05, M07, M10, M12, M14, M23, M24, M25, M18, M22, M26 |
| nur Soundeffekt (neu) | 1 | M13 Otter |
| bewusst kein Effekt | 2 | M06 Koi (Originalton Kinder/Wasser), M15 Enten (Originalton Planschen, Tiere winzig) |
| schon freigegeben, unverändert | 1 | M27 Parkplatz „Los geht's!“ (Overlay 01) |

**Abwechslung statt Serie (Stand Runde 2):** 5 kurze Sätze (Ausgebucht · Trinkpause · Storch, von innen · Frisur sitzt · Achtung, wackelig!), 6 reine Illustrationen ohne Text (Noten/Froschchor, Storch, Duftlinien, Barfußspuren, Tempo-Linien + Grunzen, Herzen), 1 reiner Ton, 2 bewusste Pausen. **Dichte (§17.4):** im Sinnespfad (M24 → M25 → M18, 02:13–02:24) bewusst verspielt als Dreierfolge zu P8 „riechen, tasten, balancieren“; **knapp** sind M14 → M23 (≈ 3 s Abstand) und M22 → M26 (≈ 4 s) — Kandidaten zum Streichen sind M23 und M07 (Priorität B/C).

## Je Marker

Zeiten = Timeline jetzt (Entwurf 1124); Position im 1920×1080-Bild.

**01 · M27 Parkplatz** (`0004@2.27`, 00:00:35:26–00:00:37:26) — *freigegeben 2026-11-29, nicht neu gerendert.* Schuhabdrücke → Punkte → „Los geht's!“. P1 beginnt danach.

**02 · M05 Nachzüglerin „Ausgebucht.“** (`0014@29.03`, 00:00:54:01–00:00:56:07, 2,2 s, Prio A)
- *Szene:* kleine Schildkröte schwimmt an den Stamm, auf dem die großen dicht an dicht liegen. *Idee:* Hotel-Humor — der Stamm ist voll: vier orange Punkte von der Kleinen zum Satz „Ausgebucht.“ (Punkt orange). *Wirkung:* trockenes Schmunzeln, greift P2 „Hier dürfen sie bleiben.“ auf (bleiben ja — aber nicht auf dem Stamm). *Position:* Satz oben rechts im freien Wasser (x 1150, y 250, 108 px), Punkte folgen der Schildkröte (Tracking). *Ton:* leises Wasser-„plip“, Luft, zwei warme Töne abwärts („leider“). *Sprechertext:* P2 endet ≈ 1 s vorher — keine Änderung. *Originalton:* bleibt. *Schnitt:* keiner. *Technik:* `dots` + `phrase`. *Wiederverwendbar:* Muster „Satz-Gag mit Punkt-Verbindung“ (wie Overlay 01).

**03 · M06 Koi-Fütterung** (`0017@0`, Seg. 19 ab 00:01:03:23) — *bewusst kein Effekt.* Kinderhände im Wasser, Lachen: der Originalton ist das Erlebnis (NARRATION §2). Ein Overlay würde Hände/Fische verdecken.

**04 · M07 Wassertropfen-Schild „Trinkpause.“** (`0021@2.6`, 00:01:11:24–00:01:13:26, 2,1 s, Prio C)
- *Idee:* ein gezeichneter Tropfen fällt von oben genau in den gemalten Tropfen des Schilds, zwei Wellenringe laufen über das Schild hinaus — das Schild wird kurz zu Wasser; **Runde 2 (Nutzerwunsch):** danach „Trinkpause.“ rechts unter dem Schild (1330, 470, 92 px), Dauer 2,1 s. *Wirkung:* leiser, eleganter Übergang zur Storchenwiese mit kleinem Augenzwinkern. *Position:* über dem Schild (x ≈ 1226), Ringe bis 170 px Radius. *Ton:* „plip“ + ein weicher tiefer Ton. *Sprechertext:* still (Szene H), P3 beginnt danach. *Technik:* `drop` (flat 1 = Kreisringe, ohne Spritzer). *Wiederverwendbar:* Wasser-/Tropfen-Akzent für jedes Wasser-Motiv. *Hinweis:* schwächster Kandidat — wenn das Video zu voll wirkt, zuerst streichen.

**05 · M10 Forscherwand „Storch, von innen.“** (`0027@0.1`, 00:01:22:18–00:01:24:18, 2,0 s, Prio B) — **gestrichen (Nutzer, 2026-12-04):** nicht im Video, nicht exportieren; Konfiguration bleibt als Entwurf (`status: rejected`).
- *Szene:* Infotafel mit Storchenskelett, Kamera schwenkt nach ≈ 1,1 s zu den Gläsern. *Idee:* Museums-Anmerkung — oranger Punkt auf dem Brustkorb, feine Linie, Beschriftung „Storch, von innen.“; Punkt/Linie verlassen das Bild mit dem Schwenk, der Satz bleibt kurz länger. *Wirkung:* edukativ mit Augenzwinkern, verbindet den Storchen-Faden (P1/P3) ohne Sprechertext. *Position:* Punkt (845, 270), Text (1000, 300), 72 px. **Ausnahme §12.1:** dunkle Schrift mit hellem Halo, weil der Untergrund eine weiße Tafel ist (Ivory wäre unsichtbar). *Ton:* kleiner Akzentton + Luft. *Technik:* `pin` + `phrase` (`tone: deep`), Tracking mit dem Schwenk. **Runde 2 — „Euiii!“ des Kindes:** technisch problemlos, denn der Ruf ist Originalton von Clip 0027 und liegt in CapCut ohnehin unter dem Effekt; er gehört nicht ins Overlay. Umsetzung: an dieser Stelle Originalton **nicht absenken** (auch nicht durch Musik/Voice-over), Effekt-SFX im Mix leise darunter. Claude analysiert keinen Ton und kann die genaue Lage des Rufs nicht selbst bestimmen: im Prüfvideo Runde 2 läuft der Originalton hier mit voller Lautstärke und 2 s längerem Nachlauf. Liegt der Ruf außerhalb des geschnittenen Abschnitts, nennt der Nutzer die Sekunde im Rohclip; dann wird er als eigener Ton-Clip ausgeschnitten (ffmpeg, ohne Analyse) und an den Inhalt-Anker gelegt. *Wiederverwendbar:* Beschriftungs-Pin für Exponate, Tafeln, Sehenswürdigkeiten.

**06 · M29 (vorher M12) Frösche „Froschchor“** (`0034@1.93`, 00:01:38:11–00:01:40:17, 2,2 s, Prio A) — *Runde 2*
- *Szene:* der Nutzer hat den Marker neu gesetzt (≈ 00:01:38:11, jetzt „Marker 29“): auf dem **mittleren** Seerosenblatt sitzen fünf bis sechs Frösche dicht beieinander (Runde 1 lag fälschlich auf den Blättern unten rechts). Kamera schwenkt langsam (gemessen: +85/+24 px in 2,2 s → `track`). *Idee:* fünf „Quak“ nacheinander, leicht verschieden in Tonhöhe und Rhythmus (Frames 4 · 11 · 17 · 24 · 34; Grundton 205 · 235 · 190 · 255 · **150 Hz** — das letzte tief und länger als Pointe). Bei jedem Quak ein feiner Ring **genau am jeweiligen Frosch**, aus dem eine Note fächerförmig ins dunkle Wasser steigt (letzte orange); Ring, Note und Ton auf demselben Frame. *Wirkung:* kleiner Froschchor, überraschend, ohne Text. *Ton:* neuer Baustein `croak` (gepulste Stimme durch „a“-Formanten, synthetisch). *Technik:* `notes` mit neuem Reiseweg je Note (`[x, y, at, dx, dy]`) und `ping`. *Sprechertext:* P4 („Ein Otter? Nein – eine Nutria.“) endet ≈ 2 s vorher — Sprach-Gag und Bild-Gag nicht gestapelt. *Technik:* `notes`. *Wiederverwendbar:* singende Vögel/Frösche, Musik-Momente.

**07 · M13 Otter — Wasser + Glanzklang (nur Ton)** (`0037@3.1` nach `0035@14.9`, 00:01:47:05–00:01:48:11, 1,2 s, Prio B)
- *Runde 2 (Runde 1 abgelehnt: Wischen + Blasen):* weiterhin kein Bild-Effekt — das Bild gehört dem Otter. Belohnung als Klang: natürlicher kleiner **Platscher** mit ein paar Tropfen genau auf dem Schwanzschlag, darüber ein leiser **gläserner Glanzklang** (drei weiche Glockentöne E–H–E aufsteigend) auf einem sanften Luftschwell. Bewusst kein Applaus, keine Fanfare (wäre kitschig). *Ton:* neue Bausteine `splash` + `chime`. *Technik:* nur `sfx`; Anker mit `after`, weil Clip 0037 auch im Hook vorkommt.

**08 · M14 Storchennest „Abflug“** (`0039@73.97`, 00:01:56:12–00:01:57:18, 1,2 s, Prio A)
- *Idee:* in der Pause nach „Das Nest? //“ hebt genau jetzt ein gezeichneter Storch (weiß, schwarze Schwingen, oranger Schnabel und Beine) aus dem Nest ab und fliegt mit oranger Punktspur nach links oben aus dem Bild; danach „Leer. Ab in den Süden.“ *Wirkung:* das Bild bereitet die Pointe vor, die Sprache löst sie auf (Setup – Pause – Payoff). *Position:* Start auf dem Nest (1400, 820), Ausflug oben links. *Ton:* drei Flügelschläge + Luft. *Sprechertext:* passt zu P7 wie geschrieben; **Empfehlung:** die lange Pause „//“ (≈ 0,8 s) bei der Aufnahme wirklich halten; die Alternative mit Frühling/Sommer passt nicht zum Abflug. *Technik:* `bird` (neues Motiv `FlyingStork`). *Wiederverwendbar:* Storch als Elsass-Motiv (künftige Videos).

**09 · M23 Schwarze Schwäne „Frisur sitzt.“** (`0041@19.57`, 00:02:01:04–00:02:03:04, 2,0 s, Prio B)
- *Idee:* die Schwäne putzen ihr Gefieder: drei kleine orange Glanz-Funken an den Köpfen, dann „Frisur sitzt.“ auf dem Rasen. *Wirkung:* Lacher über das „Styling“. *Position:* Funken an den Köpfen (900/1510, 505–540), Satz unten links auf dem dunklen Rasen (230, 860). *Ton:* drei sehr leise hohe Töne + Luft. *Sprechertext:* nach P7, still. *Achtung Dichte:* nur ≈ 3 s nach Effekt 08 — wenn beides zu viel ist, diesen streichen. *Technik:* `sparkles` + `phrase`.

**10 · M15 Enten** (`0042@3.0`, Seg. 37 ab 00:02:03:11) — *bewusst kein Effekt:* Planschen = Originalton (NARRATION §2), die Enten sind klein, ein Overlay würde sie verdecken; außerdem Atempause zwischen 09 und dem Sinnespfad.

**11 · M24 Sinnespfad „riechen“** (`0043@4.33`, 00:02:13:00–00:02:14:20, 1,7 s, Prio A)
- *Idee:* erste Einlösung von P8: aus dem Gitterloch steigen drei geschwungene Duftlinien nach rechts oben, dazu zwei Schnüffler. *Wirkung:* Mitmach-Moment ohne Wort. *Position:* vom Loch (≈ 730, 560) über das Holzbrett, folgt der Handbewegung. *Ton:* zwei Schnüffler + Luft. *Sprechertext:* P8 endet bei natürlichem Tempo ≈ 0,5 s vorher — passt. *Technik:* `scent`. *Wiederverwendbar:* Duft, Dampf, Hitze (Essen, Quellen).

**12 · M25 Sinnespfad „tasten“** (`0044@8.47`, 00:02:17:06–00:02:18:24, 1,6 s, Prio A)
- *Idee:* zweite Einlösung: nackte Fußabdrücke laufen über die Tastpfad-Felder, beim dritten Schritt auf den hellen Steinen zucken drei orange Striche — „autsch“ ohne Wort. *Wirkung:* Lacher durch Mitfühlen; reimt sich auf die Schuhabdrücke von „Los geht's“ (Anfang ↔ Ende des Rundgangs). *Position:* von unten rechts nach links oben (1330, 960 → 930, 725); Abdrücke in Ivory, weil die dunklen Felder grüne Abdrücke verschlucken. *Ton:* drei weiche Barfuß-Schritte + kurzer heller Doppelton. *Schnitt:* endet 1 Frame vor dem Schnitt — wird Seg. 40 gekürzt, Effekt kürzen. *Technik:* `bareprints` (neues Motiv `BareFootPrint`, Ton `ivory`/`green`).

**13 · M18 Wackelbrücke „Achtung, wackelig!“** — *Runde 2: Text ersetzt* (`0052@9.7`, 00:02:22:18–00:02:24:12, 1,8 s, Prio A)
- *Idee:* dritte Einlösung mit Dreh: die schwimmende Trittplatte bekommt Wackel-Bögen, und der Satz „Achtung, wackelig!“ balanciert selbst (gedämpftes Schaukeln), bis er steht. *Textwahl:* „Achtung, wackelig!“ benennt nur die Gefahr und baut Spannung auf, ohne zu verraten, was danach passiert; „Balance gefragt!“ verworfen (P8 sagt schon „balancieren“), „Gut festhalten!“ passt nicht (auf den Trittplatten gibt es nichts zum Festhalten). *Position:* Bögen an der vorderen Platte (668, 420), Satz im Wasser (860, 640, 96 px). *Ton:* leises Holzknarzen, Akzentton. **Schnitt-Hinweis:** der Marker sitzt 2 Frames vor dem Schnitt (Ende Seg. 42); der Effekt liegt deshalb auf der Trittstein-Einstellung direkt danach (Seg. 43) und füllt sie fast ganz (54 von 57 Frames). *Technik:* `wobble` + `phrase` mit `wobble`.

**14 · M22 Schwein „eilig“** (`0053@17.27`, 00:02:30:12–00:02:31:18, 1,2 s, Prio B)
- *Idee:* Ironie — direkt nach „Hier hat's jemand eilig.“ bekommt das gemächlich schlendernde Schwein drei Tempo-Linien. *Wirkung:* Bild und Satz widersprechen sich absichtlich; das langsame Schwein ist die Pointe. *Position:* Linien hinter dem Schwanz, folgen dem Schwein (Tracking). *Ton (Runde 2):* ein Luftzug + **zwei zufriedene Grunzer** (kurz, dann kürzer, Frames 3 und 13) statt der Trippelschritte — das gemütliche Schwein kommentiert die Tempo-Linien selbst. Neuer Baustein `grunt` (tiefe unregelmäßige Pulse durch nasale Formanten, synthetisch). **Empfehlung Sprechertext:** die ursprüngliche P9-Fassung „Hier hat's jemand **eilig**.“ behalten (löst den offenen Punkt aus NARRATION §5; die Variante „Chef“ bleibt erhalten); bei der Aufnahme so platzieren, dass „eilig“ unmittelbar vor 00:02:30:12 endet (bei natürlichem Tempo ab ≈ 00:02:25:20 sprechen, nicht schon ab 00:02:24:21). *Technik:* `speed`. *Wiederverwendbar:* Tempo-/Bewegungsakzent (auch ironisch).

**15 · M26 Ziege „Herzen“** (`0054@1.6`, 00:02:36:14–00:02:38:14, 2,0 s, Prio B) — *Runde 2: Text entfernt*
- *Idee:* die Ziege drückt den Kopf durchs Gatter und genießt das Kraulen: drei kleine Herzen steigen sanft rechts neben Kopf und Horn auf (zwei Elfenbein, das mittlere größere orange), leichtes Schaukeln, dann ausblenden. Kein Text. *Wirkung:* warm statt Pointe — ruhiger Abschluss der Tier-Gags. *Position:* Start rechts vom Horn auf dem Sand (1200–1380, 540–640), steigt 200 px. *Ton:* drei sehr leise Glockentöne C–E–G auf weichem Luftschwell. *Technik:* neues Element `hearts` + Motiv `Heart`. *Sprechertext:* still. *Achtung Dichte:* ≈ 4 s nach Effekt 14.

## Beurteilung und Runde 2 (2026-12-03)

Rückmeldung des Nutzers zum Prüfvideo Runde 1 (Nummern = Prüfvideo):

| Nr. | Urteil | Umsetzung Runde 2 |
|---|---|---|
| 01, 02, 09, 11, 12 | freigegeben, unverändert | `status: approved`, nicht neu gerendert |
| 04 | gut, „Trinkpause“ ergänzen | Satz „Trinkpause.“ nach dem Aufprall |
| 05 | gut, „Euiii!“ des Kindes aus dem Originalton prüfen | Originalton-Hinweis (s. o.), im Prüfvideo Originalton voll |
| 06 | Marker neu gesetzt, ~5 Frösche in der Bildmitte, fünf melodische „Quak“ | Froschchor an den echten Positionen, Ton `croak`, Kameraschwenk gemessen |
| 07 | gefällt nicht, hochwertiger natürlicher Wow-Moment | Platscher + gläserner Glanzklang, kein Bild |
| 13 | „Ganz ruhig…“ gefällt nicht | „Achtung, wackelig!“ |
| 14 | Linien bleiben, natürliches Grunzen ergänzen | zwei Grunzer statt Trippelschritten |
| 15 | Text weg, liebevolle Animation (Herzen) | drei aufsteigende Herzen |
| 03, 08, 10 | nicht erwähnt → ignoriert | unverändert (03/10 ohne Effekt, 08 Entwurf) |

**Technische QA Runde 2** (Einzelbilder aus dem Prüfvideo, kein Hören): Ringe treffen die Frösche über den ganzen Schwenk; Noten im ersten Versuch zu weit ins helle Schilf und eine Note über den Fröschen → Wege verkürzt, 80 px, vierte Note unter das Blatt; Herzen im ersten Versuch zu klein und auf dem Horn → rechts daneben auf den Sand, 70–124 px. Töne: Pegel/Länge gemessen (−14 dBFS Spitze), Tonhöhe der Quaks/Grunzer per Autokorrelation des eigenen synthetischen Signals geprüft; **gehört hat sie nur der Nutzer.**

## Beurteilung 2 und Runde 3 (2026-12-04)

| Nr. | Urteil | Umsetzung Runde 3 |
|---|---|---|
| 04, 15 | vollständig freigegeben | `approved`, nicht neu gerendert |
| 05 | streichen | `rejected`, kein Export, Entwurf bleibt |
| 06 | Bild/Tempo/Timing gut, Ton klingt nicht nach Frosch | Bild unverändert; Ton = fünf Rufe einer **echten Aufnahme** (BigSoundBank #0819 „One frog“, CC0), Frames 4 · 11 · 17 · 24 · 34 wie bisher, Tonhöhe je Ruf leicht verschoben (+1 · +3 · 0 · +4 · −3 Halbtöne, das letzte tiefer und länger) |
| 07 | Wasser und Erfolgsklang gefallen nicht; drei Varianten erlaubt | derselbe **echte Platscher** (BigSoundBank #1531, CC0) auf dem Schwanzschlag + Akzent **A** echte Harfen-Welle (Mixkit) · **B** kurzer leiser Applaus einer kleinen Gruppe (BigSoundBank #0812, CC0) · **C** weicher Chor-Schimmer (Mixkit); Akzente auf gleiche Lautheit gebracht (RMS ≈ −36 bis −39 dBFS), damit der Vergleich fair ist. Im Prüfvideo als 07A/07B/07C mit derselben Szene hintereinander |
| 13 | nur Tracking der „(( ))“ verbessern | 7 Hand-Keyframes aus Einzelbildern (Platte wandert ≈ 220 px nach unten), Breite wächst mit der Perspektive (`w` 190 → `wEnd` 232); Text/Stil/Ton unverändert |
| 14 | klar erkennbares Schweine-„Oink“ | zwei kurze Laute aus einer **echten Aufnahme** (Mixkit „Pig grunting“), Luftzug leiser; Bild/Timing unverändert |

Auswahl der Ausschnitte nur über die Pegel-Hüllkurve (Einsatz, Länge, Abstand zum Grundrauschen) — **ob es nach Frosch/Schwein klingt, beurteilt der Nutzer.** Herkunft und Lizenz aller externen Klänge: `scripts/playful/sfx_library.json`.

## Runde 4: neue Marker, einen Tick lustiger (2026-12-04)

**Nutzerauftrag:** neue Marker 30–36 gesetzt, 06/13/26 stehen gelassen; Effekte insgesamt lustiger, lebendiger, situationsbezogen (neue Standardausrichtung, `docs/PRODUCTION_STANDARDS.md` §12 „Humor-Ausrichtung“); Ideen des Nutzers sind Richtungen. Entwurf neu eingelesen (00:03:26:20; Seg. 11 −0,5 s, Seg. 36 +0,93 s, Schluss 0056 neu). Nur Vorschauen, kein 4K-Export. Freigegebene Effekte 01, 06, 09, 11, 12, 13 unverändert.

| Nr. | Marker | Szene (Clip@s) | Umsetzung | Ton (echte Aufnahmen) |
|---|---|---|---|---|
| 02 | 30 | kleine Schildkröte am vollen Stamm (0014@29.0) | „Und ich?“ (frecher als „Kein Platz :(“, aus Sicht der Schildkröte) + trauriges Gesicht mit Träne, folgt ihr; Punkte entfallen | Mixkit #744 Posaune „wah-wah“ |
| 03 | 06 | Koi-Fütterung (0017@0.4) | 8 Luftblasen verschiedener Größe steigen neben den Koi schwankend auf und platzen (Ring + Spritzer) | je Platzen ein „Blubb“ (Mixkit #1317, #3000, #3192), groß = tiefer |
| 04 | 31 | Tropfen-Schild (0021@2.6) | verdurstetes Gesicht (Zunge, Schweißtropfen) → Tropfen fällt ins Schild → Schlucken → Gesicht selig → „Trinkpause.“ (2,53 s) | Tropfen (freigegeben) + Mixkit #161 Schlucken + #2832 „Aaah“ |
| 16 | 32 | Mistkäfer in der Schauröhre (0028@18.6) | grünlich angewidertes, sich schüttelndes Gesicht + zitterndes „Iiih!“, vor dem Schwenk | Mixkit #33 Insektensummen + #1010 Quieker |
| 17 | 36 | Nutrias fressen (0033@7.73) | Kau-Striche pulsieren an zwei Mäulern im Kau-Takt (alle 7 Frames, versetzt), kein Text | Mixkit #2241 + #2244 Kau-/Knabbergeräusche je Puls |
| 07 | 13 | Otter taucht ab (0037@3.1) | + zwei klatschende Hände oben rechts im Takt (1,33 s, endet kurz vor dem Schnitt); Otter frei | Platscher (CC0, freigegeben) + Mixkit #518 Jubel und Applaus (statt leisem BSB-Applaus) |
| 08 | 33 | leeres Storchennest (0039@74.1) | zwei gestrichelte Ei-Umrisse + ein Ei, das „puff“ macht; drei ratlose Fragezeichen; kein Text | Mixkit #3192 Plopp, #3082 Puff, #2876 ratloser Ton |
| 10 | 34 | Ente dreht sich planschend (0042@3.8) | zwei Comic-Drehpfeile kreisen in Perspektive um die Ente, vier hüpfende Noten — Party im Bach | Mixkit #2321 Funk-Gitarrenriff (2×, zweiter höher) + #2647 Dreh-Pfeifspielzeug |
| 14 | 35 | Schwein schlendert (0053@16.9) | seliges Gesicht (Augen zu, Grinsen, Bäckchen) schaukelt über dem Schwein mit; Tempo-Linien entfallen | Mixkit #3 langer Oink + zwei Nachgrunzer (2,2 s) |
| 15 | 26 | Ziege (0054@1.6) | Herzen unverändert (freigegeben) | warmer Harfenlauf Mixkit #2628 statt synthetischer Glocken |

**Annahmen:** Marker 32 = Mistkäfer-Röhre, Marker 36 = Nutrias am Stein (aus den Bildern bestimmt). P9 „Hier hat's jemand eilig.“ bleibt mit dem seligen Schwein ironisch. Dichte: 16 (01:26:25) und 17 (01:33:09) liegen 6 s auseinander — bewusst verspielte Passage (§17.4), bei Bedarf eines streichen. **Status:** 02, 04, 07, 14, 15 zurück auf `draft` (die alten Finals in `final/` bleiben bis zur Freigabe gültig); 03, 08, 10, 16, 17 neu als `draft`. Vorschau: `out/naturoparc/overlays/effects/preview/naturoparc-effects-review-changes_720p.mp4` + Einzelvorschauen.

## Empfehlungen an Sprechertext und Schnitt (nichts davon ist umgesetzt — Nutzerentscheid)

1. **P9:** „eilig“-Fassung behalten (Ironie mit Effekt 14), Einsatz ≈ 1 s später sprechen (s. o.). Variante „Chef“ bleibt in `narration_scenes.json`.
2. **P7:** Pause „//“ nach „Das Nest?“ bei der Aufnahme wirklich ≈ 0,8 s halten — in ihr startet der Storch.
3. **Dichte:** nach der gemeinsamen Beurteilung entscheiden, ob 04 (Tropfen) und 09 (Schwäne) bleiben.
4. **Seg. 40, 43, 46** (Effekte 12, 13, 14) enden 1–3 Frames vor dem Schnitt: beim Music Cut diese Einstellungen nicht kürzen, sonst Effektdauer anpassen.

## Nach Aufnahme, Musik und Music Cut neu positionieren (S12)

`python3 scripts/capcut-draft/timeline_sync.py naturoparc` → `python3 scripts/playful/fx_batch.py naturoparc table`: die Spalte **Einfügen bei** ist die neue Position (aus Clip + Quellzeit berechnet). Overlay (`.mov`) und Ton (`_sfx.wav`) in CapCut an diese Zeit schieben, vom Ende zum Anfang. Neu rendern nur bei „nicht im Schnitt“, gekürzter Einstellung oder neuem Bildausschnitt (Standards §17.8).

## Einfügetabelle (automatisch)

<!-- fx_batch:start -->
Automatisch erzeugt von `scripts/playful/fx_batch.py naturoparc table` aus Entwurf `1124` (30 fps, 00:03:26:20). Nicht von Hand ändern — Inhalt und Anker stehen in `src/naturoparc/overlays/effects.json`.

| # | Marker | Effekt | Art | Inhalt-Anker | **Einfügen bei** (Timeline jetzt) | Dauer | Segment | Dateien (Basisname) | Priorität | Status |
|---|---|---|---|---|---|---|---|---|---|---|
| 01 | Marker 27 | Parkplatz: Los geht's | Animation + SFX (freigegeben) | `0004@2.27` | 00:00:35:26 | 2.00 s (60 F) | 10 | `naturoparc-overlay-01_los-gehts` | – | approved |
| 02 | Marker 30 | Schildkröte: Und ich? | Animation + SFX | `0014@29.03` | 00:00:53:16 | 2.20 s (66 F) | 16 | `naturoparc-overlay-02_und-ich` | A | draft |
| 03 | Marker 06 | Koi-Teich: Blubb blubb | Animation + SFX | `0017@0.4` | 00:01:03:20 | 2.20 s (66 F) | 19 | `naturoparc-overlay-03_blubb` | B | draft |
| 04 | Marker 31 | Trinkpause: durstiges Gesicht | Animation + SFX | `0021@2.6` | 00:01:11:09 | 2.53 s (76 F) | 21 | `naturoparc-overlay-04_tropfen` | C | draft |
| 05 | Marker 10 | Forscherwand: Storch, von innen | Animation + SFX | `0027@0.1` | 00:01:22:03 | 2.00 s (60 F) | 24 | `naturoparc-overlay-05_storch-von-innen` | B | rejected |
| 16 | Marker 32 | Mistkäfer: Iiih! | Animation + SFX | `0028@18.6` | 00:01:26:25 | 1.33 s (40 F) | 25 | `naturoparc-overlay-16_insekten` | B | draft |
| 17 | Marker 36 | Nutrias: mampf mampf | Animation + SFX | `0033@7.73` | 00:01:33:09 | 1.53 s (46 F) | 28 | `naturoparc-overlay-17_mampf` | B | draft |
| 06 | Marker 29 | Frösche: Froschchor | Animation + SFX | `0034@1.93` | 00:01:37:26 | 2.20 s (66 F) | 29 | `naturoparc-overlay-06_froschchor` | A | approved |
| 07 | Marker 13 | Otter: Platscher + Applaus | Animation + SFX | `0037@3.1` | 00:01:46:20 | 1.33 s (40 F) | 32 | `naturoparc-overlay-07_otter-belohnung` | B | draft |
| 08 | Marker 33 | Storchennest: Wo sind die Eier? | Animation + SFX | `0039@74.1` | 00:01:56:01 | 1.67 s (50 F) | 35 | `naturoparc-overlay-08_eier` | A | draft |
| 09 | Marker 23 | Schwarze Schwäne: Frisur sitzt | Animation + SFX | `0041@19.57` | 00:02:00:19 | 2.00 s (60 F) | 36 | `naturoparc-overlay-09_frisur-sitzt` | B | approved |
| 10 | Marker 34 | Ente: Party im Bach | Animation + SFX | `0042@3.8` | 00:02:06:04 | 2.00 s (60 F) | 37 | `naturoparc-overlay-10_ententanz` | A | draft |
| 11 | Marker 24 | Sinnespfad: riechen | Animation + SFX | `0043@4.33` | 00:02:13:28 | 1.67 s (50 F) | 39 | `naturoparc-overlay-11_riechen` | A | approved |
| 12 | Marker 25 | Sinnespfad: tasten (barfuß) | Animation + SFX | `0044@8.47` | 00:02:18:04 | 1.60 s (48 F) | 40 | `naturoparc-overlay-12_tasten` | A | approved |
| 13 | Marker 18 | Wackelbrücke: Achtung, wackelig! | Animation + SFX | `0052@9.7` | 00:02:23:16 | 1.80 s (54 F) | 43 | `naturoparc-overlay-13_wackelig` | A | approved |
| 14 | Marker 35 | Schwein: total zufrieden | Animation + SFX | `0053@16.9` | 00:02:30:29 | 1.60 s (48 F) | 46 | `naturoparc-overlay-14_zufrieden` | B | draft |
| 15 | Marker 26 | Ziege: Herzen beim Kraulen | Animation + SFX | `0054@1.6` | 00:02:37:12 | 2.00 s (60 F) | 48 | `naturoparc-overlay-15_herzen` | B | draft |
<!-- fx_batch:end -->

## CapCut-Einfügetabelle (finale Dateien, automatisch)

<!-- fx_insert:start -->
Automatisch erzeugt von `scripts/playful/fx_batch.py naturoparc insert` aus Entwurf `1124` (30 fps, 00:03:26:20). Nur freigegebene Effekte; Dateien in `out/naturoparc/overlays/final/`. Zeiten = Timeline jetzt (Inhalt-Anker), nicht die CapCut-Marker.

| Nr. | Effekt | **Einfügen bei** | Ende | Dauer | Animation (Overlay-Spur) | Soundeffekt (Audiospur) | Hinweis |
|---|---|---|---|---|---|---|---|
| 01 | Parkplatz: Los geht's | **00:00:35:26** | 00:00:37:26 | 2.00 s (60 F); Ton 1.7 s | `naturoparc-overlay-01_parking-start.mov` | `naturoparc-overlay-01_parking-start_sfx.wav` | final seit 2026-11-29 (Datei unverändert wiederverwendet, 1920×1080 – CapCut skaliert auf das Projektformat); endet 1 Frame vor dem Schnitt; P1 beginnt danach |
| 02 | Schildkröte: Und ich? | **00:00:53:16** | 00:00:55:22 | 2.20 s (66 F); Ton 2.7 s | `naturoparc-overlay-02_und-ich.mov` | `naturoparc-overlay-02_und-ich_sfx.wav` | nach P2; Gesicht folgt der kleinen Schildkröte |
| 03 | Koi-Teich: Blubb blubb | **00:01:03:20** | 00:01:05:26 | 2.20 s (66 F); Ton 2.4 s | `naturoparc-overlay-03_blubb.mov` | `naturoparc-overlay-03_blubb_sfx.wav` | Kinderhände im Bild: Blasen liegen zwischen Händen und Koi |
| 04 | Trinkpause: durstiges Gesicht | **00:01:11:09** | 00:01:13:25 | 2.53 s (76 F); Ton 2.7 s | `naturoparc-overlay-04_tropfen.mov` | `naturoparc-overlay-04_tropfen_sfx.wav` | stille Stelle, P3 beginnt danach |
| 16 | Mistkäfer: Iiih! | **00:01:26:25** | 00:01:28:05 | 1.33 s (40 F); Ton 1.6 s | `naturoparc-overlay-16_insekten.mov` | `naturoparc-overlay-16_insekten_sfx.wav` | endet vor dem Schwenk zu den anderen Röhren |
| 17 | Nutrias: mampf mampf | **00:01:33:09** | 00:01:34:25 | 1.53 s (46 F); Ton 1.8 s | `naturoparc-overlay-17_mampf.mov` | `naturoparc-overlay-17_mampf_sfx.wav` | Kau-Striche an den Mäulern der zwei fressenden Nutrias |
| 06 | Frösche: Froschchor | **00:01:37:26** | 00:01:40:02 | 2.20 s (66 F); Ton 2.4 s | `naturoparc-overlay-06_froschchor.mov` | `naturoparc-overlay-06_froschchor_sfx.wav` | liegt genau auf Marker 29 |
| 07 | Otter: Platscher + Applaus | **00:01:46:20** | 00:01:48:00 | 1.33 s (40 F); Ton 2.8 s | `naturoparc-overlay-07_otter-belohnung.mov` | `naturoparc-overlay-07_otter-belohnung_sfx.wav` | Platscher bei Frame 0/1 = Abtauchen des Otters (Hauptteil, nicht Hook); Hände klatschen bis kurz nach dem Schnitt 01:47:26 |
| 08 | Storchennest: Wo sind die Eier? | **00:01:56:01** | 00:01:57:21 | 1.67 s (50 F); Ton 2.0 s | `naturoparc-overlay-08_eier.mov` | `naturoparc-overlay-08_eier_sfx.wav` | endet vor dem Schnitt zu den Schwänen (01:57:22) |
| 09 | Schwarze Schwäne: Frisur sitzt | **00:02:00:19** | 00:02:02:19 | 2.00 s (60 F); Ton 1.9 s | `naturoparc-overlay-09_frisur-sitzt.mov` | `naturoparc-overlay-09_frisur-sitzt_sfx.wav` |  |
| 10 | Ente: Party im Bach | **00:02:06:04** | 00:02:08:04 | 2.00 s (60 F); Ton 2.4 s | `naturoparc-overlay-10_ententanz.mov` | `naturoparc-overlay-10_ententanz_sfx.wav` | Drehpfeile um die weiße Ente links im Bach |
| 11 | Sinnespfad: riechen | **00:02:13:28** | 00:02:15:18 | 1.67 s (50 F); Ton 1.8 s | `naturoparc-overlay-11_riechen.mov` | `naturoparc-overlay-11_riechen_sfx.wav` | folgt der Hand/dem Schwenk |
| 12 | Sinnespfad: tasten (barfuß) | **00:02:18:04** | 00:02:19:22 | 1.60 s (48 F); Ton 1.7 s | `naturoparc-overlay-12_tasten.mov` | `naturoparc-overlay-12_tasten_sfx.wav` | endet 1 Frame vor dem Schnitt – Einstellung nicht kürzen |
| 13 | Wackelbrücke: Achtung, wackelig! | **00:02:23:16** | 00:02:25:10 | 1.80 s (54 F); Ton 1.8 s | `naturoparc-overlay-13_wackelig.mov` | `naturoparc-overlay-13_wackelig_sfx.wav` | endet genau am Schnitt; Bögen folgen der Trittplatte – Einstellung nicht kürzen/verschieben |
| 14 | Schwein: total zufrieden | **00:02:30:29** | 00:02:32:17 | 1.60 s (48 F); Ton 2.6 s | `naturoparc-overlay-14_zufrieden.mov` | `naturoparc-overlay-14_zufrieden_sfx.wav` | Oink läuft ≈ 0,5 s über den Schnitt 02:32:17 (gewollt, sonst dort ausblenden); P9 soll direkt davor enden |
| 15 | Ziege: Herzen beim Kraulen | **00:02:37:12** | 00:02:39:12 | 2.00 s (60 F); Ton 2.7 s | `naturoparc-overlay-15_herzen.mov` | `naturoparc-overlay-15_herzen_sfx.wav` | letzter Gag, danach Abschied mit Originalton |
<!-- fx_insert:end -->
