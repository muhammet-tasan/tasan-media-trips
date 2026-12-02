# TASAN MEDIA Trips — Produktionsprozess (gilt für jedes Video)

Fester Ablauf mit klaren Stufen, damit jedes Video gleich aufgebaut ist, schneller entsteht und sich Schritt für Schritt verfeinern lässt. Die Skills lesen diese Datei: **`/my-next-task` sagt anhand dieses Prozesses, der Prioritätsregeln unten und der Belege im Projekt, welche Aufgabe jetzt dran ist** — niemand muss das jedes Mal neu überlegen.

Zusammenspiel der Dokumente:
- **Dieses Dokument** = *in welcher Reihenfolge und mit welcher Priorität* (Stufen, Wer, Erkennung, Ergebnis).
- `docs/PRODUCTION_STANDARDS.md` = *wie gut* (Kanal-Positionierung, Privatsphäre, Hook, Storytelling, Grafikkatalog, Review-Regeln, §13 Remotion-Entwicklungsprozess, §14 Review Check).
- `docs/BROLL_GUIDELINES.md` = *wie* Remotion-Informationsgrafiken gebaut werden.
- `docs/LEARNINGS.md` = Erkenntnisse, Tipps, Tricks aus allen Videos — wird nach jeder Stufe/Session ergänzt und beim Planen der nächsten Stufe gelesen.
- `PROJECT_STATUS.md` → `## ▶ Active Video` hält fest, **bei welcher Stufe** das aktive Video steht (Feld *Process step*).

Rollen: **Nutzer** = kreative Entscheidungen, Schnitt in CapCut (inkl. Auswahl/Platzierung der Hintergrundaufnahmen, Hintergrundeffekte, Platzierung der Grafiken), Sprechen des Voice-overs, Musik, finale Tonabmischung. **Claude** = Analyse, Recherche, Vorschläge, Fragen, Remotion-Grafiken als transparente, footage-unabhängige, modulare Overlays (Arbeitsteilung: PRODUCTION_STANDARDS §10), Dokumentation. Claude baut keinen Rohschnitt und erzeugt keine CapCut-Projekte.

## Grundsatz: Inhalt vor Feinschliff (seit 2026-12-01)

Erfahrung aus Video 2 (NaturOparC): Route Check, Markenintro und die erste Playful-Animation entstanden früh und mit vielen Iterationen, während Erzählung, Videoabschluss und Reise-Infos noch fehlten; die Playful-Animation hängt zudem an einem Timecode, der sich mit jeder Schnittänderung verschiebt. Deshalb gilt:

1. **Inhaltliche Vollständigkeit hat Vorrang vor dekorativem Feinschliff.** Meilenstein **„inhaltlich vollständige Fassung“** = Schnitt steht, Erzählung/Voice-over liegt, informative Grafiken (Route Check usw.) und der Videoabschluss (Review Check) sind im Schnitt. Erst danach: individuelle Szenenanimationen (Playful Documentary Overlays, dekorative Captions, Gags).
2. **Angefangenes zu Ende bringen, bevor Neues beginnt** — ein Arbeitsstrang, der auf eine Freigabe wartet, wird abgeschlossen (Freigabe einholen), statt parallel einen weiteren zu öffnen.
3. **Unabhängiges darf früh laufen.** Was nicht vom Schnitt abhängt, kann jederzeit vorgezogen werden: S0-Recherche, Review-Check-Recherche, Route Check (Dauer wird später angepasst), Kanal-Bausteine (Intro/Wasserzeichen, Review-Check-Komponente). Was an Timecodes oder Sprechtext hängt (Overlays an Szenen, Grafikdauern), wartet auf den stehenden Schnitt bzw. die Erzählung.
4. **Keine Starrheit:** Der Nutzer darf jederzeit umpriorisieren; `/my-next-task` nennt dann die Abweichung in einem Satz und folgt dem Nutzer.

## Die Stufen

| # | Stufe | Wer | Erledigt, wenn (Belege) | Ergebnis |
|---|---|---|---|---|
| S0 | **Ausflugsziel- und Besucheranalyse + Reise-Infos** — Art des Ziels, Hauptthema, Zielgruppen, Erwartungen, Unsicherheiten, entscheidungsrelevante Fragen, mögliche Enttäuschungen, Besonderheiten; Fakten (Preise, Öffnung, Parken, ÖPNV, Dauer, Barrierefreiheit, Saison) mit Quelle | Claude recherchiert (PRODUCTION_STANDARDS §14.1), Nutzer bestätigt | `analysis/<slug>/TRIP_INFO.md` mit Besucheranalyse und gekennzeichneten Quellen | Faktenbasis + Besucherfragen für Erzählung, Grafiken, Review Check |
| S1 | **Rohmaterial sichten** (optional, unterstützend) | Claude (`scripts/footage-analysis/`) | `analysis/<slug>/content_review.md` vorhanden | übersehene Szenen später auffindbar |
| S2 | **Rohschnitt** — Szenenauswahl, kurze sinnvolle Schnitte | **Nutzer** in CapCut | CapCut-Entwurf hat Schnitte | Rohschnitt |
| S3 | **Rohschnitt-Review & Standardabschluss** (Schleife) | Claude `/my-review-roughcut` → Nutzer: Änderungen von hinten nach vorn, Hook zuletzt → Claude: kurzes visuelles Abschlussreview (ohne Audio) | `ROUGHCUT_REVIEW*.md` vorhanden und Nutzer meldet „Schnitt steht“ | Bildmaterial, Reihenfolge, Längen, Hook stehen |
| S4 | **Erzählung / Story** | Claude schlägt vor, **Nutzer entscheidet** | `analysis/<slug>/NARRATION.md` mit gewähltem Stil + Gerüst pro Szene/Timecode | Sprechtext-Gerüst |
| S5 | **Voice-over aufnehmen & anlegen** | Nutzer | Voice-over liegt im Schnitt (Claude hört nicht hin) | Schnitt trägt die Erzählung |
| S6 | **Grafik-Plan** (informative Grafiken: Route Check, Cost/Trip/Planning Check, Intro/Wasserzeichen, Platz für den Review Check) | Claude schlägt Liste mit Timecodes vor (Katalog `docs/REMOTION_LIBRARY.md`), Nutzer gibt frei | `analysis/<slug>/GRAFIKPLAN.md`, je Grafik: Typ, Timecode, Dauer, Inhalt, freigegeben ja/nein | freigegebene Spezifikationen |
| S7 | **Informationsgrafiken bauen** (Remotion, Prozess §13) und in CapCut importieren | Claude baut, Nutzer importiert | gerenderte Dateien in `out/<slug>/`, im Schnitt platziert | fertige Informationsgrafiken |
| S8 | **Videoabschluss: TASAN Review Check** (ein persönliches Fazit ist kein Bestandteil; bei Bedarf ergänzt es der Nutzer in CapCut) | Claude `/my-review-check`: ergebnisoffene Rezensionsanalyse, Erkenntnisse mit Beleg-Rezensionen, Überschriften, Voice-over, Szenen (§14) → Nutzer: Freigabe → Claude: Konfiguration der Komponente (§13 kurzer Pfad) und modularer transparenter Export | `analysis/<slug>/REVIEW_CHECK.md` freigegeben, Exporte in `out/<slug>/review-check/`, im Schnitt | Abschlussabschnitt |
| — | **Meilenstein: inhaltlich vollständige Fassung** (S3–S8 erledigt) | Nutzer bestätigt | Feld *Process step* nennt den Meilenstein | Video wäre veröffentlichbar, nur ohne Feinschliff |
| S9 | **Feinschliff** — individuelle Szenenanimationen (Playful Documentary Overlays §12, dekorative Captions, Gags), Übergänge | Claude baut nach `/my-playful-animation` bzw. §13, Nutzer wählt Reihenfolge und baut ein | Dateien in `out/<slug>/overlays/final/`, Timecodes im Status | verfeinertes Video |
| S10 | **Ton** — Musik, Ducking, Lautheit (komplett Aufgabe des Nutzers; Claude analysiert **kein** Audio) | Nutzer in CapCut | Nutzer meldet „Ton fertig“ | gemischter Ton |
| S11 | **Thumbnail, Titel, Beschreibung, Kapitel, Tags** | Claude schlägt 3 Varianten vor, Nutzer entscheidet | `analysis/<slug>/PUBLISH.md` | Veröffentlichungspaket |
| S12 | **Finale Prüfung & Export** (Privatsphäre §2, Tempo, Untertitel, Quellenangaben im Review Check — Ton prüft der Nutzer) | Claude `/my-review-roughcut` (finale Runde), Nutzer exportiert/lädt hoch | Prüfliste abgehakt | veröffentlicht |
| S13 | **Rückblick** (`/my-retrospective`) | Claude + Nutzer | neue Einträge in `docs/LEARNINGS.md`, Prozess ggf. angepasst, Registry-Status `done` | Prozess wird besser |

*Umnummerierung 2026-12-01:* Bewertungsteil heißt jetzt „Review Check + Fazit“ (S8), neu ist S9 Feinschliff; Ton/Publish/Finale Prüfung/Rückblick rücken auf S10–S13 (vorher S9–S12). Ältere Einträge in Learnings/Session-Log nutzen die alten Nummern.

## Prioritätsregeln für die nächste Aufgabe (`/my-next-task`)

In dieser Reihenfolge prüfen; die erste zutreffende Regel bestimmt die Empfehlung:
1. **Wartet ein begonnener Arbeitsstrang auf eine Freigabe oder einen letzten Schritt?** (z. B. Markenintro: Sound-Freigabe → Integration → Export) → diesen abschließen.
2. **Liegt der nächste Schritt beim Nutzer (S2/S3 Schnitt, S5, Freigaben)?** → klar benennen und parallel die nächste *inhaltliche* Claude-Aufgabe anbieten, die nicht vom Nutzer abhängt.
3. **Inhaltliche Lücke bis zum Meilenstein** in Stufenreihenfolge S0 → S8; dabei hat die Recherche (S0, S8-Inhalt) Vorrang vor dem Bauen, und unabhängige Bausteine dürfen vorgezogen werden (Grundsatz 3).
4. **Erst nach dem Meilenstein:** S9 Feinschliff (Playful Overlays einzeln, Reihenfolge des Nutzers), dann S10–S13.
5. Kanal-Bausteine ohne Bezug zum aktiven Video (neue Formate, Refactorings) nur auf ausdrücklichen Wunsch.

## Was Claude in jeder Stufe tut (und fragt)

- **S0:** Nach PRODUCTION_STANDARDS §14.1 individuell recherchieren (keine starre Frageliste): aus der Perspektive eines Menschen, der überlegt, ob sich der Besuch lohnt. Fakten nur mit Quelle; offizielle Quellen und Rezensionen getrennt kennzeichnen; Nichtverifiziertes markieren. Für den Route Check die Eingaben sammeln (Ziel, Herkunftsorte, Parken/ÖPNV).
- **S3:** Datenquelle ist der aktuell gespeicherte CapCut-Entwurf plus Originalclips (kein Export); Kanalcharakter und kreative Ausrichtung zuerst; kreative Momente in `analysis/<slug>/CREATIVE_MOMENTS.md`; Review nach PRODUCTION_STANDARDS §7 (Zeitformat `HH:MM:SS:FF`, Abarbeitung vom Ende zum Anfang, Hook zuletzt, Standardabschluss); Ausgabe im Chat: nur die Schnittanleitung als Tabelle. Nach jeder Überarbeitung neue Runde (`_v2`, …).
- **S4:** `CREATIVE_MOMENTS.md` und die Besucherfragen aus `TRIP_INFO.md` einbeziehen; zuerst Schnitt analysieren, dann **Nutzer fragen**: Erzählstil, Perspektive, Zielgruppe, Länge, 1–2 Kernbotschaften. Danach **2–3 Vorschläge** mit Beispielsatz für Hook und Abschluss; gewählte Variante → Gerüst pro Szene (~2,5 Wörter/s). Voice-over beschreibt nicht, was zu sehen ist.
- **S6:** Katalog prüfen (PRODUCTION_STANDARDS §6): nur Grafiken mit echtem Informationswert; je Grafik Pre-Build-Spezifikation (BROLL §12). Playful-/Szenenanimationen gehören **nicht** in S6, sondern in S9.
- **S7, S8-Umsetzung, S9:** jede neue Remotion-Arbeit nach dem verbindlichen Entwicklungsprozess PRODUCTION_STANDARDS §13 (`/my-motion-design` + offizielle Remotion-Skills; vorher `/my-remotion-library`). Phasen bei einfachen Aufgaben zusammenfassen (§13 Pfade).
- **Route Check (Standard in jedem Video, S7, darf vorgezogen werden):** Eingaben aus S0; Bau mit `python3 scripts/new-route-check.py <slug> …`, Composition in `src/Root.tsx`, Endbild prüfen, Zeiten nach Sprechtext in `route-check.json` → `timing` + `holdSeconds`. Details: `docs/BROLL_GUIDELINES.md` §13.
- **S8 Review Check:** mit `/my-review-check` (Regeln PRODUCTION_STANDARDS §14; Ergebnis `analysis/<slug>/REVIEW_CHECK.md`). Voraussetzungen: S0 vorhanden (sonst im Skill nachholen), Google-Eintrag eindeutig. **Erst Inhalt freigeben lassen, dann konfigurieren** (freigegebene Komponente = kurzer Pfad; bis zur ersten Freigabe der Komponente: §13 voller Pfad). Kein persönliches Fazit im Review Check (ergänzt der Nutzer bei Bedarf in CapCut); nie erfinden. Die Recherche darf schon nach S0 laufen; Timing nach dem Voice-over, Einbau nach dem stehenden Schnitt.
- **S9 Playful-Animationen:** Stil `docs/PRODUCTION_STANDARDS.md` §12, Ablauf `/my-playful-animation`; Quelle sind die Marker des Nutzers im gespeicherten Entwurf (`analysis/<slug>/MARKER_ANALYSIS.md`); eine Animation pro Auftrag in der Reihenfolge des Nutzers; Timecodes nach dem Einbau im Status festhalten.
- **Immer:** Privatsphäre (§2) prüfen; unsichere Beobachtungen als „nicht bestätigt“ kennzeichnen.

## Fortschritt festhalten

- `PROJECT_STATUS.md` → `## ▶ Active Video`: Feld **Process step** (z. B. `S3 — Review v1 offen`; parallel laufende Stufen mit „+“ anhängen), **Resume point**, **Next steps**. Das Closeout aktualisiert es; `/my-next-task` prüft es gegen die Belege (Tabelle oben) und meldet Abweichungen.
- Neues Video: Registry-Zeile + Asset-Zeile + Videoabschnitt anlegen (Closeout Schritt 0); `analysis/<slug>/` anlegen; **mit S0 beginnen** (Besucheranalyse), S1 optional; wurde schon geschnitten, S0 nachholen und bei S2/S3 einsteigen.
- Neue Erkenntnisse → `docs/LEARNINGS.md` (Closeout Schritt „Learnings“), nicht nur in den Chat.

## Kontinuierliche Verbesserung (verbindlich, seit 2026-12-02)

Jedes Video soll besser werden **und** das Produktionssystem mit ihm. Zwei feste Zeitpunkte:

**1. Nach jeder relevanten Arbeitsphase** (Ende einer Stufe, einer Freigabe-Iteration oder einer Session; Teil von `/my-daily-project-closeout` Schritt 3): kurz prüfen — Was hat gut funktioniert? Welche Probleme, unnötig aufwendigen Schritte, wiederholten Anweisungen des Nutzers, vermeidbaren Fehler, fehlenden Informationen gab es? Was ließe sich automatisieren, welcher Skill/Parameter/Baustein hat geholfen oder gefehlt, welche Entscheidung gilt künftig? **Eindeutig sinnvolle, allgemein gültige Verbesserungen sofort an der zuständigen Stelle umsetzen** (Tabelle unten) — nicht nur in den Learnings sammeln. Unklare oder größere Ideen → Backlog in `docs/LEARNINGS.md` → „Offene Verbesserungen“.

**2. Nach Fertigstellung jedes Videos** (Stufe S13): strukturierte Retrospektive mit `/my-retrospective` — Produktionsablauf, Inhalt, Zuschauerperspektive, Recherche, Dramaturgie, Schnitt, Voice-over, Sounddesign, Motion Design, Remotion, Technik, Zeitaufwand, Wiederverwendbarkeit, Automatisierung, Zusammenarbeit; später YouTube-Kennzahlen (Zuschauerbindung und Abbruchstellen, Klickrate, Wiedergabedauer, Reaktionen). Belegtes und Vermutetes immer getrennt kennzeichnen.

**Wohin eine Verbesserung gehört** (eine Regel = eine zentrale Quelle):
| Art | Ort |
|---|---|
| videospezifische Erfahrung | `analysis/<slug>/`, Videoabschnitt in `PROJECT_STATUS.md` |
| allgemeine Qualitätsregel | `docs/PRODUCTION_STANDARDS.md` (bzw. `BROLL_GUIDELINES.md` für Grafik-Details) |
| Reihenfolge / Priorität | dieses Dokument |
| verbesserter Arbeitsablauf | der zuständige Skill (`.claude/skills/…`; allgemeine Methoden im globalen Skill, z. B. `/my-motion-design`) |
| wiederkehrende Ergebnisstruktur | Template beim Skill (`.claude/skills/<skill>/templates/`) |
| deterministische Technik | Skript in `scripts/` |
| wiederverwendbare Animation | Komponente + Katalog `docs/REMOTION_LIBRARY.md` |
| bessere Standardeinstellungen | Preset/Baseline (`APPROVED_*`/`*_ENTWURF_*` Konstanten), nie stillschweigend überschreiben |
| Erkenntnis, Tipp, Problem | `docs/LEARNINGS.md`; offene Ideen dort unter „Offene Verbesserungen“ |

**Erhalten statt verlieren:** Vor jeder Stufe die Learnings der Stufe lesen (`/my-next-task`); freigegebene Standards und Baselines nur mit dokumentiertem Grund ändern (Grund + Datum an der Stelle der Regel); Widersprüche zwischen Dokumenten und Skills beim Bemerken sofort auflösen (eine Quelle behalten, die andere verweist); veraltete Anweisungen löschen statt ergänzen; keine Skills/Dateien auf Vorrat — erst wenn ein Ablauf praktisch erprobt ist.
