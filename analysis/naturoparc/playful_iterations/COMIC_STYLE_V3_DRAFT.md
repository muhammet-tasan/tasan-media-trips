# TASAN Comic V3 — Designsprache (vorläufig, NICHT freigegeben)

> Historie, überholt durch V6. Verbindlicher Standard: `docs/PRODUCTION_STANDARDS.md` §12.

Pilot: Parkplatz-Szene (Marker 27, 00:00:35:11). V1 (laut) und V2 (UI-Icon-haft) bleiben als Vergleich. Code: `src/naturoparc/overlays/v3/` (`tokens.ts`, `parts.tsx`), Animationen `ParkingStartV3A.tsx` / `ParkingStartV3B.tsx`, Sound `scripts/naturoparc/make-parking-sfx-v3.py`.

## Warum V1/V2 nicht trugen
V1: zu viele laute Elemente. V2: nur Konturform plus Fläche, ein UI-Piktogramm mit Fade, keine Figur, keine Schwere, keine Reaktion aufs Video. Der Unterschied zu Doodle/Duolingo liegt nicht in der Farbmenge, sondern in Figur (Augen, Haltung), Schichtung (Licht/Schatten) und Bewegung mit Gewicht.

## Recherche (Technik)
- **Lottie / Rive in Remotion:** `@remotion/lottie` spielt vorhandene Lottie-Dateien (lottie-web), `@remotion/rive` Rive-Dateien. Beides setzt fertige Assets oder einen externen Editor (After Effects / Rive) voraus; bei Lottie können Expressions flackern ([Remotion Lottie](https://www.remotion.dev/docs/lottie), [Rive vs Lottie](https://lottiefiles.com/blog/lottie-animations/lottiefiles-or-rive.md)). Transparenz läuft in Remotion über PNG-Bilder plus Alpha-Codec ([Transparent videos](https://www.remotion.dev/docs/transparent-videos)), wie bei unserem ProRes-4444-Export. **Fazit:** keine fertigen Fremd-Charaktere (Stil, Lizenz, keine Konsistenz), kein Zusatzeditor.
- **Handgebaute, geschichtete SVG-Figuren in React:** volle Kontrolle über jeden Körperteil (Rig), deterministisch pro Bild, Alpha inklusive, Frames sind beliebig wiederverwendbar. **Gewählt.**
- **Animationsprinzipien** (Anticipation, Squash & Stretch mit Volumenerhalt, Follow-through, Overlapping Action; [Adobe](https://www.adobe.com/creativecloud/animation/discover/principles-of-animation.html), [Squash/Stretch-Überblick](https://www.studiobinder.com/blog/what-are-the-12-principles-of-animation/)) setze ich über gedämpfte Schwingungen (`osc`) und Überschwinger (`popBack`) um; weiche Federn nach Stiffness/Damping/Mass ([Spring-Physik](https://joshwcomeau.com/animation/a-friendly-introduction-to-spring-physics/)).
- **Handgezeichnetes Leben:** „Line Boil“ per `feTurbulence` + `feDisplacementMap`, alle 3 Bilder neuer Seed, Stärke unter 8 ([SVG-Displacement](https://www.smashingmagazine.com/2021/09/deep-dive-wonderful-world-svg-displacement-filtering/)). Eingebaut als `BoilDefs` (2,2).
- **Nicht eingesetzt / offen:** Bewegungsunschärfe (`@remotion/motion-blur` nicht installiert; ersetzt durch Dehnung und Speedlines), echte Papier-/Kreidetextur, Rive für interaktive Figuren.

## Designsprache (Entwurf)
**Palette (eigen, lebendig):** Pflaume `#35264F` (alle Konturen, nie Schwarz) · Koralle `#FF6A55` / dunkel `#E24D45` · Sonnengelb `#FFC93C` / dunkel `#F2A81D` · Türkis `#16B3A3` / dunkel `#0E8F86` · Himmel `#69CCF6` · Rosa `#FF8FAE` · Creme `#FFF3D6` · Holz `#C98B54` / dunkel `#A56D3E` · Staub `#E6D6B8`. Pro Animation 3–4 Flächenfarben plus Pflaume und Creme.
**Illustration:** abgerundete, leicht übertriebene Formen mit Figur (Augen, Blick, Mimik), Cel-Shading in drei Schichten (Grundfarbe, dunkle Unterseite, weißer Glanzstreifen), Pflaumenkontur 5 Einheiten im 380er-Viewbox (ca. 4 px bei 330 px Breite), runde Enden, Bodenschatten (Sonne von links: Schatten nach rechts), leichter Line Boil. Wolken als gezeichnete Kreis-Vereinigung mit Außenkontur.
**Typografie:** Baloo 2 ExtraBold, Buchstaben einzeln, wechselnde Farben, Pflaumenkontur 11 % der Schrifthöhe plus versetzter harter Schatten, gerundet, 120–125 px bei 1080p für Hauptzeile.
**Bewegung:** Anticipation vor jeder Hauptaktion, Dehnung in Fahrtrichtung, Stauchung beim Aufprall (Volumen erhalten), Überschwinger, Follow-through an losen Teilen (Wimpel, Federn, Brett, Schwanz) mit 3 Bildern Verzögerung, `easeOutExpo`/`easeOutCubic` zum Ankommen, Pop mit Überschwinger für Text, Atmen und Blinzeln im Stand, Abgang mit Gegenbewegung.
**Größe/Platzierung:** Figuren 250–400 px Breite (ca. 13–21 %), unten links im Bodenbereich, bodengebunden mit Schatten; Text über der Figur; nie über den Hauptdarstellern der Szene.
**Dauer:** 2,2–2,4 s, davon Ankunft 0,6 s, Pointe/Text 0,8 s, Abgang 0,4 s.
**Interaktion mit dem Video:** gleicher Boden (Kiesplatz) und Schatten, die Figur schaut zum echten weißen Auto im Bild und dann in die Kamera; Staub in Kiesfarbe; Schatten-Richtung wie im Video.
**Sound:** gleiche Bausteine (Glide-„Bwoop“, Boing, runde Klopftöne, Holzblock, Marimba-Töne, Whoosh, Piepser) aus Sinus/Rauschen, kein Rechteck/Säge, Spitze −12 dBFS (RMS ca. −27 dBFS), 2,3–2,5 s, jeder Ton auf einem Bild verankert. Keine Hupen, keine Knalle.

## Die zwei Varianten
**A «Auto mit Charakter» (2,2 s, 66 Bilder):** ein pummeliges Comic-Auto mit Augen in der Windschutzscheibe und Reisekoffer auf dem Dach saust von links herein (Dehnung, Nase hoch, Speedlines), bremst mit gezeichneten Staubwolken und Bremsspuren, taucht mit der Nase nach vorn, federt zurück; der Wimpel schlenkert hinterher. Es blickt zum echten weißen Auto im Bild, dann in die Kamera und blinzelt. «Los geht's!» poppt Buchstabe für Buchstabe in Bunt auf, wellt kurz mit, dann sausen Buchstaben raus, das Auto holt aus (rollt zurück) und fährt nach rechts weg. Sound: Zoom-«Bwoop», Staub-Pffs, Halt-Klopfton mit Boing, Marimba-Tonleiter zu den Buchstaben, Zip beim Abfahren.
**B «Wegweiser mit Vogel» (2,4 s, 72 Bilder):** ein Holz-Wegweiser fällt (gedehnt) in den echten Kies, staucht beim Aufprall, Staubwolken, der Pfosten wackelt und das Pfeilbrett schwingt verzögert nach («Los geht's!» aufgemalt). Ein rundes Vögelchen flattert ein, landet auf der Pfostenspitze (Ruck geht durchs Schild), zwittschert zweimal, blinzelt, ducken sich, fliegt davon; der Wegweiser versinkt mit einem Pfff. Sound: fallendes Pfeifen, Holz-Klopfen, Flügelschläge, Zwitschern, Pfff.

## Kritische Selbstprüfung
- Beide sind klar charaktervoller als V2 und wirken nicht mehr wie UI-Icons. A hat mehr Persönlichkeit (Augen, Blicke), B mehr Welt und Humor aus der Situation, ist aber mit Pfosten und Brett wieder näher an einem Gegenstand.
- Die Preview ist ein 2,2/2,4-Sekunden-Overlay über Segment 9 (2,03 s) und 10: der Schnitt bei 00:00:37:12 liegt mitten im Abgang. Falls das stört, den Abgang früher starten oder die Animation beim Schnitt enden lassen.
- Ich höre den Ton nicht; Pegel, Dauer, Bildverankerung und fehlende scharfe Quellen sind geprüft, der Klang nicht.
- Das Mini-Detail (Koffer, Wimpel, Vogelflügel) liest sich im Preview-Vollbild gut, bei kleiner Ansicht (Handy) nur teilweise; Augen und Silhouette tragen die Figur.
- Noch nicht gelöst: echte Bewegungsunschärfe, Tiere mit mehr Gliedmaßen (Frosch, Otter, Schildkröte, Ente) brauchen ein umfangreicheres Rig; Bausteine (`CharCar`, `Bird`, `Signpost`, `Cloud`, `PopLetters`) sind pilotspezifisch und müssten für die Bibliothek parametrisiert werden.
