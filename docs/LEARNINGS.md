# TASAN MEDIA Trips — Learnings (alle Videos)

Sammlung von Erkenntnissen, Tipps und Tricks, die in jedem Video dazukommen. Wird am Ende jeder Session (Closeout) und im Rückblick (Prozessstufe S12) ergänzt und vor jeder Prozessstufe gelesen (`/my-next-task`, `/my-review-roughcut`). Kurz halten: ein Eintrag = eine Erkenntnis, mit Quelle und der Stufe, auf die sie wirkt.

Format: `- **Learning** — Warum/Wie. *(Quelle, Datum · Stufe)*`

## Schnitt & Dramaturgie (S2/S3)
- **Starke, schnelle Tiermomente als Hook, nicht der lange Aufstieg** — der stärkste Bewegungsmoment soll nicht vor der Geschichte „verbraucht“ werden. *(NaturOparC, 2026-11-23 · S3)*
- **Keine starren Sekundenregeln pro Einstellung** — Länge nach Inhalt/Handlung; ruhige Aufnahmen nur so lange, wie sie interessant bleiben. *(PRODUCTION_STANDARDS §5 · S3)*
- **Rohschnitt kommt vom Nutzer, Review von Claude** — kreative Auswahl bleibt beim Nutzer; Claude findet übersehene Szenen und zeitbasierte Schwächen. *(2026-11-24 · S2/S3)*
- **Schätzungen aus 2-s-Standbildern sind nicht bildgenau** — Zeitangaben als ±1–2 s behandeln; für schnelle Momente dichtere Frames (0,5 s) ziehen (so wurde ein Otter gefunden, der in 2-s-Bildern unsichtbar war). *(NaturOparC · S1/S3)*

## Erzählung & Voice-over (S4/S5)
- **Voice-over beschreibt nicht, was man sieht** — „hier sehen wir ein altes Auto“ ist schlecht; besser: warum es wichtig ist + praktische Besucher-Info. *(Mulhouse · S4)*
- **Erst Schnitt, dann Erzählung, dann Grafiken** — Grafikdauer folgt dem Sprechtext, nicht umgekehrt. *(Mulhouse RouteCheck: von 8 s auf 16 s gewachsen, weil 8 s die Inhalte nicht trugen · S6)*

## Grafiken & Remotion (S6/S7)
- **Branding-Overlay: Alpha-Glas ≠ echtes Glas** — ein transparenter Export kann das Footage darunter nicht brechen; Körperverlauf + Kantenlicht + Schatten wirken auf hell und dunkel. Echte Brechung/Vergrößerung geht nur mit dem Footage in der Komposition (`<foreignObject>` mit Gegentransformation, Maske aus den Buchstaben). *(TasanLogo · S7)*
- **Alpha-Glas mit Tiefe = Maskenebenen, keine Filter** — „Sichel“ = Strichform minus um den Lichtvektor verschobene Kopie (SVG-Maske weiß/schwarz): Glanz auf der Lichtseite, Schatten auf der Gegenseite, Caustic unten; Lichtwinkel langsam drehen → Reflexe gleiten, am Ende fixieren (letzter Frame = Wasserzeichen). *(TasanLogoFrostV2 · S7)*
- **Wasserzeichen braucht Optical Sizing** — beim Verkleinern Strichstärke und Laufweite erhöhen, Kantenbreite/Schattenhaar in Bildschirm-Pixeln statt Einheiten rechnen; sonst bleibt nur ein dünner Umriss. *(TasanLogoFrostV2 · S7)*
- **SVG-viewBox nicht um das Padding verschieben** — V1 setzte den Ursprung auf −PAD und die Buchstaben auf +PAD → Wort sitzt rechts/unten außermittig; V2: viewBox `0 0 W H`, Inhalt mit Padding zentrieren. *(TasanLogo V1→V2 · S7)*
- **Sonic Logo per Synthese (numpy)** — Glasglocke = inharmonische Teiltöne (1 / 2,76 / 5,4 / 8,9) mit kürzerem Decay oben, Whoosh = Zustandsvariablen-Filter-Rauschen mit gleitender Mittenfrequenz, Hall = FFT-Faltung mit synthetischem Impuls; Ereigniszeiten aus den Animations-Frames ableiten (`make-sonic-logo.py`). Gehört numerisch geprüft (Pegel, Onsets, Spektrogramm) **und** vom Menschen abgehört. *(2026-11-28 · S7)*
- **Glas nie als Kontur, sondern als Körper** — rundum laufende Rim-Linien lesen sich als Neonröhre; hochwertig wirkt: geschlossener Buchstabenkörper mit Milchglas-Blur des Footages, Tönung, Licht nur an den oberen Kanten und weichem Schatten. Erst Flachversion entwerfen (Lesbarkeit ohne Effekt), dann Material. *(Wortmarken-Studie · S7)*
- **„Kompakt“ heißt bei Logos nicht automatisch schmal** — Nutzerwunsch war niedrigere, horizontal ausgerichtete Buchstaben (Wort : Versalhöhe ≈ 5–7 : 1); vor dem Bauen die Proportion in Zahlen rückfragen/festhalten. *(Wortmarken-Studie · S7)*
- **Behance/Vimeo-Referenzen sind für Claude nicht lesbar** (HTTP 403 / Bot-Verifikation, Videos ohnehin nicht sichtbar) — Referenzen als Standbilder oder Beschreibung anliefern. *(2026-11-29 · S7)*
- **Three.js/R3F für transparente Overlay-Logos: getestet, verworfen** — Extrusion + Fase + `MeshPhysicalMaterial` + prozedurale RoomEnvironment (ohne Downloads) liefert im Alpha-Export milchiges Plastik; der Hauptvorteil (Brechung des Footages per `transmission`) existiert nur, wenn das Footage in der Szene liegt, also nicht im CapCut-Overlay. Breite Fase (> ~1/3 Strichstärke) erzeugt Artefakte an dünnen Polygonen. Lohnt erst für ein eingebranntes Logo (Footage in der Komposition) oder Blender-Rendering. *(Signatur-Logo · 2026-11-29 · S7)*
- **Sound-Branding braucht eine Dynamikkontur** — ein durchgehender Klangteppich (RMS flach) lässt Akzent und Whoosh untergehen; tragende Schichten (Drone/Pad) mit Kontur formen (leise → Gipfel am Akzent +6 dB → Abfall für den Flug → kleiner Höhepunkt beim Landen), Transienten (Boom, Whoosh, Thump) getrennt behandeln. Numerisch prüfen (RMS/100 ms) und abhören. *(Sonic Logo v3 · S7)*
- **`remotion still` mit relativem Ausgabepfad aus Python-`subprocess(cwd=Projekt)` schreibt ins Projekt** — absolute Pfade verwenden. *(2026-11-29 · S7)*
- **ProRes-Alpha braucht eigene Config** — die globale `remotion.config.ts` (CRF/yuv420p) lässt `--codec=prores` scheitern; `--config=remotion.alpha.config.ts` benutzen. Letzter Animations-Frame vs. Wasserzeichen-PNG: max. Differenz 2/255 (10-Bit-Quantisierung). *(TasanLogo · S7)*
- **`<Freeze>` in 1-Frame-Komposition zeigt Frame 0** — für Standbilder eines späten Animationsframes einen `frameOverride`-Prop verwenden. *(TasanLogo · S7)*
- **`remotion ffmpeg` unter Git-Bash:** Filter wie `scale=1920:-2,fps=30` werden verstümmelt → `-s 1920x1080 -r 30` nutzen; Ausgabepfade absolut angeben. *(TasanLogo · S7)*
- **Route Check: echte Karte, echte Routen** — MapLibre + OpenFreeMap, OSRM-Routen lokal gecacht, Ländergrenzen als eigene Ebene; keine gezeichneten Phantasie-Karten. *(Mulhouse · S7)*
- **Route Check «Editorial Travel Map» ist der Standard** — eine Schriftfamilie (Inter), Grün trägt Inhalt/Icons, Terrakotta nur die Routen-Geschichte, Länderkürzel winzig (13 px); lieber Karten-Labels ausblenden und helle Textkontur nutzen als eine Tafel dahinterlegen. *(NaturOparC · S7)*
- **Route Check: Orte brauchen ~1,4 s Abstand** — 2,1 s wirkt zäh, 0,7 s zu hektisch; Intro-Text-Timing nie anfassen, wenn nur die Orte-Phase gekürzt werden soll. *(NaturOparC · S7)*
- **Karten-Hierarchie statt «alles betonen»** — Grenzen (dunkel, gestrichelt) > Hauptfluss (nur der Rhein per Name hervorheben) > Autobahnen (warmes Beige) > Nebenflüsse (dünn, blass); nur die Routen bleiben Terrakotta. Alle Flüsse gleich stark zu zeichnen verdrängt die Routen. *(NaturOparC · S7)*
- **Pfeil Titel → Zielpunkt** macht sofort klar, wo das Ziel liegt: dünn, leicht geschwungen, in Akzentfarbe, zeichnet sich parallel zum Titel/Zielkreis. Textblock dafür näher an den Zielpunkt rücken (`infoLeft`), solange nichts mit Orts-Labels kollidiert. *(NaturOparC · S7)*
- **Nach stärkeren Karten-Linien Label-Kollisionen neu prüfen** — Endbild ansehen, Labels per `labelOffset` von Grenzen/Flüssen wegschieben. *(NaturOparC · S7)*
- **Keine farbigen Emojis im Layout** — SVG-Linien-Icons (`src/components/Icons.tsx`) wirken ruhiger und lassen sich in Markenfarbe färben; der Standort-Pin als Emoji (rosa) brach die Palette. *(NaturOparC · S7)*
- **Container-freier Text braucht Entrümpelung der Karte** — Kontrast der Karte leicht senken (`contrast(0.9) saturate(0.85)`), Orts-/Städte-Labels der Basemap ausblenden (eigene Herkunftslabels sagen das Nötige), sonst kollidieren Kartenbeschriftung und Text. *(NaturOparC · S7)*
- **Variante per Config statt Fork** — `plate.enabled:false` bzw. Theme-Wechsel liefert Alternativ-Renders aus derselben Komponente; Timing/Animationen bleiben identisch, daher ohne Neuabnahme vergleichbar. *(NaturOparC · S7)*
- **Remotion/MapLibre: deterministisch rendern** — Kamera nur mit `jumpTo()` (nie `flyTo`/`easeTo`), jede Kameraänderung hinter `delayRender()`/`continueRender()` auf das `idle`-Ereignis warten lassen; Worker-Dateien nach `public/maplibre/` vendoren, sonst laden Tiles still nicht. *(Mulhouse · S7)*
- **Phasen statt Gesamtdauer** — jede Einblendung als `{enter, hold, exit}`, Länge = Summe der Phasen, Exit überlappt das nächste Enter (Crossfade). *(MulhouseTripScore · S7)*
- **Final-Frame-first** — erst das Endbild entwerfen, dann die Animation dahin; handytauglich lesbar (große Schrift auf Platten). *(BROLL_GUIDELINES §6, §9 · S6)*
- **Score wird berechnet, nie hartkodiert; Community-Bewertungen nur als Kontext** — verhindert, dass die Endzahl von den Teilnoten abdriftet. *(MulhouseTripScore · S8)*
- **Route Check ist Referenz, kein Baukasten** — `MulhouseRouteCheck.tsx` hat Städte/Herkunftsorte/Texte fest eingebaut, `public/geo/routes.geojson` enthält nur Mulhouse-Routen; für jedes neue Ziel: Pre-Build-Spezifikation (BROLL §12), Routen neu holen, anpassen. Wenn ein zweites Ziel gebaut ist, Gemeinsames in eine parametrisierte Komponente heben. *(2026-11-26 · S6/S7)*

- **Route Check ist jetzt konfigurierbar** — `src/route-check/RouteCheck.tsx` + `route-check.json` + `scripts/new-route-check.py` (Gerüst) / `fetch-routes.py`; neues Ziel = Skript laufen lassen + Label-Kollisionen im Endbild prüfen; Zeiten pro Textblock per `timing` in der Config (Sekunden, an Voice-over anpassbar), Endbild per `endImageAt` + `holdSeconds`. Fakten wie Parkpreis/ÖPNV nur eintragen, wenn verifiziert. *(NaturOparC, 2026-11-27 · S7)*
- **Remotion-Render startet Tabs mitten im Video:** Kamera-Zustand beim Karten-Setup aus dem *aktuellen* Frame berechnen, nicht immer den Start-Frame (sonst ein herausgezoomtes Einzelbild); Stills und MP4-Frame gegeneinander prüfen. Hintergrund pro Video über `theme` (hell/cremig für familiäre Videos). *(NaturOparC, 2026-11-27 · S7)*
- **Overlay-Text flackert ±1 px im Render:** Positionen (`left/top`) auf ganze Pixel runden; Prüfung: Textrahmen über ~300 MP4-Frames messen (PIL) statt nur Standbilder ansehen. Glas-Effekt: `backdrop-filter` funktioniert im Remotion-Render (Test mit/ohne Blur an gerenderten Frames); auf heller Karte ~24 % Cremefüllung + 5 px Blur, eigene Glas-Ebene statt `opacity` auf dem Textcontainer (Text bleibt deckend, Plattengröße von Frame 0 fest). *(NaturOparC, 2026-11-27 · S7)*
- **Remotion-Bibliothek zuerst:** vor jeder neuen Szene `docs/REMOTION_LIBRARY.md` (`/my-remotion-library`) prüfen; neue Bausteine von Anfang an als Komponente + Config bauen — die hartkodierten Mulhouse-Szenen ließen sich für Video 2 nicht wiederverwenden und mussten neu parametrisiert werden; gestalterische Elemente (Text-Reveal, Titel, Panel, Linie, Marker) als einzeln nutzbare Komponenten in `src/components/` halten, nicht in der Szene vergraben. Beim Herauslösen vorher die MP4 sichern und nachher bildgleich vergleichen (MD5/ffmpeg; Dark-Theme separat als Stills) — nur so bleiben freigegebene Videos unverändert. Gestaltungspräferenzen des Nutzers und freigegebene Timing-/Glas-Werte: `BROLL_GUIDELINES` §14. *(2026-11-27 · S6/S7)*
- **Windows:** Skript-Zwischendateien nicht nach `/tmp` schreiben (Python findet es nicht) — Scratchpad bzw. Projektpfad nutzen. *(2026-11-27)*

- **Erstes Review (NaturOparC):** ohne Hook liegen die ersten ~24 s ohne klares Tier; gleichförmiger ~3-s-Rhythmus über 51 Schnitte wirkt monoton; mehrere Schnitte aus demselben Standpunkt wirken wie Wiederholung; Besuchergesichter in Nahaufnahmen früh prüfen (Koi-Szene). *(2026-11-26 · S3)*
- **Schnittanleitung framegenau und in Abarbeitungsreihenfolge:** CapCut-Zeitformat `HH:MM:SS:FF`, Timeline- und Originalclip-Zeiten getrennt, Tabelle vom Ende zum Anfang, Hook zuletzt in Abspielreihenfolge; der Entwurf ändert sich zwischen Export und Anleitung — vor dem Erstellen den aktuellen Stand prüfen (hier: zwei neue Clips am Anfang verschoben alle Zeiten). *(2026-11-27 · S3)*
- **Datenquelle = gespeicherter Entwurf, nicht der Export:** Entwurf neu einlesen, Originalclips ansehen; der Entwurf ändert sich laufend, Exporte veralten sofort. Kombinationsclips sind im Entwurf nicht lesbar (Cache kann schwarz sein) — melden statt raten. *(2026-11-27 · S3)*
- **Handlung statt Komposition bewerten:** Lustiges Tierverhalten (z. B. Schwein kratzt sich) fällt bei 3 Frames pro Schnitt durch; relevante Szenen dicht (0,25–0,5 s) und im ganzen Originalclip sichten, nicht nur im verwendeten Ausschnitt. Fehlen Rohclips im Raw-Ordner (hier 0007, 0046–0050, 0055), das offen sagen und den Nutzer um Clipname/Zeit bitten. *(NaturOparC, 2026-11-27 · S3)*
- **Hook: Inhalt vor Tempo:** 8–10 s, 5–7 Szenen mit variierender Länge (Anfang/Ende 2–2,5 s, Mitte ca. 1,3 s); 5,8 s mit 0,7-s-Clips wirkte zu kurz und hektisch. Stärkstes Bild zuerst, ruhige Pointe zum Markenintro. *(NaturOparC, 2026-11-27 · S3)*
- **Auch ungenutzte Rohclips für den Hook sichten:** die stärksten Bilder (Stör-Nahaufnahme im Aquarium-Tunnel, Barsch, schwarze Schwäne) lagen nicht im Rohschnitt; Infotafeln wie die Hörstation sind kein Highlight. *(NaturOparC, 2026-11-27 · S3)*
- **Clip-Suche per Nummer prüfen:** Dateinamen enthalten Zeitstempel; „0042“ traf `…200423_0002`. Immer den Treffer anschauen. *(2026-11-27)*
- **Hook: höchstens zwei, verschiedene Effektübergänge, Überlappungen einrechnen.** *(NaturOparC, 2026-11-27 · S3)*
- **Hook-Gesamt: siehe oben; Rhythmus statt 4×1,7 s:** *(NaturOparC, 2026-11-27 · S3)*
- **Hook nicht aus dem direkt folgenden Clip nehmen:** sonst wiederholt sich dasselbe Bild nach Sekunden (hier Ziege). *(NaturOparC, 2026-11-27 · S3)*
- **Review-Tiefe offenlegen:** ein 2-s-Raster über den Export ist keine Schnitt-für-Schnitt-Sichtung (kurze Schnitte fallen durchs Raster). Besser: ≥3 Frames pro Schnitt aus der Schnittliste, auf Kontaktbögen. *(2026-11-27 · S3)*
- **Familiäres Ausflugsvideo, kein Tiervideo:** ruhige Umgebungsszenen kürzen statt löschen; ein Hook darf Erlebnis/Aktivität (z. B. Brücken/Trittsteine) neben Tieren zeigen; Hook-Suche über das gesamte Material, nicht nur über Clips, die schon im Schnitt sind. *(2026-11-27 · S3/S6)*
- **CapCut-Kombinationsclips verstecken die Quellclips** — für ein Review besser vorher auflösen. *(2026-11-26 · S2/S3)*

## Playful Animationen (S6/S7)
Stil und Regeln: `docs/PRODUCTION_STANDARDS.md` §12 (aus sechs Iterationen V1–V6 der NaturOparC-Parkplatz-Animation). Damit ein neuer Gag nicht wieder sechs Runden braucht:
- **Zuerst klären, was in der Szene gerade passiert ist** — V3 zeigte eine Autofahrt, dabei waren wir schon angekommen und gingen zu Fuß los (V3→V4). Vor dem Bau eine Frage zur Bedeutung stellen. *(NaturOparC, 2026-11-29)*
- **V1 war zu aufdringlich** — bis zu 6 Elemente, gesättigte Primärfarben, 46 Konfettiteile, Hupe und Knall bei −3 dBFS. «Dezent» heißt nicht weniger kreativ, sondern wenige Elemente, ein Akzent, weicher Ton (−14 dBFS). *(V1→V2)*
- **Reine Icons mit Fade wirken wie UI oder Aufkleber** (V2); eine gepunktete Route mit Abzeichen wirkt wie eine Kartenanimation (Route-Check-Sprache nicht für Humor übernehmen). Was trägt: Figur oder Gegenstand aus der Welt der Szene, Schichtung (Tiefe/Licht), Bewegung mit Grund. *(V2)*
- **Comic-Figuren mit Gesichtern und bunte Buchstaben sind für Familien und Erwachsene zu kindisch** (V3). Humor entsteht über Situation, Timing und kleine Akzente (Staub, Punkte), nicht über Gesichter. *(V3)*
- **Typografie:** kursive Serife wirkte altmodisch, Outfit 700 wirkt modern und freundlich (einstöckiges g). Ivory auf hellem Kies ist zu schwach (geschätzt ca. 2:1): fester Deep-Forest-«Extrude»-Schatten gibt die Kante ohne Box; ein dunkler Lichtfleck wirkt wie ein Schatten im Video; Deep-Forest-Text ist auf Kies am stärksten, aber hart und auf Gras schwächer. *(V4–V6)*
- **Farbe:** wenige Farben (Grün/Ivory/Orange), **ein** Akzent, der sich reimt («!» und Verbindungspunkte); Gold ist auf hellem Kies zu blass und bleibt für Szenen, die es brauchen. *(V6-Tests S1–S8)*
- **Verbindung Bild ↔ Satz:** eine lange Linie oder Unterstreichung wirkt dekorativ und hängt nicht an den Abdrücken; vier kleine Trittstein-Punkte vom letzten Abdruck zum ersten Buchstaben verbinden klar und bleiben leise. *(V5→V6)*
- **Kamerabewegung der Zielszene prüfen** (5 Frames über die Dauer) und einen freien Bereich wählen; die Animation in die Segmentlänge einpassen (2,0 s in 2,03 s), damit der Abgang nicht über den Schnitt läuft. *(V5)*
- **Kleine Tiere/Details brauchen Vollauflösung:** Frösche auf einem Seerosenblatt waren in 1-s-Thumbnails (240 px) unsichtbar und erst im vergrößerten 4K-Ausschnitt klar; Marker-Szenen immer mit mehreren Frames und Ausschnitten prüfen. *(Markeranalyse, 2026-11-28 · S1/S6)*
- **Erst billige statische Tests, dann rendern:** 6–8 Stills (Palette × Textstil × Verbindung) über dem echten Frame, Detailausschnitt plus 640×360-Handytest, kritisch vergleichen; ein Still dauert Sekunden, ein Render mit Ton Minuten. Das hat in V6 Kontrast, Farbanzahl und Verbindung in einer Runde entschieden. *(V6)*
- **Direkt wiederverwenden statt neu iterieren:** Tokens/Palette, Outfit + Extrude, ein Akzent, Staging in eine Richtung, `CURVE`, Staub als Secondary Action, Trittstein-Punkte, Sound-Bausteine, Export-Pipeline. Eine neue Szene braucht nur Motiv, Platzierung im freien Bereich und Beat-Frames.
- **Technik:** eigener Remotion-Einstieg (`src/<slug>/overlays/index.ts`) statt `src/Root.tsx`, solange parallele Sessions dort ändern; Vorschau als Komposition mit Proxy per `--public-dir` (der mitgelieferte FFmpeg hat kein `concat`/`overlay`; Footage bleibt außerhalb des Repos); Alpha = ProRes 4444 mit 1080p-Canvas, danach leere Tonspur entfernen; nach dem Auslagern von Komponenten Stills pixelweise (und WAV bytegleich) vergleichen. Tonbausteine per numpy, Ereignisse auf Animations-Frames; Hören macht der Nutzer. *(2026-11-29)*

## Branding (S6/S7)
- **TasanBrandIntro aus dem Original-Kling-Video komponieren, nicht nachbauen** — konstante Crop/Maske, Hintergrund per Blend-Modus angleichen (Lighten) statt hartem Farbabgleich. *(Mulhouse · S7)*
- **Wasserzeichen-Reveal statt eigener Intro-Block** — Logo erscheint über laufender Aufnahme und wandert in eine Ecke; unterbricht die Geschichte nicht (Standard §3, noch nicht gebaut). *(2026-11-23 · S6)*

## Ton (S9)
- **Ton ist Sache des Nutzers:** Claude analysiert niemals Audio (Pegel, Lautheit, Geräusche, Musik, Sprache) und baut dafür keine Messungen in Skripte oder Reviews ein. *(Nutzerentscheidung, 2026-11-27 · alle Stufen)*
- **Natürliches Umgebungsgeräusch gezielt nutzen**, Musik unter Sprache ducken, Platz für Sprecher lassen. *(Mulhouse · S9)*

## Recherche & Daten (S0/S8)
- **Bewertungen immer mit Quelle und Datum** — Google/Tripadvisor getrennt ausweisen, nie vermischen. *(Mulhouse · S8)*

## Privatsphäre (alle Stufen)
- **Gesichter sind nicht verboten** (fremde wie eigene, besonders von weitem oder kurz). Nur längere Nahaufnahmen der Familie vermeiden; Fokus auf Tätigkeit/Erlebnis. Nie als „nicht erlaubt“ begründen oder Szenen allein deswegen löschen/ersetzen. *(Nutzerklarstellung 2026-11-27 · PRODUCTION_STANDARDS §2 · S3/S11)*

## Footage-Analyse (S1)
- **Technische Flags ≠ Inhalt** — ein „unscharfes“ Unterwasserbild kann inhaltlich eine starke Szene sein; getrennt bewerten. *(NaturOparC · S1)*
- **Kontaktbögen** (ein Bild pro Clip mit allen Zeitstempeln) machen eine Vollsichtung von 671 Thumbnails praktikabel. *(NaturOparC · S1)*
- **Ehrlich „nicht bestätigt“ sagen** (z. B. Tierart bei großer Entfernung) statt raten. *(NaturOparC · S1)*

## Werkzeuge & Prozess
- **Arbeitsstil:** Analyse gründlich, aber intern; im Chat nur die eine Schnittanleitung als Tabelle (Timecode | Szene | Änderung | Dauer | Priorität), ohne Kürzel und Zeilenverweise, mit vollständigem Dateinamen + Start/Ende bei neuem Material. *(2026-11-27)*
- **Projektgedächtnis:** Active-Video-Block + Registry + je Video ein Abschnitt; Skills lesen generisch und prüfen gegen Git; keine Videonamen in Skills/CLAUDE.md. *(2026-11-24)*
- **Git-Historie kann „pausiert“ nicht von „fertig“ unterscheiden** — Status beim Nutzer erfragen. *(2026-11-24)*
- **Benachrichtigungen:** ein globaler Skill `/my-notification once|on|off|status`, pro Session, standardmäßig aus, per Hook erzwungen — nicht über Prompt-Anweisungen. Claude Code kennt für Skill-Argumente nur `argument-hint`, keine echte Autovervollständigung. *(2026-11-28)*
- **CapCut-Entwürfe sind lesbares JSON** (Schnittliste auslesbar, Generieren geparkt, `docs/CAPCUT_DRAFT_RESEARCH.md`); CapCut exportiert standardmäßig nach `%LOCALAPPDATA%\CapCut\Videos\<Entwurfsname>.mp4`. *(2026-11-26 · S2/S3)*
- **Bash-Tool: Heredocs mit Apostrophen/Sonderzeichen schlagen unvorhersehbar fehl** (Skripte und Quelldateien deshalb mit dem Write-Tool anlegen). *(2026-11-29)*
- **Pfade pro Video: Namen im Repo, Pfade pro Rechner lokal** — Tabelle `Video Assets (portable)` + `scripts/video_assets.py`. *(2026-11-24)*
