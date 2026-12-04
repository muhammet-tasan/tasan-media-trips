# NaturOparC — Veröffentlichung (S13)

Stand 2026-12-05. Regeln: `docs/PRODUCTION_STANDARDS.md` §18 (Thumbnail-Standard), Ablauf `docs/PRODUCTION_PROCESS.md` S13.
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

## 2. Varianten

Dateien (3840×2160-JPG + 1280×720-JPG < 2 MB + PNG-Master): `out/naturoparc/thumbnail/export/naturoparc-thumb-<id>_3840.jpg`, Kopie in `capcut/2026 - Naturoparc Colmar/Thumbnail/TASAN-Thumbnails/`. Vergleich: `_vergleich.jpg`. Konfiguration: `src/naturoparc/thumbnails.json` (Studio → Ordner *Thumbnails*).

| Id | Idee | Text |
|---|---|---|
| A-blickkontakt | fotografisch, ohne Text: Stör schaut in die Kamera | — |
| B-anstellen | Storytelling/Humor: Schildkröten mit Nummernmarken 1–5 | „Bitte hinten anstellen.“ |
| C-feldnotiz | Editorial/Swiss Grid: Foto links, Papierspalte rechts | „Hörner. Panzer. Schnäbel.“ + „Ein Tierpark zum Anfassen, mitten im Elsass.“ |
| D-preis-linse | Information + eigenes Zeichen: Linse mit Ortsring, Preis als Antwort auf den Titel | „Eintritt 12,50 €“ (Erwachsene; Kinder 3–11 J.: 9 €; Quelle naturoparc.fr 2026, `TRIP_INFO.md`) |
| E-bestimmungstafel | neuartig: Feldbuch-Tafel mit vier nummerierten Exemplaren | „Wer wohnt hier?“ + Legende |

## 3. Bewertung (gestalterische Einschätzung 1–10, keine CTR-Prognose)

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

## 4. Empfehlung A/B-Test (YouTube „Test & Compare“, bis 3 Varianten)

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
