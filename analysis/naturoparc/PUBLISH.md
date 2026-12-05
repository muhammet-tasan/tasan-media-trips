# NaturOparC — Veröffentlichung (S13)

Stand 2026-12-05 (Runde 2). Regeln: `docs/PRODUCTION_STANDARDS.md` §18 (Thumbnail-Standard), Ablauf `docs/PRODUCTION_PROCESS.md` S13.
**Titelfavorit (Nutzer, unverändert):** NaturOparC bei Colmar – Lohnt sich der Ausflug mit Kindern?
Videodauer laut Entwurf `1124`: 3:19.

## 1. Thumbnail — Motivanalyse

Kandidaten: 48 Stills aus 22 Originalclips (`thumbnail_candidates.json`, `python3 scripts/thumbnail/frames.py naturoparc`), Kontaktbogen `out/naturoparc/thumbnail/frames/_candidates_sheet.jpg`. Grundlage waren alle Analysen (`content_review.md`, `CREATIVE_MOMENTS.md`, `HOOK.md`, `EFFECTS.md`), nicht nur der Hook.

| Motiv (Clip @ s) | Stärke | Schwäche | Urteil |
|---|---|---|---|
| Stör im Aquarium-Tunnel, Auge + Barteln in Grossaufnahme (0020 @ 55,4) | Blickkontakt eines urtümlichen Tiers, sofort lesbar, unerwartet für einen „Familienpark“; warme Töne heben sich im grünen Feed ab | unter Wasser leicht weich (in Feedgrösse unsichtbar) | **stärkstes Einzelmotiv** |
| Schildkröten aufgereiht auf gebogenem Stamm (0014 @ 0,8) | grafische Linie, Humor („Warteschlange“), passt zum Effekt „Und ich?“ | Tiere klein → braucht Zoom + Marken | stark für Storytelling |
| Kinderhand über Ziegenhörnern, Aufsicht (0054 @ 0,6) | Familienbezug ohne Gesicht (§2), Nähe zum Tier, starke Diagonalen | Bewegungsunschärfe an der Hand gering | stark für Editorial |
| Schwarze Schwäne mit roten Schnäbeln (0051 @ 1,4) | Rot-Grün-Komplementärkontrast, sehr scharf | Köpfe gesenkt | gut als Kreisausschnitt |
| Schildkröten nah mit Nachzügler (0014 @ 30–33) | Charakter, Geschichte | etwas unruhig | gut als Detail |
| Storchennest vom Turm (0039 @ 75,6) | Storch-Thema des Parks | Nest leer (Störche Anfang September bereits gezogen) | nicht als Hauptmotiv |
| Störche in der Wiese (0022/0024) | Thema | zu weit weg | nein |
| Otter (0037 @ 3,5–5) | Publikumsliebling | grünes, trübes Wasser, nur Silhouette | nein |
| Koi + Kinder (0017) | Interaktion | erkennbare Kindergesichter (§2) | nein |
| Nutrias mit Gemüse (0033 @ 8) | Humor | kleines Motiv, Schattenflecken | Reserve |

## 2. Runde 2 (abgelehnt 2026-12-05) — drei Compositing-Varianten

> **Nutzerentscheidung 2026-12-05:** Runde 2 ebenfalls abgelehnt („sehr schlecht“); der Nutzer lässt die Thumbnails mit ChatGPT erstellen. Die Dateien F/G/H bleiben als Archiv in `out/naturoparc/thumbnail/export/` und im CapCut-Ordner; die A/B-Empfehlung unten ist hinfällig. Konflikt mit §18 (keine KI-Bildinhalte) klärt der Nutzer.

**Runde 1 (A–E) hat der Nutzer vollständig abgelehnt** (wirkten wie Folien, Broschüren, Preis-/Bestimmungstafeln, Standbilder; Tiere zu klein). Lessons: `docs/LEARNINGS.md` → Thumbnail; Regeln überarbeitet: `docs/PRODUCTION_STANDARDS.md` §18 (Feldnotiz verworfen, Designsprache noch offen).

Recherche vor dem Entwurf: YouTube-Suchen „Tierpark Ausflug mit Kindern“, „zoo vlog family“, „Elsass Ausflugsziele“ selbst angesehen (Befund §18.2). Ein Konkurrenzvideo (Kalisto Tierpark) heisst fast gleich: „Lohnt sich dieser Ausflug mit Kindern?“ — unser Thumbnail muss sich direkt daneben behaupten.

Dateien: `out/naturoparc/thumbnail/export/naturoparc-thumb-<id>_3840.jpg` (+ `_1280.jpg`, PNG-Master), Vergleich `_vergleich.jpg`; Kopie in `capcut/2026 - Naturoparc Colmar/Thumbnail/TASAN-Thumbnails/`. Konfiguration `src/naturoparc/thumbnails.json` (Studio → *Thumbnails/Thumb-naturoparc*). Freisteller: `scripts/thumbnail/cutout.py` (Stör 0020 @ 55,4; Schildkröte 0014 @ 31,1; Schwan 0051 @ 1,4; Schwein 0053 @ 41), Platten: Teichweg 0008 @ 6, Fachwerkhaus 0006 @ 5,8, Schildkröten-Stamm 0014 @ 31,1.

| Id | Rolle | Idee | Text |
|---|---|---|---|
| F-urzeitfisch | spektakulär | Der Stör bricht riesig aus seinem dunklen Aquariumfenster in den sonnigen Park; Blickkontakt mit dem Urzeit-Auge | „URZEIT-FISCH!“ + Sticker „mitten im Elsass“ |
| G-und-ich | Neugier / originelle Idee | Die echte Gag-Szene des Videos: drei Schildkröten belegen den Stamm, der Nachzügler — stark vergrössert im Vordergrund — fragt per Sprechblase | „UND ICH?!“ |
| H-ab-ins-elsass | Familien / Tagesausflug | Rotes Elsässer Fachwerk, Mutter und Kind von hinten auf dem Weg in den Park (unscharf, privat), vorne schwarzer Schwan und Hängebauchschwein | „AB INS ELSASS!“ |

Fakten: Störe gelten als „lebende Fossilien“ (Familie seit rund 200 Mio. Jahren) → „Urzeit-Fisch“ ist sachlich gedeckt; NaturOparC liegt in Hunawihr (Elsass); alle gezeigten Tiere und Orte kommen im Video vor. Grafische Übertreibung (Stör ragt aus dem Fenster, Schildkröte vergrössert, Tiere vor dem Haus zusammengestellt) ist als Gestaltung erkennbar und behauptet kein anderes Erlebnis.

### Bewertung Runde 2 (selbstkritisch, 1–10, gestalterische Einschätzung, keine CTR-Prognose)

| Kriterium | F | G | H |
|---|---|---|---|
| Aufmerksamkeit unter professionellen Thumbnails | 9 | 8 | 6 |
| Lust auf einen Besuch | 6 | 6 | 8 |
| Sofort verständlich | 8 | 8 | 7 |
| Wow-Effekt | 8 | 6 | 4 |
| Wirkung auf dem Smartphone (168–390 px) | 9 | 9 | 5 |
| Emotion | 7 | 8 | 6 |
| Professionelle Wirkung | 7 | 7 | 6 |
| Nicht KI-generisch | 8 | 9 | 8 |
| **Mittel** | **7,8** | **7,6** | **6,3** |

**Ehrliche Schwächen:**
- **F:** Ein Aquariumfisch verspricht Staunen, aber keinen Familien-Ausflugstag. Das Aquariumfenster ist hinter dem riesigen Fisch nur als dunkler Rahmen lesbar. Bei 100 % sind die Videostills weich (im Feed unsichtbar).
- **G:** Stärkste Geschichte, aber **kein Ortsbezug** (Titel trägt ihn). Die Schildkröte ist 3× vergrössert und bei 100 % aquarellig. Der Gag ist aus dem Video, wird also eingelöst.
- **H:** Am klarsten familienbezogen und mit Elsass-Code. In 168 px wird der schwarze Schwan zum Fleck, die Familie verschwindet. Das Schwein steht in hartem Fleckenlicht, das Compositing ist sichtbar. Professionell ist es nur mittel, im Feed die schwächste der drei.
- **Alle:** Grundlage sind 4K-Videostills, keine Fotos; ein Profi-Compositor würde noch Licht angleichen (Randlicht, Farbtemperatur der Freisteller) und Masken von Hand nacharbeiten.

### Empfehlung A/B-Test

**F + G + H** — drei klar verschiedene Hypothesen:
- **F:** Spektakel / Tierblick
- **G:** Humor / Neugier
- **H:** Familie / Elsass-Ausflug

**F zuerst hochladen**, weil F die stärkste Feedwirkung hat. Wenn nur zwei Varianten getestet werden sollen: F + G. Voraussetzung: Video nicht „Made for Kids“; Titel während des Tests nicht ändern.

## R1. Runde 1 (abgelehnt 2026-12-05) — Archiv

Dateien getrennt aufbewahrt: `out/naturoparc/thumbnail/export/runde1-abgelehnt/`, CapCut `Thumbnail/TASAN-Thumbnails/runde1-abgelehnt/`; Konfiguration `src/naturoparc/thumbnails_runde1.json` (Studio-Ordner *Thumb-naturoparc-runde1*). Die Selbstbewertung unten war zu positiv (Mittel 8,0–8,5 bei vollständiger Ablehnung) — Anlass für die selbstkritischere Bewertung in Runde 2.

### R1.1 Varianten

Dateien (3840×2160-JPG + 1280×720-JPG < 2 MB + PNG-Master): `out/naturoparc/thumbnail/export/naturoparc-thumb-<id>_3840.jpg`, Kopie in `capcut/2026 - Naturoparc Colmar/Thumbnail/TASAN-Thumbnails/`. Vergleich: `_vergleich.jpg`. Konfiguration: `src/naturoparc/thumbnails.json` (Studio → Ordner *Thumbnails*).

| Id | Idee | Text |
|---|---|---|
| A-blickkontakt | fotografisch, ohne Text: Stör schaut in die Kamera | — |
| B-anstellen | Storytelling/Humor: Schildkröten mit Nummernmarken 1–5 | „Bitte hinten anstellen.“ |
| C-feldnotiz | Editorial/Swiss Grid: Foto links, Papierspalte rechts | „Hörner. Panzer. Schnäbel.“ + „Ein Tierpark zum Anfassen, mitten im Elsass.“ |
| D-preis-linse | Information + eigenes Zeichen: Linse mit Ortsring, Preis als Antwort auf den Titel | „Eintritt 12,50 €“ (Erwachsene; Kinder 3–11 J.: 9 €; Quelle naturoparc.fr 2026, `TRIP_INFO.md`) |
| E-bestimmungstafel | neuartig: Feldbuch-Tafel mit vier nummerierten Exemplaren | „Wer wohnt hier?“ + Legende |

### R1.2 Bewertung (damals)

| Kriterium | A | B | C | D | E |
|---|---|---|---|---|---|
| Aufmerksamkeit | 9 | 8 | 6 | 7 | 7 |
| Neugierpotenzial | 8 | 8 | 7 | 7 | 8 |
| Mobile Erkennbarkeit | 9 | 7 | 7 | 8 | 7 |
| Authentizität | 10 | 10 | 10 | 9 | 10 |
| Gestalterische Qualität | 7 | 7 | 9 | 8 | 8 |
| Originalität | 8 | 8 | 7 | 8 | 9 |
| Eigenständigkeit | 8 | 8 | 8 | 9 | 9 |
| Markenidentität | 4 | 6 | 9 | 8 | 9 |
| Übereinstimmung mit dem Inhalt | 9 | 9 | 9 | 7 | 9 |
| Freiheit von KI-Ästhetik | 10 | 9 | 10 | 10 | 10 |
| Zusammenspiel mit dem Titel | 7 | 8 | 8 | 9 | 8 |
| **Mittel** | **8,1** | **8,0** | **8,2** | **8,2** | **8,5** |

Begründungen kurz: **A** gewinnt jede Feedgrösse (ein Auge, ein Tier, warmes Licht), trägt aber kaum Marke und keinen Familienbezug. **B** ist der witzigste Bezug zum Video (Effekt „Und ich?“); die Schildkröten sind in 168 px klein. **C** ist die hochwertigste Editorial-Fläche, im Feed ruhiger. **D** beantwortet die Titelfrage mit einem Fakt — stark für Eltern, die rechnen; der Preis ist zugleich der Streitpunkt der Rezensionen (Review Check). **E** ist am eigenständigsten und zeigt die Vielfalt; Risiko: wirkt wie ein Lernposter, wenn der Zuschauer Action erwartet.

### R1.3 Damalige A/B-Empfehlung (hinfällig)

**A + D + E**: drei klar verschiedene Hypothesen — *Bildstärke ohne Text* (A) vs. *Fakt zur Titelfrage* (D) vs. *Vielfalt als Feldbuch* (E). Erste Variante = Standard bei unklarem Ergebnis → **A zuerst hochladen**. B ist die Reserve für einen zweiten Test (gegen den Gewinner). Voraussetzung: Video **nicht** als „Made for Kids“ markiert (sonst kein Test möglich); Titel während des Thumbnail-Tests nicht ändern.

## 5. Titel

Favorit bleibt. Optionaler späterer Titeltest (getrennt vom Thumbnail-Test, eine Variable pro Test): **„NaturOparC bei Colmar: Lohnt sich der Tierpark mit Kindern?“** — „Tierpark“ ist der Suchbegriff, mit dem Familien die Kategorie sofort einordnen; gleiche Länge, gleiche Frage. Risiko: weckt Zoo-Erwartungen, die laut Rezensionen enttäuschen können → deshalb nur als Test, nicht als Ersatz.

## 6. Offen

- Beschreibung (mit Quellen der Fakten), Kapitel, Tags — nach Voice-over (S9) und finalem Export.
- Endscreen in YouTube Studio.

## A/B-Ergebnisse

| Datum | Test (Varianten) | Gewinner | Watch-Time-Anteil | Label | Laufzeit | Erkenntnis |
|---|---|---|---|---|---|---|
| | | | | | | |
