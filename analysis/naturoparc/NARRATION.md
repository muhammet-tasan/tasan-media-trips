# NaturOparC — Erzählung und Sprechertexte (Prozessstufe S7, Version 2 zur Aufnahme)

Stand 2026-12-03 · Entwurf `1124` mit eingefügtem Markenintro (gespeichert 2026-12-03 20:46, 30 fps, 3:25:12). Regeln: `docs/PRODUCTION_STANDARDS.md` §15 (verbindlicher TASAN-Erzählstil, Sprechanteil, Humor), §4 (Hook still), §17 (Effektmarker).
**Entscheidung 2026-12-02 (Nutzer):** Abschlussreview des Rohschnitts übersprungen, Rohschnitt und Hook freigegeben (nur dieses Video). Version 1 (Konzept, 45–55 % Sprechanteil) → Git-Verlauf; Version 2 setzt die Vorgaben vom 2026-12-03 um (≈ 32 %, Wir-Form bei Erlebnissen, Humor an den Effektmarkern).

**Arbeitsweise:** Texte und Anker stehen in `narration_scenes.json` (Inhaltsanker `Clip@Sekunde im Originalclip`). Nach jeder Schnittänderung: `python3 scripts/capcut-draft/timeline_sync.py naturoparc` (was hat sich wirklich geändert?) → `python3 scripts/narration/narration_plan.py plan naturoparc --write` (Zeiten, Fenster, Reserven in diesem Dokument neu). Einzelnen Satz prüfen: `… narration_plan.py words "<Text>"`.

## 1. Erzählbogen (als ein Text gelesen)

> *(Route Check)* Unser Ziel: ein Tierpark mitten in den Elsässer Weinbergen. … Gut zu wissen: Hunde müssen draußen bleiben – und im Winter hat der Park geschlossen.
> *(Intro, Ankunft — still)* Angefangen hat hier alles mit einem Vogel: dem Storch. Der war im Elsass damals fast verschwunden.
> *(Schildkröten)* Viele dieser Schildkröten waren mal Haustiere. Hier dürfen sie bleiben. *(Nachzüglerin, Enten, Koi — still)*
> *(Storchenwiese)* Und der Storch? Ist zurück: Dutzende wilde Paare brüten hier – freiwillig. *(Forscherwand — still)*
> *(Nutria)* Ein Otter? Nein – eine Nutria. *(Tunnel)* Den echten gibt's im Tunnel – mit etwas Geduld. *(Otter — still)* Auch Otter waren im Elsass verschwunden. Die ersten Rückkehrer kamen von hier.
> *(Nest)* Das Nest? … Leer. Ab in den Süden. *(Enten — still)*
> *(Sinnespfad)* Jetzt sind wir dran: riechen, tasten, balancieren. *(Deckel, Zaun, Brücke — still)*
> *(Mini-Bauernhof)* Letzte Station: der Mini-Bauernhof. Hier hat's jemand eilig. *(Ziegen — still)*
> *(Review Check)* Lohnt sich der Ausflug? Wir haben Hunderte Bewertungen gelesen. …

**Zwei Fäden, je mit Frage und Auflösung:** Storch (Gründung → „Und der Storch? Ist zurück“ → leeres Nest als Pointe) und Otter (Nutria-Verwechslung → „mit etwas Geduld“ → Otter erscheint still → Rückkehr-Satz greift „verschwunden“ aus dem Storch-Faden auf). Die Schildkröten sind ein Einzelsatz mit Haltung. **Gestrichen gegenüber Version 1:** Jahreszahlen (1976/1991/1998), Feldhamster (nicht im Bild), „Labyrinth der Sinne“, regionale Rassen, Saisondatum, Parkfläche — interessant, aber kein Mehrwert in der Szene. Alles, was der Review Check sagt (kleine Kinder, kein Zoo, Schatten, Fütterungszeiten, Französisch, Preis), kommt im Hauptteil nicht vor.

## 2. Humor, Animation, Stille (Effektmarker)

| Marker | Moment | Lösung | Warum |
|---|---|---|---|
| M27 Parkplatz | Animation 01 „Los geht's“ (fertig) | kein Text, P1 beginnt erst danach | die Animation ist der Startschuss |
| M05 Nachzüglerin | kleine Schildkröte schwimmt hinterher | **Animation + SFX allein**, P2 endet vorher | Pointe ist im Bild; ein Satz würde sie vorwegnehmen |
| M06 Koi | Kinderhände im Wasser | **Originalton** | Erlebnis wirkt über Lachen und Wasser |
| M07 Wassertropfen | Schild an der Efeuwand | Animation, kein Text | kurzer Übergang |
| M10 Forscherwand | Skelett, Gläser, Röhren | Animation, kein Text | Bilder sind selbst erklärend |
| M12 Frösche | auf dem Seerosenblatt | Animation; P4 („Ein Otter? Nein – eine Nutria.“) endet vorher | Sprach-Gag und Bild-Gag nicht stapeln |
| M13 Otter | taucht hinter Algen auf | **Stille/Musik**; P5 „mit etwas Geduld“ bereitet vor | die Belohnung braucht keinen Kommentar |
| M14 Storchennest | leeres Nest | **Text bereitet vor, Pause trägt die Pointe**: „Das Nest? // (Animation) Leer. Ab in den Süden.“ | Humor durch Timing; SFX erst nach der Frage |
| M23 Schwäne | putzen sich | Animation/SFX, kein Text | |
| M15 Enten | Ente badet | **Originalton** (Planschen) | |
| M24/M25/M18 | Riech-Deckel, Zaun, Wackelbrücke | P8 kündigt an, danach nur Animation/SFX | Aufzählung „riechen, tasten, balancieren“ = Vorschau, die Bilder lösen ein |
| M22 Schwein | Schwein am Stall | P9 „Hier hat's jemand eilig.“ bereitet vor, Pointe = Animation/SFX | im Schnitt prüfen, ob das Schwein dort läuft — sonst Alternative „Und hier wohnt der Chef.“ |
| M26 Ziege | wird gestreichelt | Originalton/Musik | Abschied vom Rundgang |

## 3. Aufnahmehinweise

- **Energie:** wach und zugewandt wie im Gespräch mit Freunden, nicht moderiert; kurze Sätze locker, Pointen trocken. Lieber jeden Satz einzeln mehrmals aufnehmen als den ganzen Text am Stück.
- **Zeichen:** **fett** = Betonung, `/` = kurze Pause (≈ 0,3 s), `//` = lange Pause (≈ 0,8 s).
- **Reserve:** jede Passage hat mindestens 0,5 s bzw. 15 % Luft bei 2,4 Wörtern/s — natürliches Tempo reicht, nicht hetzen. Wird ein Satz länger, gilt: Szene in CapCut verlängern oder Satz kürzen, nie schneller sprechen.
- **Review Check:** die Texte RV0–RV5 ersetzen die Entwürfe in `REVIEW_CHECK.md` §14 (gekürzt auf das Zeitfenster je Abschnitt; Zitate werden nie vorgelesen). Nach der Aufnahme `voiceOverDauer` je Abschnitt prüfen (S8).

## 4. Sprechertexte (automatisch erzeugt)

<!-- narration_plan:start -->
Automatisch erzeugt von `scripts/narration/narration_plan.py plan --write` aus Entwurf `1124` (30 fps, 00:03:25:12); Sprechtempo 2.4 Wörter/s. Nicht von Hand ändern — Texte und Anker stehen in `narration_scenes.json`.

**Sprechanteil Hauptteil** (00:00:32:18–00:02:41:11, 128.8 s): 41.0 s ≈ **32 %** (Ziel 25–35 %, Standards §15).

### Szenen

| Szene | Zeitbereich | Dauer | Effektmarker (am Inhalt) | Sprechertext |
|---|---|---|---|---|
| A Hook | 00:00:00:00–00:00:09:21 | 9.7 s | – | — still: Hook ohne Sprechertext (§4), Musik + Whooshes |
| B Route Check | 00:00:09:21–00:00:28:18 | 18.9 s | – | RC1, RC2 |
| B2 Markenintro | 00:00:28:18–00:00:32:18 | 4.0 s | – | — still: Klanglogo |
| C Ankunft: Eingang, Parkplatz | 00:00:32:18–00:00:40:09 | 7.7 s | M27 00:00:35:26 | P1 |
| D Weiden und Teiche | 00:00:40:09–00:00:48:00 | 7.7 s | – | P1 |
| E Schildkröten | 00:00:48:00–00:00:57:05 | 9.2 s | M05 00:00:53:19 | P2 |
| F Wasservögel | 00:00:57:05–00:01:03:23 | 6.6 s | – | — still: Nachzüglerin-Pointe (M05) ausklingen lassen, Entengeräusche |
| G Koi-Teich mit Kindern | 00:01:03:23–00:01:11:09 | 7.5 s | M06 00:01:03:23 | — still: Erlebnis, Originalton Wasser + Kinder (M06) |
| H Wasser-Station | 00:01:11:09–00:01:14:21 | 3.4 s | M07 00:01:11:09 | — still: Übergang, Animation M07 |
| I Storchenwiese | 00:01:14:21–00:01:22:15 | 7.8 s | – | P3 |
| J Forscherwand und Insektenröhren | 00:01:22:15–00:01:32:29 | 10.5 s | M10 00:01:22:15 | — still: Bilder sprechen für sich, Animation M10; Feldhamster gestrichen (nicht im Bild) |
| K Nutrias und Seerosen | 00:01:32:29–00:01:41:00 | 8.0 s | M12 00:01:38:11 | P4 |
| L Otter-Tunnel | 00:01:41:00–00:01:55:12 | 14.4 s | M13 00:01:46:28 | P5, P6 |
| M Storchennest und schwarze Schwäne | 00:01:55:12–00:02:03:11 | 8.0 s | M14 00:01:55:25, M23 00:02:00:21 | P7 |
| N Enten im Bach | 00:02:03:11–00:02:09:02 | 5.7 s | M15 00:02:04:12 | — still: Planschen = Originalton (M15) |
| O Sinnespfad und Wackelbrücke | 00:02:09:02–00:02:24:12 | 15.3 s | M24 00:02:14:03, M25 00:02:17:25, M18 00:02:22:13 | P8 |
| P Mini-Bauernhof: Schweine | 00:02:24:12–00:02:34:26 | 10.5 s | M22 00:02:30:15 | P9 |
| Q Mini-Bauernhof: Ziegen | 00:02:34:26–00:02:41:11 | 6.5 s | M26 00:02:37:03 | — still: Streicheln = Erlebnis (M26), Abschied vom Rundgang |
| R Rückweg + Review Check | 00:02:41:11–00:03:25:12 | 44.0 s | – | RV0, RV1, RV2, RV3, RV4, RV5 |

### Sprechertexte

| # | Zeitbereich | Szene | Sprechertext | Wörter | geschätzt | verfügbar | Reserve | Energie / Emotion | Animation / Marker |
|---|---|---|---|---|---|---|---|---|---|
| RC1 | 00:00:11:06–00:00:16:03 | B | Unser Ziel: / ein Tierpark mitten in den **Elsässer Weinbergen**. | 9 | 4.0 s | 4.9 s | +0.9 s ✓ | neugierig, Aufbruch; Lächeln in der Stimme | spricht, während Titel und Ort erscheinen; endet vor „Parkplatz kostenlos“ |
| RC2 | 00:00:20:15–00:00:28:09 | B | Gut zu wissen: / **Hunde** müssen draußen bleiben – / und im **Winter** hat der Park geschlossen. | 14 | 6.4 s | 7.8 s | +1.4 s ✓ | sachlich-freundlich, kurzer Tipp unter Freunden | Fahrzeiten erscheinen nur im Bild, nicht vorlesen |
| P1 | 00:00:38:06–00:00:47:04 | C/D | Angefangen hat hier alles mit **einem** Vogel: / dem **Storch**. // Der war im Elsass damals fast **verschwunden**. | 16 | 7.8 s | 8.9 s | +1.2 s ✓ | ruhig erzählend, kleine Spannung — öffnet den Storchen-Faden | nach Animation 01 (M27), erst wenn sie fertig ist |
| P2 | 00:00:48:09–00:00:53:16 | E | Viele dieser Schildkröten waren mal **Haustiere**. / Hier dürfen sie **bleiben**. | 10 | 4.5 s | 5.2 s | +0.8 s ✓ | warm, leicht schmunzelnd | danach Stille: Nachzüglerin (M05) ist die Pointe — Animation + SFX, kein Kommentar |
| P3 | 00:01:15:00–00:01:22:00 | I | Und der Storch? / Ist **zurück**: / Dutzende wilde Paare brüten hier – **freiwillig**. | 11 | 5.2 s | 7.0 s | +1.8 s ✓ | aufgeweckt, kleine Pointe auf „freiwillig“ | nach M07; schließt den Faden aus P1 |
| P4 | 00:01:33:05–00:01:36:08 | K | Ein **Otter**? / Nein – eine **Nutria**. | 5 | 2.4 s | 3.1 s | +0.7 s ✓ | verschmitzt, Frage und Antwort knapp | Seerosen danach ohne Sprache, Frösche (M12) als Animation |
| P5 | 00:01:41:06–00:01:46:02 | L | Den **echten** gibt's im Tunnel – / mit etwas **Geduld**. | 8 | 3.6 s | 4.9 s | +1.2 s ✓ | leise, gespannt | endet, wenn der Otter auftaucht; M13 = Stille/Musik, die Belohnung |
| P6 | 00:01:48:20–00:01:54:29 | L | Auch Otter waren im Elsass **verschwunden**. / Die ersten Rückkehrer kamen von **hier**. | 12 | 5.3 s | 6.3 s | +1.0 s ✓ | ruhig, ein Hauch Stolz | nach dem Otter-Moment, über den Tunnelbildern (Kombinationsclips: Inhalt vom Nutzer bestätigen) |
| P7 | 00:01:55:16–00:02:00:10 | M | Das Nest? // **Leer**. / Ab in den **Süden**.<br>*Alternative:* Das Nest? // **Leer**. / Störche im Nest gibt's hier im **Frühling** und **Sommer**. (Besuchertipp statt Gag, ≈ 1,5 s länger — nur, wenn die Schwäne-Szene länger stehen bleibt) | 7 | 4.0 s | 4.8 s | +0.8 s ✓ | trocken-humorvoll; „Leer“ kurz und tief | M14: die lange Pause ist die Bühne für die Animation (z. B. „leer“-Gag) — SFX erst nach „Das Nest?“ · im Fenster: Marker 14 |
| P8 | 00:02:09:11–00:02:13:26 | O | Jetzt sind **wir** dran: / riechen, / tasten, / **balancieren**. | 7 | 3.8 s | 4.5 s | +0.7 s ✓ | energisch, Aufzählung mit Schwung, steigend | danach Stille: Deckel (M24), Zaun (M25), Wackelbrücke (M18) leben von Animation/SFX |
| P9 | 00:02:24:21–00:02:30:10 | P | Letzte Station: / der Mini-Bauernhof. // Hier hat's jemand **eilig**.<br>*Alternative:* Letzte Station: / der Mini-Bauernhof. // Und hier wohnt der **Chef**. (falls das Schwein im Bild nicht läuft) | 8 | 4.4 s | 5.6 s | +1.2 s ✓ | locker, Augenzwinkern | bereitet M22 (Schwein) vor; Pointe = Animation/SFX, nicht weiterreden |
| RV0 | 00:02:41:17–00:02:46:08 | R | Lohnt sich der Ausflug? / Wir haben **Hunderte** Bewertungen gelesen. | 9 | 4.0 s | 4.7 s | +0.7 s ✓ | direkt, neugierig — neuer Abschnitt | Review-Check-Intro |
| RV1 | 00:02:46:17–00:02:51:11 | R | Das größte Lob kommt von Familien mit **kleinen** Kindern. | 9 | 3.8 s | 4.8 s | +1.1 s ✓ | positiv, warm | Abschnitt 1; danach ≥ 1,5 s nur Musik zum Lesen des Zitats |
| RV2 | 00:02:53:02–00:02:58:29 | R | Kein klassischer **Zoo** – / und nicht jedes Tier lässt sich **blicken**. | 10 | 4.5 s | 5.9 s | +1.4 s ✓ | ehrlich, ruhig | Abschnitt 2 |
| RV3 | 00:03:00:20–00:03:05:29 | R | Ideal bei **Hitze**. / Über **Regentage** schreibt kaum jemand. | 8 | 3.6 s | 5.3 s | +1.7 s ✓ | leicht, sachlich | Abschnitt 3 |
| RV4 | 00:03:07:20–00:03:14:17 | R | **Tipp**: Fütterungen laufen zu festen Zeiten. / Erklärt wird allerdings nur auf **Französisch**. | 12 | 5.3 s | 6.9 s | +1.6 s ✓ | hilfsbereit, Tipp betonen | Abschnitt 4 |
| RV5 | 00:03:16:11–00:03:22:02 | R | Zwölf fünfzig für Erwachsene. / Wer nur kurz bleibt, zahlt **viel**. | 10 | 4.5 s | 5.7 s | +1.2 s ✓ | nüchtern, ehrlich, ohne Wertung in der Stimme | Abschnitt 5; danach euer Fazit nur, wenn ihr es selbst sprecht |
<!-- narration_plan:end -->

## 5. Offene Punkte

- **Kombinationsclips** 00:01:48:11–00:01:55:12 (P6) sind im Entwurf nicht lesbar — P6 setzt Bilder aus dem Otter-Tunnel voraus.
- **P9:** laut `MARKER_ANALYSIS.md` (2026-11-28) geht das Schwein an M22 **langsam, Schnauze am Boden** — „Hier hat's jemand eilig“ passt nicht. Empfehlung: Alternative „Und hier wohnt der **Chef**.“ übernehmen (Nutzerentscheid offen, 2026-12-03). **Neue Empfehlung aus der Effektphase S8 (2026-12-03, ersetzt die vorige):** die ursprüngliche Fassung „Hier hat's jemand **eilig**.“ behalten — Effekt 14 gibt dem langsamen Schwein Tempo-Linien, die Ironie wird so eindeutig; bei der Aufnahme so platzieren, dass „eilig“ unmittelbar vor 00:02:30:12 endet (Einsatz ≈ 00:02:25:20 statt 00:02:24:21). Beide Fassungen bleiben erhalten; Entscheidung beim Nutzer (`EFFECTS.md` Nr. 14).
- **Fazit nach dem Review Check:** nur wenn ihr es selbst sprecht (nie erfinden); dafür müsste die letzte Szene über 00:03:25:12 hinaus verlängert werden.
- **Effektmarker** stehen in CapCut 13–34 Frames vor ihrem Inhalt (Marker-Check 2026-12-03) — nicht verschieben; die Effekte sind am Inhalt verankert, Einfügezeiten liefert `fx_batch.py naturoparc table` (nach Aufnahme und Music Cut neu, Stufe S12).
- **P7 (aus Effektphase S8):** die lange Pause „//“ nach „Das Nest?“ bei der Aufnahme wirklich ≈ 0,8 s halten — in ihr fliegt der gezeichnete Storch aus dem Nest (Effekt 08); die Alternative mit Frühling/Sommer passt nicht zum Abflug-Gag.
- **Effekte S8 (2026-12-03):** 11 Animationen + 1 reiner Soundeffekt gebaut, Zusammenspiel mit jeder Passage in `analysis/naturoparc/EFFECTS.md`; außer P9/P7 (oben) erfordert kein Effekt eine Textänderung. Texte dieses Dokuments sind unverändert.
- **Saison:** RC2 sagt nur „im Winter geschlossen“ (zeitlos); genaue Daten vor Veröffentlichung auf naturoparc.fr prüfen, falls im Text/Beschreibung erwähnt.

## 6. Faktenquellen (abgerufen 2026-12-02)

| Aussage | Quelle |
|---|---|
| Gründung 1976 als „Parc des Cigognes“, seit 2016 NaturOparC, 5 ha | naturoparc.fr/parc, naturoparc.fr |
| 1976 nur 9 wilde Storchenpaare im Elsass; Storchenprogramm 1976–2015 | naturoparc.fr/missions/conservation |
| wilde Kolonie in den Weiden, „une soixantaine de nids“; Störche frei; Jungvögel ziehen ab Mitte August, Zug Anfang September beendet, Rückkehr im Februar; etwa 15 Standvögel bleiben | naturoparc.fr/animaux/cigogne-blanche |
| Otter in den 1980ern aus Elsässer Flüssen verschwunden; 1991 erste französische Otterzucht; 1998 erste Auswilderung in Frankreich (Elsass), bis 2001 | naturoparc.fr/missions/conservation (Tierseite nennt abweichend „six loutres“ — keine Zahl verwenden) |
| Florida-Schildkröten: ausgesetzte Haustiere, invasive Art, Aufnahmebecken seit 2001, mehrere Hundert seit 2005, bedrohen die Europäische Sumpfschildkröte | naturoparc.fr/animaux/tortue-a-tempes-rouges |
| Nutria/Ragondin aus Südamerika, für Pelz eingeführt, gezeigt zur Unterscheidung vom Otter | naturoparc.fr/animaux/ragondin |
| Feldhamster seit 2006, erste Auswilderungen 2018 | naturoparc.fr/missions/conservation |
| Mini-Farm mit regionalen Rassen (Elsässer Hühner/Gänse), seit 2019 Zwergschweine; „Labyrinthe des Sens“ | naturoparc.fr/activites |
| Hunde verboten, kostenloser Hundebereich am Eingang | naturoparc.fr/infos-pratiques |
| Winterpause, Wiedereröffnung 20. März 2027 | naturoparc.fr (Startseite, Stand 2026-12-02 — vor Veröffentlichung erneut prüfen) |

Nicht verwendet (nicht belegt): Gesamtzahl der Störche im Park, aktuelle Paarzahl im Elsass, Fischarten im Aquarium (Stör nur aus dem Bild), Herkunft der schwarzen Schwäne, Otter-Futtermenge.
