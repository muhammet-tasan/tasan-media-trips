# TASAN MEDIA Trips — Produktionsprozess (gilt für jedes Video)

Fester Ablauf mit klaren Stufen, damit jedes Video gleich aufgebaut ist, schneller entsteht und sich Schritt für Schritt verfeinern lässt. Die Skills lesen diese Datei: **`/my-next-task` sagt anhand dieses Prozesses, der Prioritätsregeln unten und der Belege im Projekt, welche Aufgabe jetzt dran ist** — niemand muss das jedes Mal neu überlegen. **Dies ist die einzige gültige Produktionsreihenfolge**; andere Dokumente verweisen hierher statt eine eigene Reihenfolge zu führen.

Zusammenspiel der Dokumente:
- **Dieses Dokument** = *in welcher Reihenfolge, mit welcher Priorität und welchen Abhängigkeiten* (Stufen, Wer, Voraussetzung, Erkennung, Ergebnis, Automatisierungsstand).
- `docs/PRODUCTION_STANDARDS.md` = *wie gut* (Kanal-Positionierung, Privatsphäre, Hook, Storytelling, Grafikkatalog, Review-Regeln, §13 Remotion-Entwicklungsprozess, §14 Review Check, **§15 Erzählung & Sprechertext, §16 Musik & Music Cut, §17 Effektmarker & Effektphase**).
- `docs/BROLL_GUIDELINES.md` = *wie* Remotion-Informationsgrafiken gebaut werden.
- `docs/LEARNINGS.md` = Erkenntnisse, Tipps, Tricks aus allen Videos — wird nach jeder Stufe/Session ergänzt und beim Planen der nächsten Stufe gelesen.
- `PROJECT_STATUS.md` → `## ▶ Active Video` hält fest, **bei welcher Stufe** das aktive Video steht (Feld *Process step*).

Rollen: **Nutzer** = kreative Entscheidungen, Schnitt in CapCut (Story Cut und Music Cut, inkl. Auswahl/Platzierung der Hintergrundaufnahmen, Hintergrundeffekte, Platzierung der Grafiken), Sprechen des Voice-overs, Musikauswahl, Setzen der Effektmarker, finale Tonabmischung, Color Grading. **Claude** = Analyse, Recherche, Vorschläge, Fragen, Sprechertext-Entwürfe, **Musikstrukturanalyse der gewählten Musikdatei mit Schnittempfehlungen (S10)**, Prüfung der Effektmarker, Remotion-Grafiken und -Animationen als transparente, footage-unabhängige, modulare Overlays (Arbeitsteilung: PRODUCTION_STANDARDS §10), Dokumentation. Claude baut keinen Rohschnitt, erzeugt keine CapCut-Projekte und schreibt nie in einen CapCut-Entwurf (nur lesend).

## Grundsätze

1. **Inhalt vor Feinschliff (seit 2026-12-01).** Meilenstein **„inhaltlich vollständige Fassung“** = S1–S8 erledigt: Story Cut steht, Hook, Intro/Outro und Informationssequenzen sind im Schnitt, Erzählung/Voice-over liegt. Erst danach Musik-Feinschnitt und Effekte. Erfahrung aus NaturOparC: Route Check, Markenintro und die erste Playful-Animation entstanden früh mit vielen Iterationen, während Erzählung und Videoabschluss fehlten; Overlays hängen an Timecodes, die sich mit jeder Schnittänderung verschieben.
2. **Zwei getrennte Schnittphasen (seit 2026-12-02).** **Story Cut** (S2–S4): Szenenauswahl, Geschichte, Dramaturgie, Reihenfolge, Informationsvermittlung, Zuschauerbindung — muss noch nicht auf die Musik synchronisiert sein. **Music Cut** (S10): erst nach Erzählung und Musikauswahl werden relevante Szenenwechsel, Bewegungen und Highlights gezielt auf musikalische Ereignisse gelegt. Inhalt, natürliche Bewegung, Sprechertext und Dramaturgie haben dabei Vorrang; nicht jeder Schnitt gehört auf einen Beat (Standards §16).
3. **Musikstrategie: erzählungsorientiert vs. musikorientiert (seit 2026-12-02).** Erzählungsorientierte Sequenzen: erst Erzählung + Voice-over (S7/S8), dann Musik (S9). Musikorientierte Sequenzen (Hook, cinematische Naturaufnahmen, Montagen, emotionale Highlights): Musik darf schon im Story Cut gewählt werden, damit der Schnitt auf sie abgestimmt wird. Natürliche Umgebungsgeräusche bewusst erhalten; nicht jede Szene braucht Musik oder Sprechertext (Standards §16).
4. **Effekte erst nach dem Music Cut (seit 2026-12-02).** Der Nutzer denkt im Rohschnitt nicht über Animationen und Soundeffekte nach; Effektstellen werden erst in S11 markiert und in S12 gemeinsam analysiert (Standards §17). Marker sind an den **Inhalt** verankert (`analysis/<slug>/effect_markers.json`), nicht an die Timeline.
5. **Angefangenes zu Ende bringen, bevor Neues beginnt** — ein Arbeitsstrang, der auf eine Freigabe wartet, wird abgeschlossen (Freigabe einholen), statt parallel einen weiteren zu öffnen.
6. **Unabhängiges darf früh laufen.** Was nicht vom Schnitt abhängt, kann jederzeit vorgezogen werden: Recherche (S1), Review-Check-Recherche, Route Check (Dauer wird nach dem Voice-over angepasst), Kanal-Bausteine (Markenintro/Wasserzeichen, Review-Check-Komponente), Thumbnail-Ideen. Was an Timecodes oder Sprechtext hängt (Overlays an Szenen, Grafikdauern), wartet.
7. **Erledigtes nicht wiederholen.** Ist eine Stufe belegt erledigt (Spalte „Erledigt, wenn“), wird sie nicht neu begonnen; nach Schnittänderungen wird nur geprüft, ob ihre Ergebnisse noch passen (Marker-Prüfung, Grafikdauern, Overlay-Timecodes).
8. **Abweichungen sind erlaubt, wenn sie fachlich sinnvoll sind** — der Nutzer darf jederzeit umpriorisieren; `/my-next-task` nennt die Abweichung in einem Satz und folgt. Jede bewusste Abweichung wird im Videoabschnitt von `PROJECT_STATUS.md` mit Grund festgehalten (PRODUCTION_STANDARDS §8).

## Die Stufen (Reihenfolge seit 2026-12-02)

| # | Stufe | Wer | Voraussetzung | Erledigt, wenn (Belege) | Ergebnis |
|---|---|---|---|---|---|
| S1 | **Rohmaterial- und Ausflugszielanalyse** — (a) Rohmaterial sichten (optional, unterstützend), (b) Ausflugsziel- und Besucheranalyse + Reise-Infos mit Quellen (Standards §14.1) | Claude (`scripts/footage-analysis/`, Recherche), Nutzer bestätigt | Rohmaterial im `Raw/`-Ordner | (a) `analysis/<slug>/content_review.md` · (b) `analysis/<slug>/TRIP_INFO.md` | übersehene Szenen auffindbar; Fakten + Besucherfragen für Erzählung, Grafiken, Review Check |
| S2 | **Manueller Rohschnitt (Story Cut)** — Szenenauswahl, Reihenfolge, kurze sinnvolle Schnitte; keine Musik-Synchronisation nötig, keine Effektgedanken | **Nutzer** in CapCut | S1 (a) hilfreich, nicht zwingend | CapCut-Entwurf hat Schnitte | Rohschnitt |
| S3 | **KI-gestützter Rohschnitt-Review** (Schleife) — Dramaturgie, Bildqualität, Zuschauerbindung, Szenenlänge, Information, B-Roll-Platzierung | Claude `/my-review-roughcut` → Nutzer setzt um (von hinten nach vorn) → Claude: kurzes visuelles Abschlussreview | S2 | `ROUGHCUT_REVIEW*.md` + Nutzer meldet „Schnitt steht“ | Story Cut steht |
| S4 | **Hook** — 6–10 s stärkste Momente, grundsätzlich ohne Sprechertext; musikorientiert: Musik für den Hook darf hier gewählt und der Hook auf sie geschnitten werden | Claude schlägt vor (`analysis/<slug>/HOOK.md`, Standards §4), Nutzer baut ein | S3 (Hauptteil steht, damit Hook-Momente nicht direkt danach wiederkehren) | Hook im Entwurf, Nutzer bestätigt | Einstieg steht |
| S5 | **Intro und Outro** — Markenintro/Wasserzeichen (Kanal-Baustein), Videoabschluss-Rahmen (letzte Szene, Abspann/Endscreen) | Claude baut Kanal-Bausteine (§13), Nutzer platziert | S4 (Intro folgt auf den Hook) | Intro und Abschlussbereich im Entwurf | Rahmen des Videos |
| S6 | **Informationssequenzen** — Route Check, Review Check (Videoabschluss, §14), weitere Katalog-Grafiken (Cost/Planning/Trip Check) nach Informationswert | Claude: Grafik-Plan → Inhalt freigeben → bauen (§13, `/my-review-check`), Nutzer platziert | S1 (b) Fakten; S3 (Platz im Schnitt) | Exporte in `out/<slug>/`, im Entwurf platziert (Dauer vorläufig) | Informationsgrafiken im Schnitt |
| — | *Zwischenstand: Videostruktur steht* (S2–S6) | | | | Grundlage der Erzählung |
| S7 | **Erzählkonzept und Sprechertext** — welche Szenen Erklärung brauchen, Zusatzinfos, Fakten, Übergänge, Szenen ohne Sprache, bewusste Pausen, Zuschauerbindung; zeitbasierte Texte mit Dauer, Betonung, Pausen | Claude schlägt vor (Standards §15), **Nutzer entscheidet** | S2–S6 (Struktur + Infosequenzen, deren Sprechtexte mitgeplant werden) | `analysis/<slug>/NARRATION.md` freigegeben | Sprechertext pro Timecode |
| S8 | **Voiceover-Aufnahme und Integration** — aufnehmen, anlegen; danach Dauer der Infosequenzen an den Sprechtext anpassen (Route Check `timing`, Review Check `voiceOverDauer`) | Nutzer (Aufnahme, Platzierung), Claude (Grafikdauern neu rendern) | S7 | Voice-over-Clips im Entwurf (Claude erkennt sie lesend als Audio-Clips), Grafikdauern angepasst | **Meilenstein: inhaltlich vollständige Fassung** |
| S9 | **Auswahl und Platzierung der Hintergrundmusik** — pro Abschnitt: Musik, Umgebungston oder Stille | Nutzer wählt; Claude schlägt Charakter/Tempo pro Abschnitt vor (Standards §16) | S8 (Musik richtet sich nach der Erzählung; Ausnahme musikorientierte Sequenzen) | Musik-Clips im Entwurf | Musikbett |
| S10 | **Musiksynchronisation und musikalischer Feinschnitt (Music Cut)** | Claude: `python3 scripts/music-cut/music_cut.py recommend <slug>` → Empfehlungstabelle; Nutzer entscheidet und schneidet | S9 | `analysis/<slug>/MUSIC_CUT.md` + Nutzer meldet „Music Cut fertig“ | Schnitt final (Timecodes stabil) |
| S11 | **Markierung der gewünschten Effektstellen** | **Nutzer** setzt CapCut-Marker; Claude: `python3 scripts/capcut-draft/marker_check.py <slug>` und trägt neue Marker mit Inhalt in `effect_markers.json` ein | S10 | `effect_markers.json` vollständig, Marker-Prüfung ohne „verschoben“ | Effektliste mit stabilen Timecodes |
| S12 | **Animationen, visuelle Effekte und Soundeffekte** — gemeinsam analysieren, passende Effektart vorschlagen, bauen, einbauen | Claude `/my-playful-animation` bzw. §13 (`/my-motion-design`), Nutzer wählt Reihenfolge und baut ein | S11 | Dateien in `out/<slug>/overlays/final/`, Timecodes im Status | Effekte im Schnitt |
| S13 | **Finales Audio-Mixing** — Voice-over, Musik (Ducking), Originalton, SFX, Lautheit | Nutzer in CapCut (Claude analysiert hier kein Audio) | S12 (alle SFX liegen) | Nutzer meldet „Ton fertig“ | gemischter Ton |
| S14 | **Color Grading und Qualitätskontrolle** — Grading pro Clip, finale Prüfung (Privatsphäre §2, Tempo, Untertitel, Quellenangaben, Overlays), Export | Nutzer gradet/exportiert; Claude `/my-review-roughcut` (finale Runde, Bild) | S13 (Grading darf ab S10 parallel laufen) | Prüfliste abgehakt, finaler Export | veröffentlichungsfertiges Video |
| S15 | **Thumbnail, Titel, Beschreibung, Kapitel, Tags und Veröffentlichung** | Claude schlägt 3 Varianten vor, Nutzer entscheidet und lädt hoch | S14 (Thumbnail aus gegradeten Frames; Ideen dürfen früher gesammelt werden) | `analysis/<slug>/PUBLISH.md`, Video online | veröffentlicht |
| S16 | **Lessons Learned und Workflow-Optimierung** (`/my-retrospective`) | Claude + Nutzer | S15 | neue Einträge in `docs/LEARNINGS.md`, Prozess ggf. angepasst, Registry-Status `done` | Prozess wird besser |

## Begründung der Reihenfolge (kritische Prüfung 2026-12-02)

Grundlage ist der Vorschlag des Nutzers (16 Schritte); übernommen mit diesen dokumentierten Präzisierungen:
- **S1 umfasst auch die Recherche** (früher S0): Besucherfragen und Fakten werden für Informationssequenzen (S6), Erzählung (S7) und Review Check gebraucht und hängen nicht vom Schnitt ab — daher ganz am Anfang, parallel zur Rohmaterialsichtung.
- **Hook (S4) nach dem Review:** Der Hook nutzt das ganze Material und darf keine Momente vorwegnehmen, die direkt danach kommen — das lässt sich erst beurteilen, wenn der Hauptteil steht. Der Hook ist die musikorientierte Ausnahme: Musik und Hook entstehen zusammen.
- **Informationssequenzen (S6) vor der Erzählung, aber Dauer erst nach dem Voice-over (S8):** Inhalt und Platz der Grafiken prägen die Struktur, auf der die Erzählung aufbaut; die *Dauer* folgt dem Sprechtext (Learning Mulhouse: Route Check wuchs von 8 auf 16 s). Deshalb in S6 mit vorläufiger Dauer platzieren und in S8 anpassen; die Sprechtexte der Infosequenzen entstehen in S7 zusammen mit dem Rest.
- **Musik (S9) nach dem Voice-over:** Musik soll der Erzählung Raum lassen; musikorientierte Sequenzen sind die Ausnahme (Grundsatz 3).
- **Music Cut (S10) vor den Effektmarkern (S11):** Jede Schnittverschiebung verschiebt Inhalte gegenüber festen Timeline-Markern; erst nach dem Music Cut sind Timecodes stabil. Der Music Cut verschiebt Voice-over-Clips mit, ändert aber nie den Sprechtext.
- **Mixing (S13) nach den Effekten:** Soundeffekte aus S12 müssen im Mix sein.
- **Color Grading (S14) darf ab S10 parallel laufen** (Schnitt steht), wird aber erst mit der Qualitätskontrolle abgeschlossen; Grading wirkt pro Clip bzw. unter den Overlays, nie als Filter über transparenten Remotion-Overlays (sonst verfälscht es Marken- und Grafikfarben).
- **Thumbnail/Titel (S15):** Entscheidung mit gegradeten Frames; Thumbnail-Momente und Titelideen dürfen ab S3 notiert werden (z. B. in `CREATIVE_MOMENTS.md`).
- **Lessons Learned (S16)** zusätzlich zum Verbesserungscheck nach jeder Phase (unten).

**Umnummerierung 2026-12-02** (ältere Einträge in Learnings/Session-Log nutzen die alten Nummern): alt S0 → S1 (b) · S1 → S1 (a) · S2 → S2 · S3 → S3 (Hook jetzt eigene Stufe S4) · S4 → S7 · S5 → S8 · S6/S7 → S5 (Intro/Outro) bzw. S6 (Informationssequenzen) · S8 Review Check → S6 · S9 Feinschliff → S11/S12 · S10 Ton → S9/S10 (Musik) bzw. S13 (Mix) · S12 Finale Prüfung → S14 · S11 Publish → S15 · S13 Rückblick → S16. (Davor, 2026-12-01: S8 „Review Check + Fazit“ und S9 Feinschliff eingeführt.)

## Prioritätsregeln für die nächste Aufgabe (`/my-next-task`)

In dieser Reihenfolge prüfen; die erste zutreffende Regel bestimmt die Empfehlung:
1. **Wartet ein begonnener Arbeitsstrang auf eine Freigabe oder einen letzten Schritt?** (z. B. Markenintro: Sound-Freigabe → Integration → Export; Review Check: Freigabe → finaler Export) → diesen abschließen.
2. **Hat sich der Schnitt seit der letzten Prüfung geändert** (Entwurf neuer als die letzte Marker-/Overlay-Prüfung) und gibt es Effektmarker oder eingebaute Overlays? → `marker_check.py` laufen lassen und verschobene Marker/Overlays melden (dauert Sekunden, verhindert falsch platzierte Effekte).
3. **Liegt der nächste Schritt beim Nutzer (S2/S3 Schnitt, S8 Aufnahme, S9 Musik, S11 Marker, Freigaben)?** → klar benennen und parallel die nächste *inhaltliche* Claude-Aufgabe anbieten, die nicht vom Nutzer abhängt.
4. **Inhaltliche Lücke bis zum Meilenstein** in Stufenreihenfolge S1 → S8; Recherche (S1, Review-Check-Inhalt) hat Vorrang vor dem Bauen; unabhängige Bausteine dürfen vorgezogen werden (Grundsatz 6).
5. **Erst nach dem Meilenstein:** S9 Musik → S10 Music Cut → S11 Marker → S12 Effekte (einzeln, Reihenfolge des Nutzers) → S13–S16.
6. Kanal-Bausteine ohne Bezug zum aktiven Video (neue Formate, Refactorings) nur auf ausdrücklichen Wunsch.

## Was Claude in jeder Stufe tut (und fragt)

- **S1:** (a) Rohmaterial mit `scripts/footage-analysis/` sichten (optional). (b) Nach PRODUCTION_STANDARDS §14.1 individuell recherchieren (keine starre Frageliste): aus der Perspektive eines Menschen, der überlegt, ob sich der Besuch lohnt. Fakten nur mit Quelle; offizielle Quellen und Rezensionen getrennt; Nichtverifiziertes markieren. Für den Route Check die Eingaben sammeln (Ziel, Herkunftsorte, Parken/ÖPNV).
- **S3:** Datenquelle ist der gespeicherte CapCut-Entwurf plus Originalclips (kein Export nötig); Kanalcharakter und kreative Ausrichtung zuerst; kreative Momente in `analysis/<slug>/CREATIVE_MOMENTS.md`; Review nach PRODUCTION_STANDARDS §7 (Zeitformat `HH:MM:SS:FF`, Abarbeitung vom Ende zum Anfang); nur die Schnittanleitung als Tabelle. **Keine Effekt- oder Musik-Synchronisationsvorschläge** im Story Cut (gehören in S10/S12) — kreative Momente werden nur notiert. Nach jeder Überarbeitung neue Runde (`_v2`, …).
- **S4:** Hook nach §4 (`HOOK.md`, ganze Rohmaterialsichtung); Musik für den Hook darf gewählt werden; ohne Sprechertext, sofern kein besonderer Grund dagegen spricht (Grund dokumentieren).
- **S5/S6:** Katalog prüfen (PRODUCTION_STANDARDS §6, `docs/REMOTION_LIBRARY.md`): nur Grafiken mit echtem Informationswert; je Grafik Pre-Build-Spezifikation (BROLL §12). Jede neue Remotion-Arbeit nach §13 (`/my-motion-design` + offizielle Remotion-Skills; vorher `/my-remotion-library`). **Route Check** (Standard in jedem Video, darf vorgezogen werden): `python3 scripts/new-route-check.py <slug> …`, Details `docs/BROLL_GUIDELINES.md` §13. **Review Check** mit `/my-review-check` (Regeln §14; erst Inhalt freigeben, dann konfigurieren; kein persönliches Fazit im Review Check; nie erfinden). Playful-/Szenenanimationen gehören **nicht** hierher, sondern in S12.
- **S7:** Erzählung nach PRODUCTION_STANDARDS §15 (verbindlicher TASAN-Erzählstil seit 2026-12-03, Sprechanteil Hauptteil 25–35 %, Humor an den Effektmarkern): `timeline_sync.py` → nur geänderte Szenen ansehen → Erzählfäden und bewusste Stille festlegen → **eine bevorzugte Textversion** je Passage in `narration_scenes.json` (Inhaltsanker) → `narration_plan.py plan <slug> --write` bis ohne Warnung → ganzen Text am Stück lesen → Freigabe. Der Stil wird nicht mehr pro Video erfragt; der Nutzer liefert Inhalte (Kernbotschaften, eigene Erlebnisse, Fazit).
- **S8:** Nach der Aufnahme: Voice-over-Clips im Entwurf lesend erkennen (Position, Länge), Grafikdauern daran anpassen (Route Check `timing`/`holdSeconds`, Review Check `voiceOverDauer`), neu rendern, Nutzer ersetzt die Dateien. Claude hört das Voice-over nicht ab.
- **S9:** Pro Abschnitt vorschlagen: Musik (Charakter, Tempo-Bereich, Intensitätsverlauf), Umgebungston oder Stille (Standards §16). Der Nutzer wählt die Musik.
- **S10:** `python3 scripts/music-cut/music_cut.py recommend <slug> --md analysis/<slug>/MUSIC_CUT.md` (liest Entwurf + Musikdatei, Standards §16) → Empfehlungen mit Inhalt/Bewegung/Sprechertext abwägen, nur sinnvolle in die Tabelle für den Nutzer; Musikhöhepunkte ohne Schnitt als Angebot nennen. Danach `marker_check.py`.
- **S11:** Nach dem Setzen der Marker: `marker_check.py`; neue Marker mit Inhalt (Clip + Zeit im Originalclip, Beschreibung aus dichten Frames) in `effect_markers.json` eintragen; bestehende Einträge nie löschen.
- **S12:** Je Marker gemeinsam analysieren und eine passende Effektkategorie vorschlagen (Standards §17); Bau nach §12 (`/my-playful-animation`) bzw. §13; eine Animation pro Auftrag in der Reihenfolge des Nutzers; Einbau immer an der Zeit „Inhalt jetzt“ aus `marker_check.py`; Timecodes nach dem Einbau im Status festhalten.
- **S14:** finale Bildprüfung über `/my-review-roughcut` (finale Runde); Grading-Hinweise nur als Bildbeobachtung.
- **S15:** drei Varianten für Titel/Thumbnail/Beschreibung, Kapitel aus den Abschnitten, Quellen der Fakten.
- **Immer:** Privatsphäre (§2) prüfen; unsichere Beobachtungen als „nicht bestätigt“ kennzeichnen.

## Automatisierung: Stand und Prioritäten (seit 2026-12-02)

**Implementiert** (getestet):
| Werkzeug | Stufe | Leistung |
|---|---|---|
| `scripts/video_assets.py` | alle | findet Rohmaterial, CapCut-Entwurf, Export, Projekt-fps pro Video (`python3 scripts/test-video-assets.py`) |
| `scripts/footage-analysis/` | S1 | Metadaten, Thumbnails, Galerie, Kontaktbögen; übersehene Szenen finden |
| `scripts/capcut-draft/draft_reader.py` | S3–S14 | liest den Entwurf **nur lesend**: Schnittliste mit Quellclip/-zeit, Audio-Clips (Musik/SFX/Aufnahmen) mit Dateipfad, Marker, fps, CapCuts eigene Beat-Daten |
| `scripts/capcut-draft/marker_check.py` | S3–S12 | prüft, ob jeder Effektmarker noch auf seinem Inhalt sitzt; Differenz in Frames, neue/fehlende Marker (`python3 scripts/capcut-draft/test_marker_check.py`) |
| `scripts/music-cut/music_cut.py` | S4, S10 | lokal und kostenlos (numpy + Remotions ffmpeg, keine neuen Abhängigkeiten): BPM, Beat-Raster, Taktanfänge (4/4 angenommen, `--beats-per-bar`), Akzente (Onset Detection), Intensitätsverlauf, Abschnittsgrenzen mit Intensitäts-/Klangfarbenwechsel (Instrumentierung), Höhepunkt; Abgleich mit den Schnitten des Entwurfs → Tabelle *aktueller Schnitt · empfohlener Schnitt · Differenz in Frames · Musikereignis · Grund · Wirkung · Priorität*; Gegenprüfung mit CapCuts Beat-Raster (`selftest` für den Algorithmus) |
| `scripts/capcut-draft/timeline_sync.py` | S3–S14 | **Timeline-Synchronisation** nach jeder Schnittänderung: vergleicht den Entwurf mit dem Schnitt-Snapshot `analysis/<slug>/cut_snapshot.json` (Inhalt = Datei + Quell-Ein/Aus, nicht Timeline-Zeit) → je Segment/Overlay *unverändert · verschoben · getrimmt · neu · entfernt*, Verschiebungen gruppiert („Seg. 8–50 +4,00 s“), Tabelle **nur** der neu anzusehenden Inhalte; ruft danach Marker-Check und Erzählplan auf (beide inhaltsverankert, Zeiten aktualisieren sich selbst). `--accept` speichert nach der Analyse den neuen Snapshot, `--against <draft_content.json(.bak)>` vergleicht mit einer gespeicherten Kopie (`python3 scripts/capcut-draft/test_timeline_sync.py`) |
| `scripts/narration/narration_plan.py` | S7, S8 | Erzählplan aus Entwurf (nur lesend) und `analysis/<slug>/narration_scenes.json`: Szenen und Passagen am **Inhalt** verankert (`Clip@Quellsekunde`, Renders per Dateiname, Overlays `ov:`); je Passage Zeitbereich, Wörter, geschätzte/verfügbare Dauer, Reserve (ok ≥ max(0,5 s, 15 %)), Energie, Animation/Marker; Effektmarker am Inhalt, Sprechanteil Hauptteil; Warnungen bei zu langem Text, Marker im Fenster, Überlappung; `--write` aktualisiert den Block in `NARRATION.md`; `words "<Text>"` schätzt einen Satz (Pausen `/` 0,3 s, `//` 0,8 s, Jahreszahl = 3 Wörter) |
| `scripts/review-check/export.py`, `scripts/new-route-check.py`, `scripts/playful/sfx_blocks.py` | S6, S12 | Export/Prüfung der Infosequenzen, Route-Check-Gerüst, SFX-Bausteine |

**Geplant** (priorisiert nach Nutzen/Aufwand):
1. ~~P1 — Sprechdauer-Rechner~~ **umgesetzt 2026-12-02** als `scripts/narration/narration_plan.py` (siehe oben). 2026-12-03 auf Inhaltsanker + Passagen erweitert; dazu `timeline_sync.py`. **Kein eigener Skill nötig:** Regeln stehen in Standards §15, der Ablauf in `/my-next-task` (S7) — ein `/my-narration` nur, wenn sich nach weiteren Videos wiederkehrende Schritte zeigen, die Werkzeug + §15 nicht abdecken.
2. **P1 — Bewegungsakzente im Bild** (S10): Bewegungsspitzen (Frame-Differenz/optischer Fluss) in den verwendeten Quellausschnitten finden, damit der Music Cut Bewegungen statt nur Schnitte auf Beats legen kann.
3. **P2 — Voice-over-Schutz im Music Cut** (S10): Empfehlungen, die einen Voice-over-Clip anschneiden würden, automatisch zurückstufen (Grundlage vorhanden: „VO prüfen“ bei Aufnahme-Clips im Entwurf).
4. **P2 — Wellenform-/Intensitätsgrafik** (S9/S10): PNG mit Schnitten, Beats, Abschnitten und Markern als Überblick für den Nutzer.
5. **P3 — Export-Abgleich:** Export gegen Entwurf prüfen (Szenenwechsel-Erkennung im Export), um nicht lesbare Kombinationsclips und Exportfehler zu erkennen.

**Ideen** (nicht beschlossen): automatische Mini-Kontaktbögen nur für *neue/getrimmte* Segmente aus `timeline_sync.py` (S3/S7); Sprechanteil-Kurve je Minute im Erzählplan (S7); Abgleich der Voice-over-Aufnahmen gegen die Passagenfenster nach S8; Thumbnail-Kandidaten aus Frames vorschlagen (S15); YouTube-Kennzahlen (Abbruchstellen) in die Retrospektive übernehmen (S16); automatisches Erkennen neuer Marker samt Frames (S11). **Geparkt:** CapCut-Projekte generieren (`docs/CAPCUT_DRAFT_RESEARCH.md`).

**Timeline-Synchronisation (seit 2026-12-03, verbindlich):** Analysen werden nie an Timeline-Zeiten gebunden, sondern an den **Inhalt** (Quellclip + Zeit im Originalclip): Effektmarker (`effect_markers.json`), Erzählung (`narration_scenes.json`), Schnitt-Snapshot (`cut_snapshot.json`). Nach jeder Schnittänderung zuerst `python3 scripts/capcut-draft/timeline_sync.py <slug>`: nur Segmente mit Status *neu* oder *getrimmt* werden erneut angesehen (Frames nur davon), alles *Verschobene* übernimmt seine Analyse unverändert; Zeiten, Fenster und Marker-Positionen rechnen die Werkzeuge neu. Nach abgeschlossener Analyse `--accept`. Das spart Zeit und Tokens: eine Intro-Einfügung (NaturOparC 2026-12-03) braucht so nur den Blick auf das Intro selbst.

**Entwurf und Export gemeinsam nutzen:** Der gespeicherte Entwurf liefert die exakte Schnittliste, die Musikdatei samt Position (Quell- und Timeline-Zeit), Marker, Aufnahme-Clips und CapCuts Beat-Raster — er ist die Grundlage für Music Cut und Marker-Prüfung. Der Export ist nur Kontrolle des Ergebnisses (Bild, Kombinationsclips); seine Tonspur enthält den Mix (Voice-over, SFX, Musik) und ist für Beat-Analysen ungeeignet — analysiert wird immer die Musikdatei selbst.

## Fortschritt festhalten

- `PROJECT_STATUS.md` → `## ▶ Active Video`: Feld **Process step** (z. B. `S3 — Review v1 offen`; parallel laufende Stufen mit „+“ anhängen), **Resume point**, **Next steps**. Das Closeout aktualisiert es; `/my-next-task` prüft es gegen die Belege (Tabelle oben) und meldet Abweichungen.
- Neues Video: Registry-Zeile + Asset-Zeile + Videoabschnitt anlegen (Closeout Schritt 0); `analysis/<slug>/` anlegen; **mit S1 beginnen** (Besucheranalyse, Rohmaterialsichtung optional); wurde schon geschnitten, S1 (b) nachholen und bei S2/S3 einsteigen.
- Neue Erkenntnisse → `docs/LEARNINGS.md` (Closeout Schritt „Learnings“), nicht nur in den Chat.

## Kontinuierliche Verbesserung (verbindlich, seit 2026-12-02)

Jedes Video soll besser werden **und** das Produktionssystem mit ihm. Zwei feste Zeitpunkte:

**1. Nach jeder relevanten Arbeitsphase** (Ende einer Stufe, einer Freigabe-Iteration oder einer Session; Teil von `/my-daily-project-closeout` Schritt 3): kurz prüfen — Was hat gut funktioniert? Welche Probleme, unnötig aufwendigen Schritte, wiederholten Anweisungen des Nutzers, vermeidbaren Fehler, fehlenden Informationen gab es? Was ließe sich automatisieren, welcher Skill/Parameter/Baustein hat geholfen oder gefehlt, welche Entscheidung gilt künftig? **Eindeutig sinnvolle, allgemein gültige Verbesserungen sofort an der zuständigen Stelle umsetzen** (Tabelle unten) — nicht nur in den Learnings sammeln. Unklare oder größere Ideen → Backlog in `docs/LEARNINGS.md` → „Offene Verbesserungen“; Automatisierungsideen → Abschnitt „Automatisierung“ oben.

**2. Nach Fertigstellung jedes Videos** (Stufe S16): strukturierte Retrospektive mit `/my-retrospective` — Produktionsablauf, Inhalt, Zuschauerperspektive, Recherche, Dramaturgie, Schnitt (Story Cut und Music Cut), Voice-over, Musik, Sounddesign, Motion Design, Remotion, Technik, Zeitaufwand, Wiederverwendbarkeit, Automatisierung, Zusammenarbeit; später YouTube-Kennzahlen (Zuschauerbindung und Abbruchstellen, Klickrate, Wiedergabedauer, Reaktionen). Belegtes und Vermutetes immer getrennt kennzeichnen.

**Wohin eine Verbesserung gehört** (eine Regel = eine zentrale Quelle):
| Art | Ort |
|---|---|
| videospezifische Erfahrung | `analysis/<slug>/`, Videoabschnitt in `PROJECT_STATUS.md` |
| allgemeine Qualitätsregel | `docs/PRODUCTION_STANDARDS.md` (bzw. `BROLL_GUIDELINES.md` für Grafik-Details) |
| Reihenfolge / Priorität / Abhängigkeit | dieses Dokument |
| Automatisierungsstand und -ideen | dieses Dokument → „Automatisierung“ |
| verbesserter Arbeitsablauf | der zuständige Skill (`.claude/skills/…`; allgemeine Methoden im globalen Skill, z. B. `/my-motion-design`) |
| wiederkehrende Ergebnisstruktur | Template beim Skill (`.claude/skills/<skill>/templates/`) |
| deterministische Technik | Skript in `scripts/` |
| wiederverwendbare Animation | Komponente + Katalog `docs/REMOTION_LIBRARY.md` |
| bessere Standardeinstellungen | Preset/Baseline (`APPROVED_*`/`*_ENTWURF_*` Konstanten), nie stillschweigend überschreiben |
| Erkenntnis, Tipp, Problem | `docs/LEARNINGS.md`; offene Ideen dort unter „Offene Verbesserungen“ |

**Erhalten statt verlieren:** Vor jeder Stufe die Learnings der Stufe lesen (`/my-next-task`); freigegebene Standards und Baselines nur mit dokumentiertem Grund ändern (Grund + Datum an der Stelle der Regel); Widersprüche zwischen Dokumenten und Skills beim Bemerken sofort auflösen (eine Quelle behalten, die andere verweist); veraltete Anweisungen löschen statt ergänzen; keine Skills/Dateien auf Vorrat — erst wenn ein Ablauf praktisch erprobt ist (deshalb gibt es für Music Cut und Effektmarker noch keinen eigenen Skill: `/my-next-task` führt die Skripte aus, ein Skill folgt nach der ersten Erprobung).
