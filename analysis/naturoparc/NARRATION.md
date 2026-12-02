# NaturOparC — Erzählkonzept (Prozessstufe S7, Entwurf 1 zur Freigabe)

Stand 2026-12-02 · Grundlage: gespeicherter CapCut-Entwurf `1124` (gespeichert 2026-12-02 22:55, 30 fps, Hauptspur 49 Segmente / 2:54:03, Review Check als Overlay ab 00:02:37:11 bis 00:03:19:21), alle Segmente visuell gesichtet (Anfangs-/Mitte-/Endbild je Segment), `TRIP_INFO.md`, `REVIEW_CHECK.md` (Voice-over v4), `effect_markers.json`, offizielle Website naturoparc.fr (Quellen unten). Regeln: `docs/PRODUCTION_STANDARDS.md` §15 (Erzählung), §4 (Hook ohne Sprechertext), §16 (Musik/Originalton), §17 (Effektmarker).
Zeitgerüst automatisch: `python3 scripts/narration/narration_plan.py plan naturoparc` (Szenen in `narration_scenes.json`; Marker am Inhalt verortet). **Status: Konzept — die endgültigen Sprechertexte folgen nach Freigabe.**

**Entscheidung 2026-12-02 (Nutzer):** Abschlussreview des Rohschnitts übersprungen, Rohschnitt und Hook gelten als freigegeben (nur für dieses Video).

## 1. Grundidee

**Kernbotschaften:** (1) Ein kleiner Park mit großer Artenschutz-Geschichte — gegründet, als es im Elsass fast keine Störche mehr gab. (2) Ein Ausflug, der vor allem Familien mit kleinen Kindern Freude macht — ehrlich eingeordnet erst im Review Check.

**Drei Erzählfäden statt Einzelkommentare** (Zuschauerbindung: Frage früh stellen, später auflösen):
1. **Storchen-Faden:** Gründung 1976 „für einen einzigen Vogel“ (D) → Storchenwiese: 9 wilde Paare 1976, heute eine wilde Kolonie in den Weiden (I) → Nest vom Turm: leer, weil die Störche Anfang September schon Richtung Süden ziehen — zurück im Februar (M). Löst das leere Nest auf, das sonst wie eine Enttäuschung wirkt.
2. **Otter-Faden:** „Das ist kein Otter“ — Nutrias aus Südamerika, bewusst zum Unterscheiden gezeigt (K) → Otter-Tunnel: in den 1980ern aus den Elsässer Flüssen verschwunden, hier 1991 Frankreichs erste Otterzucht, 1998 die erste Auswilderung (L) → dann Stille, wenn der Otter auftaucht.
3. **Tiere, die hier ein zweites Zuhause bekommen:** Florida-Schildkröten — ausgesetzte Haustiere, die der Park aufnimmt (E/F); Feldhamster-Zucht seit 2006 (J).

**Was bewusst nicht im Hauptteil gesagt wird** (steht im Review-Check-Voice-over, keine Dopplung): kleine Kinder/Mitmachstationen, „kein klassischer Zoo“, Schatten, Fütterungszeiten + nur Französisch, Preis.

**Stil-Vorschlag:** ruhig, informativ, persönlich in der „Wir“-Form nur bei eigenen Erlebnissen; kurze Sätze; Zahlen sparsam (höchstens eine pro Szene). Sprechanteil Hauptteil ≈ 45–55 % — der Park lebt von Originalton (Wasser, Enten, Kinder) und Tiermomenten.

## 2. Szenenübersicht (Timeline-Zeiten des aktuellen Entwurfs)

Verfügbare Sprechdauer = Szenendauer − 0,3 s Einstieg − 0,5 s Ausklang − bewusst frei gehaltene Zeit; ≈ 2,4 Wörter/s.

| Zeitbereich | Szeneninhalt | Vorgeschlagenes Erzählthema | Inhaltlicher Mehrwert | Verfügbare Sprechdauer | Bewusste Sprechpausen |
|---|---|---|---|---|---|
| 00:00:00:00–00:00:09:21 · A Hook (Seg. 1–6) | Stör im Aquarium, Trittsteine, Otter, Barsch, schwarze Schwäne, Schildkröten | **kein Sprechertext** (§4) | Neugier über Bild und Musik | 0 s | ganz — Musik, Whooshes |
| (neu, ~6,7 s) Markenintro | TASAN-Intro nach dem Hook (parallele Branding-Session, noch nicht im Schnitt) | kein Sprechertext | Kennung | 0 s | ganz — Klanglogo |
| 00:00:09:21–00:00:28:18 · B Route Check (Seg. 7) | Karte, Anfahrt, Parkplatz/Bus-Infos | Lage in den Weinbergen zwischen Riquewihr und Ribeauvillé, gut mit den Weindörfern kombinierbar; **Saison: Winterpause, 2027 wieder ab 20. März** | Orientierung + entscheidende Planungsinfo, die nicht in der Grafik steht; Grafik-Zahlen werden nicht vorgelesen | ≈ 15 s (36 Wörter) | erste ~3 s (Grafik baut sich auf), Pause, wenn die Fahrzeiten erscheinen |
| 00:00:28:18–00:00:36:09 · C Ankunft (Seg. 8–10) | Eingangsschild, Parkplatz im Baumschatten | Hunde bleiben draußen — kostenlose Hundeplätze am Eingang | praktische Info, die Familien mit Hund vorher wissen müssen | ≈ 5 s (11 Wörter), vor oder nach dem Overlay | 00:00:31:26–00:00:33:26 frei für Overlay 01 „Los geht's!“ |
| 00:00:36:09–00:00:44:00 · D Weiden und Teiche (Seg. 11–12) | Weidenteich, Weg durchs Laub | **Storchen-Faden, Frage:** 1976 gegründet — als „Storchenpark“, für einen einzigen Vogel; heute 5 Hektar Naturpark | Einordnung, was dieser Park ist; Spannungsbogen bis I/M | ≈ 7 s (16 Wörter) | Ausklang über dem Teichbild |
| 00:00:44:00–00:00:53:05 · E Schildkröten (Seg. 13–15) | Schildkröten am Ufer und auf dem Stamm, kleine Nachzüglerin schwimmt heran | **Florida-Schildkröten:** ehemalige Haustiere, oft ausgesetzt; der Park nimmt sie seit 2001 auf | überraschender Hintergrund, Haltung „nicht aussetzen“ | ≈ 5 s (11 Wörter) | 00:00:49:19–00:00:53:05 Nachzüglerin (Marker 05) ohne Sprache |
| 00:00:53:05–00:00:59:23 · F Wasservögel (Seg. 16–17) | Enten am Ufer | Fortsetzung E: mehrere Hundert Schildkröten seit 2005 — ausgesetzt verdrängen sie heimische Arten (Europäische Sumpfschildkröte) | Abschluss des Gedankens, konkreter Naturschutz-Bezug | ≈ 6 s (13 Wörter), optional | Ausklang mit Entengeräusch |
| 00:00:59:23–00:01:07:09 · G Koi-Teich (Seg. 18–19) | Kinder halten Hände ins Wasser, Koi kommen | **kein Sprechertext** | Erlebnismoment wirkt über Originalton (Wasser, Kinder) | 0 s | ganz (Marker 06) |
| 00:01:07:09–00:01:10:21 · H Wasser-Station (Seg. 20) | Wassertropfen-Schild an der Efeuwand | kein Sprechertext (Übergang) | Atempause zwischen Erlebnis und Storch-Thema | 0 s (2,6 s möglich) | ganz (Marker 07) |
| 00:01:10:21–00:01:18:15 · I Storchenwiese (Seg. 21–22) | Gräser, Wiese mit weißen Vögeln in der Ferne | **Storchen-Faden, Antwort:** 1976 nur noch 9 wilde Storchenpaare im Elsass → Zucht und Auswilderung bis 2015 beendet, weil sich eine wilde Kolonie in den Weiden niedergelassen hat (rund 60 Nester) | erklärt, warum die Störche frei herumlaufen; die Vögel sind im Bild klein — der Text gibt ihnen Bedeutung | ≈ 7 s (16 Wörter) | kurzer Ausklang |
| 00:01:18:15–00:01:28:29 · J Lernstationen (Seg. 23–26) | Storchenskelett-Tafel, Gläser, Insektenröhren (Libelle, Skarabäus, Eidechse, Tausendfüßler) | **Tier, das man nicht sieht:** Feldhamster — der Park züchtet ihn seit 2006, seit 2018 werden Tiere ausgewildert | Hintergrund, den man vor Ort leicht übersieht | ≈ 8 s (18 Wörter) | 2 s über den Röhren (Marker 10) |
| 00:01:28:29–00:01:37:00 · K Nutrias + Seerosen (Seg. 27–28) | Nager fressen Gemüse auf dem Stein; Seerosenteich | **Otter-Faden, Frage:** „Kein Otter“ — Nutrias, aus Südamerika für Pelz eingeführt; gezeigt, damit man sie vom Otter unterscheiden lernt; Überleitung „den echten suchen wir gleich“ | korrigiert eine typische Verwechslung, baut Erwartung auf | ≈ 5 s (12 Wörter), kann vom Nutria-Bild in den Teich laufen | Seerosenteich mit Fröschen (Marker 12) ohne Sprache |
| 00:01:37:00–00:01:51:12 · L Otter-Tunnel (Seg. 29–33) | Otter-Schild, Tunnel mit Unterwasserfenstern, Otter schwimmt (Seg. 31–33, zwei Kombinationsclips nicht lesbar) | **Otter-Faden, Antwort:** in den 1980ern aus den Elsässer Flüssen verschwunden; hier 1991 Frankreichs erste Otterzucht, 1998 die erste Auswilderung in Frankreich | großer Hintergrund in einem Satz; lädt den Otter-Moment emotional auf | ≈ 7 s (15 Wörter), nur Seg. 29–30 | ab ~00:01:41:19: Otter schwimmt (Marker 13) — Stille/Musik |
| 00:01:51:12–00:01:59:11 · M Storchennest vom Turm (Seg. 34–35) | großes leeres Nest in der Weide, danach schwarze Schwäne im Gras | **Storchen-Faden, Auflösung:** das Nest ist leer, weil die Störche Anfang September schon Richtung Süden ziehen; zurück im Februar → wer Störche im Nest sehen will, kommt zwischen Frühjahr und Sommer | macht aus dem leeren Nest eine Information + Besuchstipp | ≈ 5 s (12 Wörter), Text darf über den Schnitt in die Schwäne laufen | Schwäne putzen sich (Marker 23) ohne Sprache |
| 00:01:59:11–00:02:05:02 · N Enten im Bach (Seg. 36) | Ente badet und schlägt mit den Flügeln | **kein Sprechertext** | Originalton (Planschen), Humor | 0 s | ganz (Marker 15) |
| 00:02:05:02–00:02:20:12 · O Sinnespfad (Seg. 37–42) | Riech-Station mit Deckeln, Barfußpfad am Holzzaun, Wackelbrücke über grünem Wasser | kurz: der Park nennt das „Labyrinth der Sinne“ — riechen, tasten, balancieren (nur benennen, nicht beschreiben) | Name + Zweck; Rest gehört dem Erlebnis | ≈ 8 s (20 Wörter), empfohlen nur ~4 s | Deckel (Marker 24), Zaun (Marker 25), Brücke (Marker 18) ohne Sprache |
| 00:02:20:12–00:02:30:26 · P Mini-Farm: Schweine (Seg. 43–46) | Stall, Schwein trabt und wühlt | **Mini-Farm:** alte Haustierrassen aus der Region (Elsässer Hühner und Gänse) — seit 2019 auch Zwergschweine | regionale Einordnung, kleine Pointe | ≈ 7 s (15 Wörter) | Schwein (Marker 22) ohne Sprache |
| 00:02:30:26–00:02:37:11 · Q Mini-Farm: Ziegen (Seg. 47–48) | Kinderhand streichelt die Ziege, Zwergziege im Stall | **kein Sprechertext** | Erlebnismoment, Abschied vom Rundgang | 0 s | ganz (Marker 26) |
| 00:02:37:11–00:03:19:21 · R Review Check (Seg. 49 + Overlay 42,3 s) | Rückweg zum Auto (16,7 s), darüber Review-Check-Overlay | **Review-Check-Voice-over v4** (Intro + 5 Erkenntnisse, `REVIEW_CHECK.md`), danach optional euer Fazit („Und wie war es bei uns?“) | Abschluss mit Besuchererfahrungen | ≈ 41 s (Texte stehen schon) | Zitat-Karten werden nie vorgelesen (§14.4) |

**Summe:** ≈ 199,7 s Timeline (plus Markenintro); Sprechertext im Hauptteil (B–Q, 147,7 s) höchstens ≈ 80 s ≈ 55 % (bei knapper Formulierung eher 45 %), davon 6 Szenen ganz ohne Sprache (A, G, H, N, Q + Markenintro); im Review Check ≈ 35 s.

## 3. Musik und Originalton (Vorbereitung S9)

- **Musikorientiert:** Hook + Route Check (Musik liegt schon, „Elegant Travel Background“ bis 00:00:28:18), Otter-Moment (L), Ende des Rundgangs (Q).
- **Erzählungsorientiert:** D–F, I–M, P — leise Musik unter dem Sprechertext, Platz für die Stimme.
- **Originalton führen:** G Koi/Kinder, N Enten, Q Ziegen; Musik dort zurücknehmen oder aussetzen.

## 4. Abhängigkeiten und offene Punkte

- **Markenintro** (parallele Session) kommt nach dem Hook und verschiebt alle Zeiten ab B um seine Dauer; die Szenen sind an Clips verankert — nach dem Einfügen `narration_plan.py plan naturoparc` neu laufen lassen.
- **Review Check:** das Overlay (42,3 s) läuft **25,6 s über die letzte Videoszene hinaus** (00:02:54:03–00:03:19:21 ohne Bild) → Hintergrundaufnahmen in CapCut ergänzen (Vorschläge je Abschnitt in `REVIEW_CHECK.md`: `0052`, `0041`, `0042`, `0037`, `0002`) oder Szene R verlängern.
- **Route Check:** Dauer 18,9 s bleibt vorläufig; nach der Aufnahme an den Sprechtext anpassen (S8).
- **Kombinationsclips** Seg. 32–33 (Otter-Tunnel) sind im Entwurf nicht lesbar; Annahme: weiterer Otter-Tunnel — bitte bestätigen.
- **Fazit** des Nutzers nach dem Review Check: optional, nur wenn ihr es sprecht (nie erfinden).
- **Zu bestätigen:** Störche auf der Wiese (I) sind im Bild klein und nicht sicher bestimmbar — der Text spricht über die Kolonie, nicht über „diese Störche“.

## 5. Quellen (abgerufen 2026-12-02)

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

## 6. Fragen zur Freigabe

1. **Perspektive:** „Wir“-Form bei eigenen Erlebnissen (empfohlen) oder durchgehend neutral?
2. **Dichte:** ≈ 45–55 % Sprechanteil im Hauptteil mit sechs stillen Szenen — passt das, oder lieber weniger (nur Storch- und Otter-Faden)?
3. **Themen:** alle drei Fäden (Storch, Otter, aufgenommene Tiere) — oder einen streichen? Saison-Hinweis im Route Check ja/nein?
