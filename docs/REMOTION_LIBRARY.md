# TASAN MEDIA Trips — Remotion-Bibliothek (Katalog)

Zentraler Katalog aller selbst entwickelten Remotion-Bausteine. Einstieg: `/my-remotion-library` (zeigt standardmäßig nur die **Toolbox** unten; Technik nur auf Nachfrage bzw. aus den Abschnitten 1–11). **Vor jeder neuen Remotion-Arbeit zuerst hier nachsehen**; nach jeder freigegebenen Komponente hier eintragen (Regeln: `docs/PRODUCTION_STANDARDS.md` §9). Der Katalog verweist auf Code und Doku, er wiederholt keine Details.

## Toolbox (Quelle der einfachen Standardausgabe von `/my-remotion-library`)
Nur **verfügbare, eigenständig nutzbare** Komponenten, ohne Technik. Neue freigegebene Komponente = eine Zeile hier (Kategorie · Name · ein Satz Klartext) **plus** technischer Eintrag unten. Leere Kategorien (Emojis und Illustrationen, Übergänge) werden nicht angezeigt, bis es etwas Eigenständiges gibt.

| Kategorie | Name | Was sie macht |
|---|---|---|
| Szenen | RouteCheck | Anfahrts-Szene mit echter Karte, Routen, Fahrzeiten und Infotafel (Parkplatz, Bus); Standard-Design «Editorial Travel Map» (grün/terrakotta, ohne Tafel, mit Linien-Icons), hell/dunkel als Altbestand, alle Zeiten einstellbar |
| Szenen | TasanBrandIntro | Das animierte TASAN-Logo-Intro in 4K, sanft ausgeblendet |
| Titel und Textanimationen | AnimatedTitle | Große Überschrift mit Untertitel, die einmal sanft einblendet und stehen bleibt |
| Titel und Textanimationen | TextReveal | Beliebiger Text blendet ruhig ein und steigt dabei minimal nach oben |
| Designelemente | GlassPanel | Durchscheinende Milchglas-Tafel, hinter der die Karte oder das Bild erkennbar bleibt |
| Designelemente | DarkPanel | Dunkle, halbtransparente Tafel im TASAN-Look von Video 1 |
| Animationseffekte | RouteDraw | Eine Fahrtroute zeichnet sich Stück für Stück auf die Karte |
| Animationseffekte | MarkerPulse | Ein Ortspunkt springt ein und sendet einen Puls-Ring aus (oder ruhig ohne Puls) |
| Titel und Textanimationen | PlayfulPhrase | Kurzer Schlüsselsatz in moderner Rundschrift mit festem dunklem Schatten: Wörter steigen nacheinander ein, ein Zeichen in Orange landet zuletzt (Playful-Stil) |
| Designelemente | ShoePrint | Gedrückter, zweifarbiger Schuhabdruck (links/rechts) für Schrittspuren (Playful-Stil) |
| Animationseffekte | SteppingDots | Orange Punkte poppen nacheinander entlang einer Kurve auf und verbinden eine Illustration mit dem Satz (Playful-Stil) |
| Animationseffekte | DustPuff | Weiche Staubwolke bei Bodenkontakt, wie bei jedem Schritt (Playful-Stil) |
| Soundeffekte | Playful-Klangbaukasten | Weiche, selbst erzeugte Klänge: Kies-Schritte, Luftbewegung, kleiner harmonischer Akzent; seit 2026-12-03 auch Wassertropfen, Blase, Schnüffeln, Flügelschlag, Holzknarzen (Playful-Stil) |
| Szenen | PlayfulScene *(freigegeben 2026-12-04)* | Baut einen kurzen Spaß-/Hinweis-Effekt nur aus einer Liste in einer JSON-Datei zusammen (Satz, Punkte, Noten, Tropfen, Duftlinien, Tempo-Linien, Funken, fliegender Storch, Barfußspuren, Beschriftungs-Pin, Wackel-Bögen, Herzen; seit 2026-12-04 auch Reaktionsgesichter, Luftblasen, Fragezeichen/Eier, Kau-/Aufprall-Striche, klatschende Hände, Drehpfeile), auch einem Tier oder Kameraschwenk folgend — neue Effekte ohne neuen Code |
| Designelemente | MusicNote, WaterDrop, Sparkle, BareFootPrint, FlyingStork *(Entwurf)* | Kleine gedrückte Motive im Playful-Stil: Musiknote, Wassertropfen, Glanz-Funke, nackter Fußabdruck, fliegender Storch |
| Szenen | EffectReview *(Werkzeug)* | Prüf-Video: alle Effekte eines Videos nacheinander über den echten Szenen, nummeriert, mit Ton, geplantem Sprechertext und Zeitbalken — zum Beurteilen in einem Durchgang |

Status: ✅ verfügbar (konfigurierbar, wiederverwendbar) · 🧪 vorhanden, aber videospezifisch/intern (nur nach Refactoring oder als Vorlage nutzbar) · 📋 geplant (existiert nicht).
Alle Kompositionen: Export-Standard `PRODUCTION_STANDARDS` §10 (4K UHD, 30 fps, H.264 CRF 16, Rec. 709, AAC 48 kHz; in `remotion.config.ts`; 1080p-Szenen mit `--scale=2`), MP4 über `npx remotion render src/index.ts <CompositionId> out/<slug>/<CompositionId>.mp4`; Einzelbild `npx remotion still …`. Registrierung in `src/Root.tsx`. Design-/Timing-Standards und Nutzerpräferenzen: `docs/BROLL_GUIDELINES.md` (§13 Route Check, §14 bewährte Muster).

## 1. Vollständige Videosequenzen

### 🧪 MulhouseTripScore — Urteil-Sequenz („TASAN Trip Score“)
- **Was:** 8 Szenen (Frage/Kontext, was gefiel, was nicht, Community-Bewertungen, Zielgruppe, persönliches Zitat, Sterne-Übersicht, Endscore mit Count-up), dunkler Premium-Hintergrund, Fotos mit Ken Burns, Crossfades.
- **Einsatz:** Bewertungs-/Fazit-Abschnitt (S6). Als Vorlage für ein späteres konfigurierbares `TripScore`.
- **Pfad:** `src/mulhouse-automobile-museum/MulhouseTripScore.tsx` · Composition `MulhouseTripScore` (Dauer berechnet: Summe der Szenen − 7 × 0,6 s).
- **Konfiguration:** keine; Inhalte sind Konstanten am Dateianfang (`COMMUNITY_RATINGS`, `FINAL_CATEGORIES`, `QUOTE_LINES`, `IMAGES`, Texte). Score wird berechnet, nie hartkodiert.
- **Einschränkungen:** komplett Mulhouse-spezifisch (Texte, Fotos, Noten), 1092 Zeilen in einer Datei; Dark/Gold fest.
- **Beispiel:** `npx remotion render src/index.ts MulhouseTripScore out/<slug>/MulhouseTripScore.mp4`
- **Standard-Design (final, 2026-11-27):** Theme `editorial` ist der Default: Inter, Waldgrün/Graugrün/Terrakotta, linksbündiger Infoblock bei 8 % Breite ohne Container, `Icon`-SVGs, abgeschwächte Karte ohne Orts-Beschriftungen. Details und Maße: `BROLL_GUIDELINES` §14; Referenz-Config `NATUROPARC_ROUTE_CHECK_EDITORIAL_CONFIG` (`src/naturoparc/NaturoparcRouteCheck.tsx`, Composition `NaturoparcRouteCheckEditorial`).
- **Wiederverwendbare Teile (intern):** Beat-System, Sterne, Count-up, Hintergrund → siehe §4, §6, §7, §8 und Refactoring-Liste.

### 🧪 ReviewCheck — TASAN Review Check (ENTWURF v4 transparent, NICHT freigegeben; nicht in der Toolbox)
- **Was:** transparentes Grafik-Overlay für den Videoabschluss (Hintergrund wählt der Nutzer in CapCut): Intro (Kennung, Ziel, Google-Bewertung mit Datum) → N Abschnitte (Standard 5): redaktionelle Überschrift / Besucherfrage / Erkenntnis-Satz (`inhalt.darstellung`) in Inter, danach eine Rezension als Beleg in Newsreader-Serif auf einer Feldnotiz-Karte → Ende mit der Ausblendung der letzten Rezension. **Kein Fazit, kein Footage, keine vollflächigen Effekte.**
- **Pfad:** `src/review-check/` (`ReviewCheck.tsx`, `schema.ts`, `presets.ts`: `REVIEW_CHECK_ENTWURF_V4` (aktuell, transparent), Referenzen `…_V3` (= v4 mit Footage + Fazit-Platzhalter), `…_V2`, `…_V1` (alle pixelgleich geprüft), `normalizeFrage`, `haltezeit`, `exitTail`, `reviewCheckTimeline`); Video-Wrapper `src/naturoparc/ReviewCheckNaturoparc.tsx`, Inhalt `src/naturoparc/review-check.json` (ohne `fazit`).
- **Studio-Ordner:** „Review-Check“ = `ReviewCheck-NaturOparC` (aktuell; Transparenz mit dem Schachbrett-Schalter der Studio-Vorschau prüfen — wird nie gerendert) · „Review-Check-Module“ = `…-Intro`, `…-Abschnitt-1…5` · „Review-Check-Referenzen“ = `…-EntwurfV3`, `-EntwurfV2`, `-EntwurfV1`, `-Kino`, `-Glas`.
- **Parameter (Inspector):** `ausgabe.teil` (gesamt · intro · abschnitt) + `ausgabe.abschnitt` · `inhalt.darstellung` · je Abschnitt `ueberschrift`, `kennzeichnung`, `autorVorname` + `autorNachnameLaenge` (nur Länge), `kartenSeite`, `dauer` (0 = automatisch), `voiceOverDauer` · `inhalt.fazit` optional (nur Referenzen) · `layout.kartenSkalierung`, `sterneAbstand`, `fortschritt` (segmente · zahl · aus), `kennzeichnungZeigen`, `nameModus` · `stil.kartenAufbau`, `sterneFarbe`, `sterneLeer`, `papierStruktur`, `nameUnschaerfe`, `kartenOpazitaet` · `timing.haltezeitModus`, `lesetempo`, `haltezeitKorrektur` (v3/v4: −1 s) · `hintergrund.modus` „transparent“ (Standard; video/bild/farbe nur Referenzen).
- **Dauer (automatisch):** Intro + Summe der Abschnitte (Überschrift-Vorlauf 1,3 s + Haltezeit, mindestens Voice-over + 0,6 s) + Ausblend-Nachlauf (5 Frames, bis die Ausblendung fertig ist). NaturOparC v4: **1270 Frames = 42,33 s**; Module: Intro 155 · Abschnitte 199 / 233 / 216 / 266 / 226 Frames. 1920×1080 Design, Export 1080p (Test) oder 2160p (final, `--scale=2`).
- **Export (`scripts/review-check/export.py`):** `render <Präfix> --teile alle|intro|gesamt|1,2,… [--aufloesung 1080|2160] [--format prores|webm] [--final]` (Bundle einmal pro Aufruf) · `vergleich <Präfix> --teil 1` · `check <Datei>`. Dateien `out/<slug>/review-check/<slug>-review-check_<nn-teil>_<auflösung>p.mov`, z. B. `naturoparc-review-check_01-am-schoensten-mit-kleinen-kindern_2160p.mov`. ProRes über `remotion.overlay.config.ts` (8-Bit-Alpha; die gemeinsame `remotion.alpha.config.ts` des Markenintros bleibt unverändert) + verlustfreie bt709-Kennzeichnung per Remux.
- **Formatvergleich (Abschnitt 1, 6,63 s, Frame 100 gegen PNG-Referenz, 2026-12-02):**

| Variante | Größe | MB/s | Abweichung sichtbar (RGB Ø/max · Alpha max) | außerhalb der Grafik | Bemerkung |
|---|---|---|---|---|---|
| alt: ProRes 4444 mit vollflächigen Verläufen/Vignette, 1080p (7,17 s) | 641,9 MB | 89,5 | — | Alpha fast überall > 0 | Ursache der Größe: halbtransparente Vollflächen |
| ProRes 4444, 16-Bit-Alpha, 1080p | 114,1 MB | 17,2 | 0,05 / 3 · 1 | exakt 0 | praktisch verlustfrei |
| **ProRes 4444, 8-Bit-Alpha + bt709, 1080p (Standard)** | **95,6 MB** | **14,4** | 0,05 / 4 · 2 | exakt 0 | praktisch verlustfrei, getaggt |
| ProRes 4444, 16-Bit-Alpha, 2160p | 341,2 MB | 51,5 | 0,04 / 3 · 1 | exakt 0 | 8-Bit-Alpha ≈ −16 % |
| VP9 + Alpha (WebM), 1080p | 0,8 MB | 0,1 | 0,78 / 60 · 9 | bis 2/255 | Papierstruktur geglättet, leichte Blöcke |
| VP9 + Alpha (WebM), 2160p | 2,1 MB | 0,3 | 0,73 / 57 · 10 | bis 2/255 | wie oben |

  Hochrechnung ProRes-Standard: ganzer Review Check ≈ 0,6 GB (1080p) bzw. ≈ 1,8 GB (2160p). **CapCut: ProRes 4444 mit Alpha bestätigt** (Nutzertest 2026-12-02, Transparenz einwandfrei) → Standard; VP9 in CapCut nicht getestet und nicht mehr nötig.
- **Grenzen:** Entwurf; Ton nur vorbereitet (aus); Farben als Hex-Text (`zColor` bräuchte `@remotion/zod-types`); Studio kann die berechneten `defaultProps` nicht zurückschreiben (Baseline geschützt); Layout gross/kompakt nach Zeichenzahl; ohne Abdunklung hängt die Lesbarkeit der Überschrift auf hellem Footage vom Textschatten bzw. von CapCut ab.
- **Finale Dateien NaturOparC (2026-12-02):** `out/naturoparc/review-check/final/` — gesamt (1270 Frames, 1,9 GB) + Intro + 5 Abschnitte, ProRes 4444 + Alpha, 4K, 30 fps, bt709; Liste und Prüfung: `analysis/naturoparc/REVIEW_CHECK.md` §14.12.
- Nach Freigabe: `APPROVED_REVIEW_CHECK_V1` aus dem freigegebenen v4-Stand anlegen, Toolbox-Zeile + Status ✅.

### 📋 Weitere Sequenzen (Katalog `PRODUCTION_STANDARDS` §6)
Cost Check, Planning Check, Trip Check. Noch nicht gebaut — beim Bau als konfigurierbare Komponente mit `src/<slug>/<name>.json` anlegen.

## 2. Intro- und Outro-Szenen

### ✅ TasanBrandIntro — TASAN-Markenintro (freigegeben)
- **Was:** Original-Kling-Video (Buchstaben formen sich, Lichtpunkt, Glint) als reines Compositing: feste Crop-Maske ab Frame 0, Hintergrund per `mix-blend-mode: lighten` exakt an `#030509` angeglichen, weiche Alpha-Kante, Fade-out 0,5 s + 1 s ruhiger Hintergrund.
- **Einsatz:** Marken-Intro für jedes Video (Kanalstandard bis das Wasserzeichen-Reveal gebaut ist, s. u.).
- **Pfad:** `src/brand/TasanBrandIntro.tsx` · Quelle `public/brand/videos/kling_20260911_VIDEO_Edit__Vide_5980_0.mp4` · Composition `TasanBrandIntro`.
- **Format:** 3840×2160, 30 fps, 161 Frames (5,4 s), MP4 inkl. Ton des Kling-Videos (Ton fadet mit).
- **Konfiguration:** keine Props; nur Konstanten (`FADE_START`, `FADE_DURATION`, `HOLD_DURATION`, `BACKGROUND_COLOR`, `VERTICAL_NUDGE`, Crop-Grenzen).
- **Einschränkungen:** Crop und Fade sind auf die Kling-Quelle abgemessen (der große Ring darf nie sichtbar werden); Feather ≈ 20 px nativ (geometrische Obergrenze); der Render `out/brand/TasanBrandIntro.mp4` (2026-09-13) ist älter als der Lighten-Fix (2026-11-22) → vor dem Import neu rendern.
- **Beispiel:** `npx remotion render src/index.ts TasanBrandIntro out/brand/TasanBrandIntro.mp4`
- **Doku:** Kommentarkopf der Datei (Messungen des Rings), `LEARNINGS.md` → Branding.

> **Neuentwicklung Logo/Intro (seit 2026-11-30):** läuft nach PRODUCTION_STANDARDS §13 in Phasen; aktuell Styleframes (`src/brand/styleframes/`, Ordner `TASAN-Styleframes` im Studio). Studien, Styleframes und die nicht freigegebenen Varianten unten sind **keine** Bibliotheksbausteine und erscheinen nicht in der Toolbox.

### 🧪 TasanLogo — animiertes Wort-Logo → Eck-Wasserzeichen (Konzeptphase, NICHT freigegeben)
Ersetzt nach Freigabe das separate `TasanBrandIntro` (PRODUCTION_STANDARDS §3). Bis zur Entscheidung bleibt das alte Intro unverändert.
- **Pfad:** `src/brand/TasanLogo.tsx` (Komponente `TasanLogo`, `TasanWatermark`), Vorschau-Kompositionen `src/brand/TasanLogoPreview.tsx` (`TasanLogoPreview`, `TasanLogoMatrix`).
- **Konzepte (`variant`):** `frost` (kräftige Glasröhren, Specular-Sweep) · `etch` (Haarlinie zeichnet sich, verdickt zu Glas, weite Laufweite) · `lens` (Glaslinse fährt über das Wort und enthüllt es). Eigene Monoline-Buchstaben als SVG-Pfade (A ohne Querbalken, mit Punkt).
- **Konfiguration:** `variant`, `corner` (top-left/-right, bottom-left/-right), `backdrop` (dasselbe Footage-Element wie darunter → echtes Glas), `scrim`, `frameOverride`. Timing 66 Frames @30 fps (Reveal 0–30, Hold bis 36, Bewegung 36–64); Endframe = Wasserzeichen.
- **Exporte:** transparent per `remotion.alpha.config.ts` (ProRes 4444 + Alpha, 4K via `--scale=2`), Wasserzeichen als PNG-Still der Komposition `TasanWatermark`. Beispiel: `npx remotion render TasanLogo out/brand/logo/x.mov --config=remotion.alpha.config.ts --scale=2 --props='{"variant":"frost"}'`.
- **Echtes Glas:** nur möglich, wenn das Footage in der Remotion-Komposition liegt (`backdrop`); im transparenten Export bleibt es ein Alpha-sicherer Glaslook (Körperverlauf, Kante, Glanz, Schatten).
- **Einschränkungen:** Vorschau nutzt lokale Proxies in `public/_brandtest/` (gitignored, Familienmaterial).

#### TasanSignatureLogo — Wortmarke „Signatur“ mit Split-A-Choreografie (Konzeptphase, NICHT freigegeben)
- **Entscheidung:** Entwurf 5 „Signatur“ (eigene Zeichnung: geschlossene Körper, A ohne Balken mit flacher Spitze und Punkt) der Wortmarken-Studie. Geometrie zentral in `src/brand/signature.ts` (Polygone, S aus der Mittellinie berechnet, optisches Kerning).
- **Pfad:** `src/brand/TasanSignatureLogo.tsx` (`TasanSignatureLogo`, `TasanSignatureWatermark`), Vorschau `src/brand/TasanSignaturePreview.tsx` (`TasanSignaturePreview` mit `bg`, `sound` A/B/none). V1 (`TasanLogo`) und V2 (`TasanLogoFrostV2`) bleiben als Vergleich.
- **Choreografie (96 Frames @30 fps, Konstanten `SIG`):** ein A in der Mitte (0–12) → teilt sich in zwei A (14–34), S im Spalt (20–34), T/N versetzt (26–43) → Präsentation mit Lichtlauf + Akzent (40–60) → geschwungener Flug mit leichtem Overshoot in die Ecke (56–90) → ab 90 statisch = Wasserzeichen.
- **Material:** milchige Tönung, Lichtsichel an den Kanten, Schattensichel, Unterkanten-Caustic, Haarkante, wanderndes Licht (Winkel dreht bis Flugende, dann fix), weicher Schatten. Alpha-sicher; kein Footage im Glas (siehe LEARNINGS: Three.js verworfen).
- **Sonic Logo v3:** `scripts/brand/make-sonic-logo-v3.py` → `public/brand/audio/logo/tasan-sig-{A,B}.wav`; A „Aurora“ (warm, Drone + Pad-Aufbau, langer Ausklang), B „Pulse“ (Hybrid, straffer). Reine Synthese, Timing-Block spiegelt `SIG`.
- **Export:** `npx remotion render TasanSignatureLogo x.mov --config=remotion.alpha.config.ts --scale=2 --muted`; Wasserzeichen: `npx remotion still TasanSignatureWatermark x.png --scale=2`; Ton separat (WAV) in CapCut an den Overlay-Start legen.

#### Wortmarken-Studie (Entwurfsphase, intern)
- **Pfad:** `src/brand/wordmarks.tsx` (6 statische TASAN-Wortmarken als Einheitenraum + `node`-Renderer), `src/brand/TasanWordmarkMatrix.tsx` (Design-Matrix: flach dunkel/hell, Glas hell/dunkel, Wasserzeichen 1:1; Composition `TasanWordmarkMatrix`), `src/brand/TasanFontSpecimen.tsx` (Schriftmuster, `TasanFontSpecimen`). Footage-Proxies als `public/_brandtest/{bright,dark,busy}.jpg` (lokal, gitignored).
- **Glas-Renderer (`GlassMark`):** geschlossener Körper — Footage durch die Buchstaben (vergrößert + Milchglas-Blur), Tönung, Sheen, Lichtsichel nur an oberen Kanten, Unterkanten-Caustic, Haar-Innenkante (feMorphology erode), weicher Schatten. Keine Konturlinie rundherum.

#### TasanLogoFrostV2 — Iteration 2 des Konzepts Frost (Konzeptphase, NICHT freigegeben)
- **Pfad:** `src/brand/TasanLogoFrostV2.tsx` (`TasanLogoFrostV2`, `TasanWatermarkV2`); V1 (`TasanLogo` variant `frost`) bleibt als Vergleich. Vorschau/Vergleich: `TasanLogoV2Preview` (`bg`, `real`, `sound` A/B/none), `TasanLogoCompare` (`bgTop`, `bgBottom`).
- **Neu gegenüber V1:** kompaktere Wortmarke (~25 % schmaler, optisches Kerning), räumliches Glas aus Maskenebenen (Körperverlauf, Lichtseiten-Glanzsichel, Schatten-Sichel, Caustic an der Unterkante, gerichtetes Kantenlicht, feine Chromatik, Glasperlen als A-Punkte), **wanderndes Licht** (Lichtwinkel dreht sich bis Bewegungsende, danach fix), Buchstaben-Aufbau per Wipe von unten + Blur-in + Stagger, diagonaler Sweep + dünner Anamorphic-Streak, **Optical Sizing** (beim Verkleinern dickere Striche + weitere Laufweite), Bewegung mit Scale-vor-Position und leichtem Bogen. 76 Frames @30 fps (Aufbau 2–32, Sweep 24–46, Move 40–70, ab 70 statisch).
- **Sonic Logo:** `scripts/brand/make-sonic-logo.py` (reine numpy-Synthese, keine Samples → rechtlich eindeutig) erzeugt `public/brand/audio/logo/tasan-sonic-A.wav` („Crystal“, 5 Glasglocken pro Buchstabe) und `-B.wav` („Warm“, Sub-Swell + Singing-Glass); Timing-Block im Skript spiegelt die Konstanten der Komponente (`V2_*`).
- **Export:** `npx remotion render TasanLogoFrostV2 out/brand/logo/v2/x.mov --config=remotion.alpha.config.ts --scale=2 --muted` + `npx remotion still TasanWatermarkV2 …png --scale=2`; Ton separat als WAV in CapCut an den Animationsstart legen.

### 📋 Outro
Nicht entworfen.

## 3. Karten- und Routenanimationen

### ✅ RouteCheck — Anfahrts-Szene (konfigurierbar)
- **Was:** Echte Karte (MapLibre + OpenFreeMap), echte OSRM-Routen, Natural-Earth-Ländergrenzen, Ziel-Marker, Herkunftsorte mit Route/Fahrzeit, Infotafel (Glas) mit Titel, Untertitel, Ort, Parkplatz/ÖPNV; Kamera-Push-in; Themes `dark` (= Video 1) und `light` (creme/grün, familiär).
- **Einsatz:** „Standort & Anreise“ in jedem Video (S6).
- **Pfade:** Komponente `src/route-check/RouteCheck.tsx` · Config `src/<slug>/route-check.json` · Wrapper `src/<slug>/<Name>RouteCheck.tsx` · Routen `public/geo/<slug>-routes.geojson` · Stile `public/geo/tasan-map-style(-light).json` · Grenzen `public/geo/country-borders.geojson` · Erstbau `scripts/new-route-check.py`, Routen neu `scripts/fetch-routes.py <slug>`.
- **Konfiguration** (Typ `RouteCheckConfig`, im Code dokumentiert): `heading`, `subtitle`, `destination{name,tagline,location,country,coords}`, `origins[{key,label,country,time,emphasis,coords,labelOffset,at}]`, `infoLines[{text,size,at,fade}]`, `countryLabels`, `cameraPadding`, `theme` (Standard `editorial`; `light`/`dark` = Altbestand), `infoLines[].icon` (`parking`/`bus`), `mapBackground`, `plate{background,blur,saturate,border,shadow}`, `plateOffsetX/Y`, `plateWidth`, `timing{establishSeconds,destinationAt,firstOriginAt,originStep,fadeSeconds,endImageAt,plate,title,tagline,location,originDrawSeconds,labelDelaySeconds,labelFadeSeconds,smoothRoutes}` (alles in Sekunden; die vier letzten seit 2026-12-04: Routen-Zeichendauer, Start/Dauer der Orts-/Fahrzeit-Labels, weiches easeInOut-Zeichnen + easeOut-Labels; ohne Angabe Standard 0,8 s / 0,53 s / 0,53 s / linear = Verhalten vorher). `RouteDraw` hat dafür optional `easing`. Prop `holdSeconds` = Endbild-Dauer; Gesamtdauer = `endImageAt` + `holdSeconds` (`routeCheckTimeline()`).
- **Optionale Zusatz-Config (seit 2026-11-29, Standard = unverändert):** `mapEmphasis{borders,rivers{highlightNames,minorWidth,minorColor},motorways}` (Karten-Hierarchie Grenzen/Rhein/Autobahnen), `infoLeft` (px, Infoblock näher zum Ziel), `destArrow{delay,seconds,bow,gapStart,gapEnd,width}` (geschwungener Terrakotta-Pfeil Titel → Zielmarker, Titelbreite wird gemessen). Länderlabels im Editorial-Theme kräftiger (700, Alpha 0.5). Werte NaturOparC: `route-check.json`; Begründung/Maße `BROLL_GUIDELINES` §14.
- **Beispiel:** `python3 scripts/new-route-check.py <slug> --name … --place … --heading … --subtitle … --origins "Basel|CH,…"`, dann das ausgegebene `<Composition>` (mit `calculateMetadata` über `routeCheckTimeline`) in `src/Root.tsx` einfügen; Referenz `NaturoparcRouteCheck`. Render: `npx remotion render src/index.ts NaturoparcRouteCheck out/naturoparc/NaturoparcRouteCheck.mp4 --scale=2` (4K).
- **Format:** entworfen in 1920×1080, Ausgabe 3840×2160 mit `--scale=2` (Standard §10), 30 fps, MP4; deckend (kein Alpha), also als eigene B-Roll-Szene, nicht als Overlay.
- **Einschränkungen:** Kacheln werden beim Rendern live von OpenFreeMap geladen (Internet nötig); Labeltexte fest deutsch/Auto (Emoji-Pin nur noch in light/dark) (`· Auto ≈ …`, `📍`); nur Verkehrsmittel Auto; Label-Kollisionen im Endbild von Hand lösen (`labelOffset`, `countryLabels`); neue Farbpalette = Eintrag in `THEMES`; Kamera-Push-in (`cameraAt` + MapLibre `jumpTo`) ist an die Karte gebunden und bewusst Teil von `RouteCheck`. Gebaut aus `AnimatedTitle`, `TextReveal`, `GlassPanel`/`DarkPanel`, `RouteDraw`, `MarkerPulse` (§4–§7).
- **Details/Standards:** `docs/BROLL_GUIDELINES.md` §13.

### 🧪 MulhouseRouteCheck — Referenzimplementierung Video 1
`src/mulhouse-automobile-museum/MulhouseRouteCheck.tsx` (Composition `MulhouseRouteCheck`, 480 Frames). Städte, Texte, Routen (`public/geo/routes.geojson`) hartkodiert; bleibt unverändert, damit Video 1 gleich rendert. Neue Ziele nutzen `RouteCheck`.

### ✅ Karten-Assets
Dunkler und heller Kartenstil, Ländergrenzen, vendorter MapLibre-Worker (`public/maplibre/`, nötig, sonst laden Kacheln still nicht), deterministisches Rendern (`jumpTo` + `delayRender` auf `idle`). Muster siehe `RouteCheck.tsx` und `LEARNINGS.md`.

## 4. Titel- und Textanimationen

| Baustein | Status | Pfad | Kurz |
|---|---|---|---|
| `AnimatedTitle` — Überschrift + Untertitel | ✅ | `src/components/AnimatedTitle.tsx` | Props `title`, `subtitle`, `color`, `subtitleColor`, `shadow`, `fadeFrom/fadeTo` (Frames, Standard 6–28), `top`, `titleSize`, `subtitleSize`; zentriert oben, bleibt nach dem Einblenden stehen. Beispiel: `<AnimatedTitle title="…" subtitle="…" color="#1f3d2b" subtitleColor="rgba(31,61,43,0.7)" />` |
| `TextReveal` — Text-Reveal | ✅ | `src/components/TextReveal.tsx` | Props `at`, `duration` (Frames), `rise` (px, Standard 10), `style`; rendert ein `<div>` mit Opacity/Transform, `easeOutCubic`; Platz von Frame 0 reserviert (nichts verschiebt sich). Beispiel: `<TextReveal at={90} duration={18} style={{fontSize: 38}}>Tier- und Naturpark</TextReveal>` (Route Check rechnet Sekunden aus der Config in Frames um) |
| Beat-System `layoutBeats` / `beatStyle` / `HeaderBeat` / `TextBeat` | 🧪 intern | `MulhouseTripScore.tsx` | `{enter, hold, exit}` je Botschaft, Crossfade-Überlappung, Länge = Summe der Phasen, 22 px Rise |
| Count-up Endscore + Puls | 🧪 intern | `MulhouseTripScore.tsx` (`FinalScene`) | 1 s Hochzählen, danach statischer Hold ≥ 4 s |
| `PlayfulPhrase` — Schlüsselsatz (Playful-Stil) | ✅ | `src/components/playful/PlayfulPhrase.tsx` | Props `frame` (aktueller Frame der Szene), `words[{text, at}]`, `accent{text, at}`, `exitFrom`, `size` (Standard 136), `style` (Position/Drehung). Outfit 700, Ivory + `extrudeShadow`, Wörter steigen mit `CURVE.enter` ein (−36/+16 px), Akzentzeichen Orange mit `CURVE.settle`. Beispiel: `<PlayfulPhrase frame={frame} words={[{text:'Los',at:10},{text:'geht’s',at:14}]} accent={{text:'!',at:19}} exitFrom={50} style={{position:'absolute',left:560,top:800}} />`. Regeln: PRODUCTION_STANDARDS §12 |
| Szenen-Captions mit Emojis | 📋 | — | ersetzt durch den Playful-Stil: Schlüsselsatz + Illustration ohne Gesichter (§12) |

## 5. Informationskarten und transparente Overlays

| Baustein | Status | Pfad | Kurz |
|---|---|---|---|
| `GlassPanel` — Glas-Tafel | ✅ | `src/components/GlassPanel.tsx` | Props `style` (Position/Größe), `background` (inkl. Alpha), `blur`, `saturate`, `border`, `shadow`, `radius`, `padding`, `fadeIn{at,duration}`; eigene Glas-Ebene (`backdrop-filter`, funktioniert im Render) + deckender Inhalt; Standard `rgba(250,247,235,0.24)` + 5 px Blur; Platzbedarf des Inhalts von Frame 0 → feste Größe |
| `DarkPanel` — dunkle Tafel | ✅ | `src/components/GlassPanel.tsx` | gleiche Props wie `GlassPanel`, Standard dunkle Füllung `rgba(8,10,15,0.65)`, kein Blur (Look von Video 1, Route-Check-Theme `dark`) |
| `PlainText` — Text ohne Tafel | ✅ | `src/components/GlassPanel.tsx` | gleiche Box/Padding wie `GlassPanel` (Text liegt an derselben Stelle), aber ohne Fläche, Blur, Rahmen und Schatten; nur `textShadow`. Im Route Check per `config.plate.enabled: false` (+ optional `plate.textShadow`) |
| `Icon` — Linien-Icons | ✅ | `src/components/Icons.tsx` | `name` `parking` \| `bus` \| `pin`, `size`, `color`; 24er-viewBox, Strich = Farbe, keine Emojis (Route-Check-Theme `editorial`) |
| Foto-Beats (Vollbild/Seitenlayout mit Textschutz-Verlauf, Ken Burns) | 🧪 intern | `MulhouseTripScore.tsx` (`SammlungBeat` …) | Foto + Text, Ken-Burns-Zoom 4 % |
| Alpha-Overlays für CapCut (ProRes 4444) | ✅ | `remotion.overlay.config.ts`, `scripts/review-check/export.py` | ProRes 4444 + 8-Bit-Alpha + bt709, modular (Teile + gesamt), Test 1080p / final 2160p; Transparenz in CapCut bestätigt 2026-12-02; VP9 + Alpha nur Option (ungetestet in CapCut) |

## 6. Emojis und Illustrationen
- ✅ Emoji als Text im Layout (`📍` vor dem Ort in `RouteCheck`; Systemfont-Emoji, rendert in Remotion).
- 🧪 SVG-Bausteine in `MulhouseTripScore.tsx`: `StarIcon`, `RatingStar` (Teil-Füllung), `StarRow`, `CarSilhouette`.
- ✅ Playful-Illustrationen: `ShoePrint` (`src/components/playful/ShoePrint.tsx`, Props `width`, `right`, `opacity`; gedrückt zweifarbig, Profil in Ivory; Drehung/Verkürzung von außen per `transform`). Weitere Motive (Pfote, Welle, Note, Blase) entstehen pro Szene nach den Regeln in PRODUCTION_STANDARDS §12.3 und werden bei Wiederverwendung hier ergänzt.
- 📋 Emoji-Animationen: im Playful-Stil bewusst nicht vorgesehen (§12: keine Gesichter/Cartoonfiguren).

## 7. Visuelle Effekte
- ✅ `RouteDraw` — `src/components/RouteDraw.tsx`: Route zeichnet sich auf (SVG `pathLength=1` + `strokeDashoffset`) mit Casing; Props `points` (Pixelkoordinaten), `start`/`end` (Frames), `color`, `casingColor`, `width` (3), `casingExtra` (2,2); eigener Vollbild-`<svg>`; funktioniert mit beliebigen Pixelpunkten, nicht nur Karten.
- ✅ `MarkerPulse` — `src/components/MarkerPulse.tsx`: Punkt mit Spring-Einblendung, Halo-Ring und optionalem Puls-Ring (34 Frames); Props `x`, `y`, `at`, `color`, `radius` (18), `haloGap`, `haloOpacity`, `haloWidth`, `pulse`, `fadeInFrames`, `springDelay`. Ruhiger Herkunftsmarker: `pulse={false} fadeInFrames={10} springDelay={4} haloGap={8} haloOpacity={0.4} haloWidth={1.5}`.
- ✅ `SteppingDots` — `src/components/playful/SteppingDots.tsx`: Punktreihe entlang einer Kubik-Bézierkurve (`path{a,b,c,d}`), Props `frame`, `startAt`, `exitFrom`, `count` (4), `gap` (2,5 Frames), `radius` (10 px, jeder Punkt −1,2 px), `color` (Orange). Pop mit `CURVE.settle`, Abgang gestaffelt.
- ✅ `DustPuff` — `src/components/playful/DustPuff.tsx`: Props `size`, `opacity`, `color` (Kies); radialer Verlauf, keine Kontur; Größe/Deckkraft/Drift pro Schritt in der Szene animieren (Vorbild `ParkingStartV6`).
- ✅ Kamera-Push-in (≈ 4 % Zoom, kein Pan, `easeOutCubic`, `timing.establishSeconds`) — an die MapLibre-Karte gebunden, Teil von `RouteCheck.tsx` (`cameraAt`); bewusst nicht als eigene Komponente (nicht ohne Karte nutzbar).
- ✅ Lighten-Blend-Hintergrundangleich + feine Alpha-Maske (`TasanBrandIntro.tsx`); Fade-out des Intros (Opacity + Ton, an die Kling-Quelle gebunden) bewusst nicht ausgelagert.
- 🧪 **Premium-Hintergrund** (driftende Verläufe, Auto-Silhouette; `Background` in `MulhouseTripScore.tsx`), Ken Burns (`kenBurnsScale`).

## 8. Übergänge
- 🧪 `@remotion/transitions` `TransitionSeries` + `fade()` mit `linearTiming` 0,6 s (`MulhouseTripScore.tsx`; Band 0,5–0,9 s).
- ✅ Fade-out auf Hintergrundfarbe (`TasanBrandIntro.tsx`).
- 📋 Weitere Übergänge (Wisch, Zoom, Wasserzeichen-Reveal) bei Bedarf.

## 9. Soundeffekte
- Remotion-Kompositionen tragen keinen Soundeffekt; das Intro trägt den Ton des Kling-Videos. Playful-Animationen bekommen ihren Ton separat als WAV: ✅ **Playful-Klangbaukasten** `scripts/playful/sfx_blocks.py` (`step`, `air`, `pluck`, `mix`, `write`; Pegel −14 dBFS, Regeln PRODUCTION_STANDARDS §12.8), Szenen-Skript z. B. `scripts/naturoparc/make-parking-sfx-v6.py` (Ereignisse in Frames, 30 fps).
- 🧪 `public/brand/audio/*.wav` (8 Dateien `tasan-*.wav`) liegen aus früher Intro-Entwicklung im Repo, sind in keiner Komposition eingebunden und nicht freigegeben.
- 📋 SFX-Bibliothek (Whoosh, Pop, Klick) — Ton bleibt Aufgabe des Nutzers; Claude analysiert kein Audio (`LEARNINGS.md` → Ton).

## 10. Hilfsfunktionen und Werkzeuge
| Name | Pfad | Zweck |
|---|---|---|
| `routeCheckTimeline(cfg, holdSeconds, fps)` | `src/route-check/RouteCheck.tsx` | Zeitplan (Frames) und Gesamtdauer aus Config; in `calculateMetadata` nutzen |
| `cameraAt(frame, start, end, establish)` | dito | Kamera aus dem *aktuellen* Frame (Render-Tabs starten mitten im Video) |
| `layoutBeats`, `sceneDuration`, `beatStyle` | `MulhouseTripScore.tsx` | Phasen → absolute Frame-Fenster |
| `FONT`, `CLAMP`, `easeOutCubic`, `SPRING_CONFIG` | `src/components/shared.ts` | gemeinsame Primitive der Komponenten (freigegebene Werte); `MulhouseTripScore`/`TasanBrandIntro` haben noch eigene Kopien (unangetastet, freigegeben) |
| `scripts/new-route-check.py`, `scripts/fetch-routes.py` | `scripts/` | Route-Check-Gerüst bzw. OSRM-Routen cachen |
| Frame-Prüfung | `npx remotion ffmpeg -ss <t> -i <mp4> -frames:v 1 <png>` | echte MP4-Frames prüfen statt nur Stills |

## 11. Bekanntes Refactoring
Erledigt (2026-11-27): `TextReveal`, `AnimatedTitle`, `GlassPanel`/`DarkPanel`, `RouteDraw`, `MarkerPulse` und `shared.ts` aus `RouteCheck.tsx` in `src/components/` gelöst; `RouteCheck` rendert bildgleich zum vorherigen Stand (MP4-Vergleich). Bewusst nicht gelöst: Kamera-Push-in (kartengebunden) und Intro-Fade-out (trivial, an die Kling-Quelle gebunden).

Offen (nur dokumentiert, erst bei Bedarf):
1. `RouteCheck`: Beschriftungstexte (`· Auto ≈`, `📍`) und Verkehrsmittel in die Config (`labels`), falls ein Video Bahn/Fuß braucht.
2. `MulhouseRouteCheck` auf `RouteCheck` migrieren — nur mit bildgleicher Verifikation (Video 1 darf sich nicht ändern).
3. `MulhouseTripScore` → konfigurierbares `TripScore` (Inhalt in `src/<slug>/trip-score.json`) mit herausgelöstem Beat-System, Sternen (`RatingStar`), Count-up und Foto-Beats; dabei `shared.ts` statt eigener Kopien nutzen; Voraussetzung: Video 2 braucht den Abschnitt (S8).
4. Unbenutzte `public/brand/audio/*.wav` klären (löschen oder einbinden) und Test-Composition `MulhouseTest` in `Root.tsx` entfernen, wenn Video 1 nicht mehr angefasst wird.
5. Neue Komponenten aus geplanten Funktionen (Wasserzeichen-Reveal; Alpha-Export für CapCut ist mit ProRes 4444 gelöst, siehe §12) als eigenständige Komponenten in `src/components/` bauen und in die Toolbox eintragen.

## 12. TASAN Playful Documentary — Bausteine und Pilot

Regeln, Farben, Typografie, Bewegung, Ton und Export: `docs/PRODUCTION_STANDARDS.md` §12 (einzige Quelle; hier nur Technik).
- **Tokens und Kurven:** `src/components/playful/tokens.ts` (`PLAYFUL.color`, `PLAYFUL.type`, `CURVE.enter|settle|exit|sweep` als numerisch gelöste Bézierkurven, `prog`, `bell`, `extrudeShadow`). Neue Playful-Komponenten importieren nur von dort, keine eigenen Farbwerte.
- **Komponenten:** `PlayfulPhrase`, `ShoePrint`, `SteppingDots`, `DustPuff` (siehe §4, §6, §7). Bewusst klein gehalten; eine Szene ist eine Komposition aus diesen Teilen plus Konfiguration im Szenen-File (Positionen, Frames).
- **Pilot/Referenz:** `src/naturoparc/overlays/ParkingStartV6.tsx` (Komposition `NaturoparcParkingStartV6`, 1920×1080, 60 Frames @30 fps). **Eigener Einstieg** `src/naturoparc/overlays/index.ts` / `OverlaysRoot.tsx`, damit das gemeinsame `src/Root.tsx` unberührt bleibt (beim gemeinsamen Closeout dort eintragen). Vorschau über echtem Material: Komposition `NaturoparcParkingStartV6Preview` mit `--public-dir` (Proxy `seg9.mp4` + SFX, nicht committet). Archiv V1–V5: `src/naturoparc/overlays/archive/`, nur Vergleich.
- **Render:** `npx remotion render src/naturoparc/overlays/index.ts NaturoparcParkingStartV6 <out>.mov --config=remotion.alpha.config.ts`, danach `ffmpeg -i in.mov -an -c:v copy out.mov`; Prüfung und Dateinamen: §12.11.
- **Verifikation beim Auslagern (2026-11-29):** `ParkingStartV6` rendert nach dem Herauslösen der Komponenten pixelgleich (5 Frames) und der Ton bytegleich.
- **Einschränkungen:** Schrift lädt über `@remotion/google-fonts` (Internet beim Rendern).

### ✅ PlayfulScene + Effekt-Batch (NaturOparC S8, 2026-12-03; vom Nutzer nach drei Review-Runden freigegeben 2026-12-04)
- **Pfad:** `src/components/playful/PlayfulScene.tsx` (Renderer), `shapes.tsx` (Motive), `EffectReview.tsx` (Prüf-Reel), Konfiguration pro Video `src/<slug>/overlays/effects.json`, dünner Wrapper `src/<slug>/overlays/Effects.tsx` (Kompositionen `<Slug>Fx` mit Prop `id`, transparent; `<Slug>FxReview`, 1280×720, liest `reel.json` aus dem `--public-dir`). Batch: `scripts/playful/fx_batch.py`, Werte ändern: `scripts/playful/fx_config.py`.
- **Elementtypen** (Positionen in px auf 1920×1080, Zeiten in Frames @30; jedes Element optional `track` = `[[frame, dx, dy], …]` für Schwenks/bewegte Tiere; zusätzlich `track` für den ganzen Effekt):
  - `phrase` — `PlayfulPhrase` (`words [[text, frame]]`, `accent`, `exitFrom`, `x`, `y`, `size`, `rotate`, `tone: ivory|deep`, `wobble {from,to,amp,cycles}` = gedämpftes Balancieren)
  - `dots` — `SteppingDots` (`path` 4 Punkte, `startAt`, `exitFrom`, `count`, `radius`)
  - `notes` — Musiknoten (`items [[x,y,frame]]` oder `[[x,y,frame,dx,dy]]` = Note steigt vom Tier/Ursprung zu x+dx/y+dy, `size`, `accentLast`, `ping` = feiner Ring am Ursprung im Moment des Tons, z. B. Froschchor)
  - `drop` — fallender Tropfen mit Wellenringen (`x`, `y0`, `y1`, `at`, `hang`, `fall`, `size`, `ring`, `flat` 0,32 = Wasserfläche / 1 = Kreis, `splash`)
  - `scent` — aufsteigende Duft-/Dampflinien (`x`, `y`, `at`, `exitFrom`, `count`, `length`, `angle`, `spread`, `wave`)
  - `speed` — Tempo-Linien (`x`, `y`, `at`, `exitFrom`, `count`, `length`, `gap`, `angle`, `thick`)
  - `sparkles` — Glanz-Funken (`items [[x,y,frame,size]]`, `exitFrom`)
  - `bird` — fliegender Storch mit Flügelschlag und Punktspur (`path` 4 Punkte, `at`, `dur`, `size`, `scaleEnd`, `flapFrames`, `trail`)
  - `bareprints` — Barfußspur (`items [[x,y,rot,right,frame,width]]`, `exitFrom`, `ouch` = Index mit drei orangen „Autsch“-Strichen, `tone: green|ivory`)
  - `pin` — Beschriftungs-Pin: oranger Punkt + Linie (`x`, `y`, `to`, `at`, `exitFrom`, `color`)
  - `wobble` — Wackel-Bögen links/rechts eines Objekts (`x`, `y`, `w`, `h`, `at`, `exitFrom`, `wEnd` = Halbbreite bei `exitFrom` für Perspektive; mit `track` auf dem Objekt halten)
  - `hearts` — sanft aufsteigende Herzen mit leichtem Schaukeln (`items [[x,y,frame,size]]`, `exitFrom`, `rise`, `sway`, `accent` = Index des orangen Herzens), für „genießt es“-Momente
  - *seit 2026-12-04 (Runde 4 „lustiger“, Entwurf, noch nicht freigegeben):*
  - `face` — Reaktionsgesicht (`x`, `y`, `size`, `at`, `exitFrom`, `mood: sad|thirsty|bliss|disgust|puzzled`, optional `moodTo` + `switchAt` = Stimmungswechsel mit kurzem Stauchen, `shake [from,to,amp]` = Schütteln, `bob`, `tilt`)
  - `bubbles` — aufsteigende Luftblasen, die platzen (`items [[x,y,frame,size,rise,life]]`, `sway`); Platz-Frame = `frame + life` → dort den „Blubb“-Ton setzen
  - `icons` — Fragezeichen/Ausrufezeichen/Eier, die aufploppen und wackeln (`items [[glyph,x,y,frame,size,vanish?]]`, `glyph: question|exclaim|egg|eggGhost`, `vanish` = Frame, an dem es „puff“ macht, `exitFrom`, `wiggle`)
  - `burst` — drei kurze Aufprall-/Kau-Striche aus einem Punkt (`items [[x,y,frame,size,angle?]]`, `color: ivory|orange`); im Takt wiederholt = Kauen, Klatschen, Aufprall
  - `clap` — zwei klatschende Hände, die sich auf jedem Beat treffen (`x`, `y`, `size`, `at`, `exitFrom`, `beats [frames]`)
  - `spin` — Comic-Drehpfeile auf einer Perspektiv-Ellipse um ein drehendes Motiv (`x`, `y`, `rx`, `ry`, `at`, `exitFrom`, `speed` °/Frame, `arcs`)
- **Motive** (`shapes.tsx`, nur Token-Farben): `MusicNote`, `WaterDrop`, `Sparkle`, `BareFootPrint` (`tone`), `FlyingStork` (`flap` −1…1), `Heart` (seit Runde 2), seit 2026-12-04 `Face` (`mood`), `Bubble`, `Egg` (`ghost`), `Hand`. `PlayfulPhrase` hat seit 2026-12-03 optional `tone: 'deep'` (Deep-Forest-Text mit Ivory-Halo `haloShadow()` für weiße Tafeln, §12.1-Ausnahme); Standard unverändert (Overlay 01 bildgleich).
- **Ton:** `effects.json` → `sfx {seed, length, events [[frame, block, [args]]]}`; Blöcke `step`, `air`, `pluck`, `drip`, `bubble`, `sniff`, `flap`, `creak`, `croak`, `grunt`, `splash`, `chime` (`sfx_blocks.py`, −14 dBFS Spitze; `croak`/`grunt`/`chime` vom Nutzer als nicht natürlich abgelehnt) und **`sample`** = Ausschnitt einer echten Aufnahme (`sfx_samples.py`: `["<library id>", start, dauer, gain, halbtöne, fade_in, fade_out, hochpass]`; Quellen/Lizenzen `scripts/playful/sfx_library.json`, Download `python3 scripts/playful/sfx_fetch.py` → `sfx-library/`, nicht versioniert). Klangvarianten für dieselbe Szene: `sfxVariants [{key, label, note, sfx}]` → ein Reel-Block je Variante (07A/07B/…), nach der Wahl nach `sfx` übernehmen. Schnittpunkte für `sample` finden: `python3 scripts/playful/sfx_samples.py <id> [-24]` → Dauer + Pegel-Ereignisse (Start, Länge, Spitze; nur Pegel, kein Klangurteil).
- **Beispiel:** `{ "type": "phrase", "words": [["Frisur", 14], ["sitzt.", 18]], "exitFrom": 50, "x": 230, "y": 860, "size": 120 }`.
- **Befehle:** `python3 scripts/playful/fx_batch.py <slug> all` (SFX, Tabelle, Proxies, Reel, Einzelvorschauen) · Änderungsrunde nach dem Review: `… sfx|reel|render <ids>` → nur diese Effekte, Prüfvideo `<slug>-effects-review-changes_720p.mp4` (Freigegebenes wird nicht neu gerendert; je Effekt optional `review {clipVolume, pre, post}`) · `… insert` (CapCut-Einfügetabelle der freigegebenen Effekte mit finalen Dateinamen, Hinweis je Effekt aus `insertNote` → `EFFECTS.md` + `out/<slug>/overlays/final/EINFUEGEN.md`) · `… export <ids>` (ProRes 4444 Alpha 3840×2160 nach Freigabe) · `python3 scripts/playful/fx_config.py <slug> <id> <element> key=value`.
- **Einschränkungen:** Tracking ist von Hand (Keyframes aus Einzelbildern), keine automatische Bewegungsverfolgung; dünne/grüne Elemente auf dunklem, unruhigem Grund verschwinden (Ivory + Deep-Schatten wählen); `FlyingStork` ist bei > 250 px noch nicht detailgeprüft. Freigegeben in NaturOparC (2026-12-04) im Einsatz: `phrase` (auch `tone: deep`, `wobble`), `dots`, `notes` (mit Reiseweg + `ping`), `drop`, `scent`, `speed`, `sparkles`, `bareprints`, `wobble` (mit Tracking + `wEnd`), `hearts`; Entwurf seit 2026-12-04: `face`, `bubbles`, `icons`, `burst`, `clap`, `spin`; **nicht freigegeben/gestrichen:** `pin` + Deep-Satz (Effekt 05) und `bird`/`FlyingStork` (Effekt 08, nie beurteilt) — vor erneutem Einsatz Design prüfen. Synthetische Tierlaute (`croak`, `grunt`) und `chime` abgelehnt → echte Aufnahmen (`sample`).
