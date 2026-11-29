# TASAN Comic Design — vorläufiger Entwurf V2 (NICHT freigegeben)

> Historie, überholt durch V6. Verbindlicher Standard: `docs/PRODUCTION_STANDARDS.md` §12.

Pilot: Parkplatz-Animation (Marker 27, 00:00:35:11). V1 (`parking-start-*`) bleibt als Vergleich. Dies ist ein Arbeitsstand, kein Standard: erst nach deiner Beurteilung in `docs/PRODUCTION_STANDARDS.md` und `docs/REMOTION_LIBRARY.md` übernehmen. Code: `src/naturoparc/overlays/comic/tokens.ts` + `parts.tsx`, Sound: `scripts/naturoparc/make-parking-sfx-v2.py`.

## Was an V1 zu laut war (Selbstkritik)
Auto 560 px und 8 Pfotenabdrücke, Sticker mit 46 Konfettiteilen: bis zu 6 Elemente gleichzeitig, gesättigte Primärfarben (Rot/Gelb/Blau), dicke weiße Aufkleber-Kontur, federnde Überschwinger. Sound: Rechteck-Hupe, Knall, -3 dBFS Spitze. Das lenkt vom Videomaterial ab.

## 1 Farbpalette (angelehnt an den Route Check, gedämpft)
| Rolle | Farbe |
|---|---|
| Kontur, Text | Tinte `#2E3B3A` |
| Hauptakzent | Waldgrün `#3F6B5B` (wie Route Check) |
| Warmer Akzent | Terrakotta `#D98A63` (wie Route Check) |
| Flächen, Labels | Creme `#F7F1E3` |
| Wasser/Glas/Himmel | Dunst `#B9D3DC` |
| Weitere | Salbei `#9DBFAE`; Senf `#E8BE6E` nur für kleinste Lichter |
Maximal 3 Farben pro Animation plus Tinte und Creme. Keine reinen Primärfarben, kein Weiß als Kontur.

## 2 Typografie
Fredoka 600 (rund, modern, kindlich ohne Comic-Sans-Gefühl), Satzschreibweise, ca. 52–66 px bei 1080p, maximal 1–3 Wörter. Auf hellem Grund Tinte mit weichem Cremeschein, auf dunklem Creme. Keine Kapitälchen, keine dicken Außenkonturen.

## 3 Illustrationsstil
Flache Formen, einfache Silhouetten, ein Detailakzent (z. B. Fensterglas), keine Gesichter bei Fahrzeugen/Objekten, keine Verläufe. Weicher Bodenschatten (Tinte 22 %, 4 px Unschärfe).

## 4 Konturen
Tinte 3 px (1080p), runde Ecken (Radius 18), runde Linienenden. Kleine Details 2 px. Keine zweite Konturfarbe.

## 5 Bewegungscharakter und Easing
Ruhiges Gleiten statt Hüpfen: `easeOutCubic` für Ein-/Ausblenden (Eintritt 14 Bilder, Austritt 10 Bilder), Federn nur leicht gedämpft (`damping 20, stiffness 140, mass 0.8`, ca. 1 % Überschwinger), Einblenden mit max. 12 px Versatz. Pro Animation eine Hauptbewegung plus ein kleiner Akzent. Hold mindestens 0,8 s bei Text.

## 6 Größe und Platzierung
Einzelelemente 90–250 px hoch bei 1080p (Auto 250 px = 13 % der Bildbreite), nie mehr als 3 Elemente gleichzeitig. Standard unten links: Rand links 160 px (8 %, wie Route Check), unten 150 px. Das Hauptmotiv des Videos bleibt frei (nicht über Tiere, Gesichter, Bildmitte). Pro Szene ein Overlay, kein Dauer-Overlay.

## 7 Dauer
1,6–2,0 s gesamt (Eintritt 0,45 s, Hold ≥ 0,8 s, Austritt 0,33 s); längere Szenen dürfen bis 3 s.

## 8 Soundcharakter
Weich, kurz (0,9–1,5 s), Spitze −14 dBFS (V1: −3 dBFS), Inhalt unter ca. 2 kHz, kein Rechteck/Sägezahn, keine Hupen, keine Rauschknalle. Bausteine: `soft_whoosh` (tiefpassgefiltertes Rauschen, sanft ein/aus), `tok` (runder tiefer Klopfton), `note` (Marimba-artiger Sinuston, 0,5 s Ausklang). Pro Animation höchstens ein Bewegungsgeräusch, ein Akzent und ein bis zwei Töne. Lautstärkeverhältnis zum Video: Effekt klar unter Sprecher und Originalton, als Bett platzieren.

## 9 Wiederverwendbare Bausteine (V2)
Visuell: `SoftShadow`, `ComicCar`, `CarBadge`, `PBadge`, `PPin`, `LabelPill`, Zeitfunktionen `prog` / `ease` (in `comic/parts.tsx`), Token (`comic/tokens.ts`). Akustisch: siehe 8. Gemeinsame Familie, nicht identisch: Varianten dürfen Form (Pille oder freier Text), Motiv und Ton variieren, solange Palette, Kontur, Typografie, Bewegung und Pegel gleich bleiben.

## Die zwei Varianten
| | A «Einparken» | B «Route» |
|---|---|---|
| Idee | kleines Auto gleitet ein, hält neben dem P-Schild, Label in Cremepille | rundes Auto-Abzeichen folgt gepunkteter Route (wie Route Check) zum P-Pin, Text ohne Container |
| Elemente | Auto, P-Schild, Label (3) | Abzeichen/Route, Pin, Text (3) |
| Dauer | 2,0 s (60 Bilder) | 1,8 s (54 Bilder) |
| Sound | 1,5 s: weiches Rauschen, runder Klopfton beim Halt, zwei sanfte Töne beim Label | 1,3 s: sehr leises Rauschen, Ankunftsklopfton, ein Ton beim Text |
| Pegel | Spitze −14 dBFS, RMS −28 dBFS | Spitze −14 dBFS, RMS −29 dBFS |

## Grenzen des Prüfstands
Ich höre den Ton nicht und beurteile ihn nur nach Pegel, Dauer und Bauweise. Das Auto kann im 4K-Vollbild kleiner wirken als hier im 1080p-Vorschaubild; Lesbarkeit des Labels auf hellem Kiesgrund ist bei B etwas knapper als bei A (Pille).
