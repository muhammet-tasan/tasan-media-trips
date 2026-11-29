# TASAN «Playful Documentary» — vorläufige Designsprache V5 (NICHT freigegeben)

> Historie, überholt durch V6. Verbindlicher Standard: `docs/PRODUCTION_STANDARDS.md` §12.

Pilot: erste Markierung (00:00:35:11), Weiterentwicklung von V4. V1–V4 bleiben als Vergleich. Code: `src/naturoparc/overlays/v5/` (`tokens.ts`, `parts.tsx`), `ParkingStartV5.tsx`; Sound: `scripts/naturoparc/make-parking-sfx-v5.py`. Tokens sind der Stand zur Freigabe; erst danach in `docs/PRODUCTION_STANDARDS.md` und `docs/REMOTION_LIBRARY.md` übernehmen.

## Was V5 gegenüber V4 ändert
| Thema | V4 | V5 | Warum |
|---|---|---|---|
| Schuhabdrücke | 170 px, zwei Ovale mit dicker Cremekontur | 40 → 34 px breit (ca. 100 px lang), eine Sohlenform mit Ballen, Ferse, Profilrillen, ohne Kontur, 86 % Höhe (Perspektive), links/rechts mit leichtem Auswärtsdrehen, Staubpuff in Kiesfarbe je Schritt | kleiner, natürlicher, ins Bild eingebettet |
| Schrift | Fraunces Kursiv (wirkte altmodisch) | Outfit 700, 136 px, Laufweite −1,5, Creme mit zweistufigem weichem Schatten und sehr weichem dunklem Lichtfleck dahinter (keine Box) | modern, freundlich, lesbar auf Kies und Gras; Outfit getestet gegen Manrope 800 und Waldgrün: Outfit hat einen freundlicheren Charakter (einstöckiges g), Waldgrün war auf Kies am kontrastreichsten, aber auf Gras schwächer |
| Akzent | breite orange Unterstreichung | nur das «!» in Mandarine; dünne (5,5 px) cremefarbene Linie führt von den Abdrücken unter den Schriftzug und zieht sich danach zurück | dezenter |
| Komposition | Abdrücke und Text getrennt | alles in einer Richtung: Abdrücke rechts oben, Linie, Text; Gruppe sitzt im freien Kiesbereich unten links, außerhalb des SUV (der SUV wandert im Schwenk von x 750–1200 nach rechts) | Bildaufbau (Staging), keine Überschneidung mit wichtigen Objekten |
| Zeitlauf | 54 Bilder, Text erst ab Bild 25 voll | 60 Bilder (2,0 s): Schritte 0/6/12, «Los» 10, «geht's» 14, «!» 19; **Satz voll lesbar Bild ~26–50 (0,8 s)**; Abgang 46–58 gestaffelt; passt in Segment 9 (2,03 s), ohne den Schnitt bei 00:00:37:12 zu überlappen | zügiger Aufbau, längeres Lesen, kein Schnitt mitten im Abgang |
| Sound | 3 Schritte, Luft, zwei Töne | 3 Schritte (variierend), ein leises Luft-Rauschen, ein Akzent (leise Quinte E5/H5, leicht arpeggiert), 1,7 s, −14 dBFS | wenige, hochwertige Elemente |

## Designsprache (Entwurf, gilt für alle späteren Szenen)
- **Farbpalette:** Waldgrün `#1F4B3F` (Illustration), Creme `#FFF8EA` (Text, Linien), Mandarine `#FF7A45` (ein Akzent pro Animation: ein Zeichen oder eine kleine Form), Kies `#D9C9A8` (nur Boden-Interaktion), Tinte `#14201E` (nur Schatten). Weitere Szenenfarben bei Bedarf: Wasserblau `#69B7D6`, Senf `#E8B94E`, je maximal einer pro Animation.
- **Typografie:** Outfit 700 (Schlüsselsatz, 130–140 px bei 1080p, 1–3 Wörter, Laufweite −1,5); kleinere Hinweise Outfit 600 (36–44 px). Ein Akzent pro Zeile, nie mehrfarbig.
- **Illustration:** flache Silhouetten, keine Gesichter, keine Cartoon-Figuren, keine Konturen oder nur 1,5 px bei 35 % Deckkraft (Details über Aussparungen), weicher Schatten `drop-shadow(0 2px 2px 28 %)`; Formen aus der Welt der Szene (Fußabdrücke, später z. B. Noten, Wellenringe, Pfeile, Blasen).
- **Linien:** dünn (5–6 px), zulaufend an beiden Enden, immer Teil der Bewegungsrichtung.
- **Bewegungsstaging:** eine Richtung pro Szene, Elemente in der Reihenfolge Handlung → Spur → Aussage, ein Akzent zuletzt.
- **Kurven («TASAN curves», in `v5/tokens.ts` als `CURVE`):** `enter` cubic-bezier(0.22, 1, 0.36, 1) für alles, was erscheint; `settle` (0.34, 1.25, 0.64, 1), nur für einen Akzent (ca. 3 % Überschwinger); `exit` (0.4, 0, 0.9, 0.6); `sweep` (0.5, 0, 0.1, 1) für Linien. Kein Wackeln, keine Sprünge.
- **Secondary Action und Follow-through:** Staub je Schritt, Linie zieht sich zurück, «!» landet zuletzt mit leichter Drehung; Abgang gestaffelt (älteste Elemente zuerst).
- **Platzierung und Größe:** freie Bildbereiche prüfen (Kamera-Schwenk, Hauptmotive), Schrifthöhe ca. 9 % der Bildhöhe (auf dem Handy ca. 1/10 der Höhe lesbar), Figuren/Symbole 90–250 px.
- **Dauer:** 1,5–2,0 s, Schlüsselsatz mindestens 0,8 s voll lesbar, Abgang ≤ 0,4 s.
- **Sound:** höchstens drei Elementtypen pro Animation (Boden-/Bewegungsgeräusch, eine weiche Luftbewegung, ein kleiner harmonischer Akzent), Spitze −14 dBFS, 1,5–2,0 s, nichts Schrilles, keine Wiederholung identischer Samples. Bausteine: `step`, `air`, `pluck` im Skript.
- **Transparenter Export:** ProRes 4444 mit Alpha, 1920×1080, 30 fps (`remotion.alpha.config.ts`, `PRODUCTION_STANDARDS` §10 für Overlays; das 1080p-Canvas des CapCut-Projekts, keine 4K).

## Kritische Prüfung (Motion-Designer-Blick)
1. **Aussage in kurzer Zeit verständlich?** Ja: Schritte gehen in die Szene, dann «Los geht's!». Kein Auto, keine Fahrt. Verständlich vor Bild 20 (0,7 s).
2. **Unterstützt es das Video?** Es lässt die Szene (Parkplatz, SUV, Schwenk) frei und besetzt nur den Kiesstreifen unten links. Es endet vor dem Schnitt.
3. **Hochwertig für Erwachsene?** Reduzierte Farben, flache Formen, moderne Sans. Die Abdrücke sind weiterhin Piktogramme; ob sie «editorial» genug wirken, hängt vom Gefallen ab.
4. **Smartphone-Lesbarkeit:** im 640×360-Test gut lesbar (Cremeschrift mit Schatten und Lichtfleck). Die dünne Cremelinie unter dem Text ist auf dem Handy kaum sichtbar: gewollt subtil, trägt aber wenig.
5. **Harmonie Farbe/Form/Bewegung/Sound:** Waldgrün/Creme/Mandarine ruhig, Bewegungen alle mit der gleichen Kurve, Sound begleitet die Schritte und den Akzent ohne Eigenleben. Ich höre den Ton nicht; Pegel und Aufbau sind geprüft.
6. **Wiederverwendbar?** Farben, Schrift, Kurven, Sound-Bausteine und die Regeln (eine Richtung, ein Akzent, Staub als Secondary Action) funktionieren auch für Tiere und Hinweise. Neue Bausteine pro Szene: Symbole (Noten, Wellenringe, Pfeile). Die konkreten Teile (`ShoePrintV5`, `MotionLine`, `DustPuff`, `Scrim`) sind noch pilotspezifisch und müssten parametrisiert werden.

## Bekannte Schwächen
- Die Abdrücke sind klein und flächig; bei vielen Videoformaten (YouTube-Komprimierung) lassen sich die Rillen nicht mehr erkennen.
- Die Position ist an den Schnittstand und den Kameraschwenk von Segment 9 gebunden; bei Änderungen am Schnitt neu prüfen.
- Cremeschrift ist auf sehr hellem Kies nicht maximal kontrastreich (Waldgrün wäre stärker, wirkt aber schwerer).
