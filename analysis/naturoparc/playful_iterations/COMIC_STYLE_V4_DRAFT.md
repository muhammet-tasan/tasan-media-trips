# TASAN «Editorial Playful» — vorläufige Designsprache V4 (NICHT freigegeben)

> Historie, überholt durch V6. Verbindlicher Standard: `docs/PRODUCTION_STANDARDS.md` §12.

Pilot: erste Markierung (00:00:35:11): Wir sind angekommen, das Auto ist geparkt, der Rundgang beginnt zu Fuß. Das Auto ist vollständig entfernt. V1–V3 bleiben als Vergleich. Code: `src/naturoparc/overlays/v4/` (`tokens.ts`, `parts.tsx`), `ParkingStartV4.tsx`; Sound: `scripts/naturoparc/make-parking-sfx-v4.py`.

## Idee der ersten Szene
Drei Schuhabdrücke treten schräg in die Szene hinein (links, rechts, links), ein einziger orangefarbener Pinselstrich schwingt hinterher, «Los geht's!» steigt in zwei Schlägen ein. Aussage: angekommen, jetzt gehen wir los. Keine Gesichter, keine Fahrzeuge, nur drei Gestaltungselemente.

## Designsprache (Entwurf)
- **Farben:** Waldgrün `#1F4B3F` (Hauptform), Creme `#FFF8EA` (Schrift, Konturen), Mandarine `#FF7A45` (genau ein Akzent pro Animation: Pinselstrich und Ausrufezeichen), Tinte `#1B2A28` nur für Schatten. Weitere Akzente für spätere Szenen: Himmelblau `#69B7D6` und Senf `#E8B94E`, je nur einer pro Animation; kein Regenbogen.
- **Typografie:** Fraunces Italic 600 (weiche Editorial-Serife) für den Schlüsselsatz, 138 px bei 1080p, Satzschreibweise, Creme mit weichem Schatten; Plus Jakarta Sans für spätere kleine Beschriftungen (40 px). Nie mehrfarbig; Akzentfarbe nur auf einem Zeichen oder einer Linie.
- **Illustration:** flache, stilisierte Silhouetten (Piktogramm mit Charakter, z. B. Schuhprint aus Ballen und Ferse mit Profilrillen), 3,5 px Cremekontur, weicher Schatten (0 3 px 3 px, 35 %), keine Gesichter, keine Cartoon-Figuren. Handgemachtes Gefühl über den **Pinselstrich** (zuläuft an beiden Enden, 20 px Maximalbreite, Schatten) statt Linienornamente.
- **Strichstärken:** Kontur 3,5 px, Rillen 3 px, Pinselstrich max. 20 px.
- **Bewegung:** kurz, organisch, ohne Überschwinger über 10 %: Auftreten mit weichem «Aufdrücken» (70 → 100 % + kleiner Nachfedern), Schrittrhythmus 6 Bilder (0,2 s), Pinselstrich mit `easeOutExpo` (schwungvoll, bremst am Ende), Text steigt 34 px mit leichter Drehung (−3°) ein, zwei Schläge im Abstand von 5 Bildern; Abgang als gestaffeltes Ausblenden (älteste Elemente zuerst).
- **Größe und Platzierung:** Elemente im Bodenbereich unten links bis Mitte, Schrifthöhe ca. 13 % der Bildhöhe, Hauptmotiv bleibt frei, Text unterhalb der Bildmitte, ca. 8 % vom linken Rand beginnend bei Figuren.
- **Dauer:** 1,5–2,0 s (hier 1,8 s = 54 Bilder: Auftritt 0,5 s, Text 0,5 s, Halten 0,3 s, Abgang 0,4 s).
- **Sound:** leise, natürlich, kurz (1,9 s), Spitze −14 dBFS (RMS −34 dBFS), drei Ereignistypen: weiche Kies-Schritte (runder Tieftöner plus kurzes gefiltertes Knirschen), sehr leises Luft-Rauschen für den Pinselstrich, zwei sanfte Kalimba-/Marimba-Töne (E5, H5) für die Zeile. Keine Pfeif-, Hupen-, Knall- oder Cartoongeräusche.
- **Wiederverwendbare Bausteine:** `ShoePrint` (Piktogramm mit Rillen), `BrushStroke` (Bézier, anlaufender Pinsel), Zeitfunktionen (`prog`, `easeOutCubic`, `easeOutExpo`, `bell`), Schlüsselsatz-Typografie, Sound-Bausteine (`step`, `air`, `pluck`).

## Übertragbarkeit auf weitere Szenen (Ideen, noch nicht gebaut)
Dieselbe Sprache ohne Gesichter: Frösche auf dem Seerosenblatt = Musiknoten-Piktogramme, die nacheinander aufsteigen plus ein Pinselstrich-Takt und Kalimba-Töne; Schildkröten = Wellenringe um den Nachzügler und ein Pinselpfeil zur Pyramide; Otter = Blasenreihe als Linie; Schwein = Erdspuren-Striche; Ziege = kleine Herz-Piktogramme. Immer: ein Schlüsselsatz in Fraunces oder kein Text, ein Akzent, 1,5–2 s, Schritt-/Tupf-/Wasser-Foley im gleichen weichen Klangbild.

## Kritische Selbstprüfung
- Die Szene wirkt ruhig und hochwertig, ist aber bewusst weniger «animiert» als V3; ob dir das schon zu zurückhaltend ist, ist die zentrale Stilfrage. Mögliche Zusätze ohne Verspieltheit zu verlieren: Fußabdrücke hinterlassen einen leichten Staubpuff in Kiesfarbe, der Pinselstrich zieht in einer Schlinge durch.
- Lesbarkeit: Cremeschrift mit Schatten ist auf hellem Kies okay, aber nicht an jeder Stelle des Schwenks gleich stark. Bei Bedarf Textfarbe Waldgrün mit Cremeschein.
- Der Text liegt im Preview in der ersten Sekunde knapp unter dem weißen SUV des Schwenks; die Position hängt von der Kamerabewegung ab und ist an den Schnittstand 1124 gebunden.
- Ton nicht gehört, nur Pegel und Bauweise geprüft.
