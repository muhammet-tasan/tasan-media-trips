# TASAN «Playful Documentary» — V6 Farb-Finetuning (**FREIGEGEBEN 2026-11-29**)

> **Verbindlicher Standard:** `docs/PRODUCTION_STANDARDS.md` §12 (einzige Quelle). Diese Datei ist nur noch die Entscheidungshistorie (Testtabelle, Begründung der Palette). Iterationen V2–V5: gleicher Ordner.

Pilot: erste Markierung (00:00:35:11). V6 = V5 mit Farb-, Abdruck- und Verbindungs-Finetuning; Timing, Typografie (Outfit 700, 136 px) und Komposition (freier Kiesstreifen unten links, Segment-9-Länge 2,0 s) unverändert. V1–V5 bleiben als Vergleich. Code: `src/naturoparc/overlays/ParkingStartV6.tsx` + `src/components/playful/`; Sound: `scripts/naturoparc/make-parking-sfx-v6.py` + `scripts/playful/sfx_blocks.py`. Freigegeben; Werte jetzt in `src/components/playful/tokens.ts` und §12 (die früheren V6-Testvarianten sind archiviert, die Test-Stills liegen in `out/naturoparc/overlays/v6-color-tests-*.jpg`).

## Statische Tests (Bild 34, über dem echten Frame; `out/naturoparc/overlays/v6-color-tests-1..3.jpg`)
| Test | Palette | Text | Verbindung | Urteil |
|---|---|---|---|---|
| S1 | deine Palette | Ivory, weicher Schatten + Lichtfleck | grüne Linie unter dem Satz | lesbar, aber flach; Linie dominiert und hängt nicht an den Abdrücken |
| S2 | deine Palette | Ivory + fester Deep-Forest-«Extrude»-Schatten | grüne Linie | Kontrast sehr gut, Linie weiter zu dekorativ |
| S3 | deine Palette | Deep Forest mit Ivory-Halo | goldene Punkte | höchster Kontrast auf Kies, wirkt aber hart und schwer, auf Gras schwächer |
| S4 | getunt | Ivory + Extrude | goldene Punkte | Kontrast gut, Punkte klar verbunden; Gold auf hellem Kies zu blass |
| S5 | getunt | Ivory + starker dunkler Lichtfleck | goldene Punkte | verworfen: dunkler Fleck wirkt wie ein Schatten im Video, unnatürlich |
| S6 | getunt | Ivory weich | keine | lesbar, aber leblos; Abdrücke und Satz bleiben getrennt |
| S7 | getunt | Ivory + Extrude | **orange Punkte, ohne Glanzdetail** | **gewählt**: beste Lesbarkeit, Punkte laufen vom letzten Abdruck zum «L» und reimen sich mit dem orangen «!», nur 3 Farben im Bild |
| S8 | getunt | Ivory + Extrude | goldene Punkte + Glanz auf dem Zeh | etwas bunter, Gold fällt auf Kies zurück |

## Finale Wahl V6 (Tokens in `v6/tokens.ts`, `PALETTES.tuned`)
- **Ivory** `#FFF4DE` (Satz), **Adventure Green** `#3D8C62` mit Lichtkante `#55A877` (Abdrücke), **Warm Orange** `#F4893A` (einziger Akzent: «!» und Punkte), **Deep Forest** `#1E4136` (fester Textschatten, Abdruck-Tiefe), Kies `#D9C9A8` (nur Staub). **Golden Yellow** `#F2C94C` bleibt in der Palette für spätere Szenen (z. B. Sonne, Funkeln, Tier-Akzente), kommt hier nicht vor, weil es auf hellem Kies zu wenig Kontrast hat.
- **Anpassungen an deinem Vorschlag:** Grün und Ivory minimal wärmer/gelber, Orange etwas satter, Deep Forest dunkler (geschätzter Text-Kontrast ca. 5:1 gegen den Kies statt ca. 3:1, nicht gemessen). Ivory allein ist auf dem hellen Kies zu schwach (geschätzt ca. 2:1); der feste Deep-Forest-Schatten gibt der Schrift die nötige Kante, ohne Box.
- **Schuhabdrücke:** echtes Links/Rechts (gespiegelte, leicht asymmetrische Form), zweifarbig gedrückt (Deep-Forest-Tiefe, grüner Körper mit hellerer Oberkante), Zickzack-Profil in Ivory, 44 → 38 px breit, perspektivisch verkürzt, Staubpuff je Schritt.
- **Verbindung:** vier orange «Trittstein»-Punkte (10 → 6,4 px) erscheinen nacheinander mit leichtem Nachschwingen vom letzten Abdruck zum «L»; der Satz steigt 2° an (Laufrichtung). Die lange Unterstreichung entfällt.
- **Farbregel für später:** pro Animation Grün als Hauptfarbe, Ivory/Deep Forest als Neutrale, **eine** Akzentfarbe (Orange, in Ausnahmen Golden Yellow); alle weiteren Palettenfarben nur, wenn die Szene sie braucht (Wasser/Himmel = Mist-Blau `#69B7D6`, Tiere/Humor = Gold).
- **Sound (1,7 s, −14 dBFS):** drei etwas wärmere, variierende Kies-Schritte, eine leise Luftbewegung beim Erscheinen der Punkte, ein sanfter Akzent beim «!» (E5, G#5, H5 im Abstand von 40 ms, freundlicher als die leere Quinte von V5).

## Kritische Prüfung
- **Verständlich:** Schritte in die Szene, Punkte, «Los geht's!» in unter 0,7 s.
- **Unterstützt das Video:** nur der leere Kiesstreifen; Satz endet vor dem Schnitt (Segment 9).
- **Lesbarkeit:** 640×360-Vorschau gut; dank Extrude-Kante auch auf Gras und Kies. Die kleinen Punkte sind auf dem Handy winzig, tragen aber nur die Verbindung.
- **Farbwirkung:** frischer und wärmer als V5, ruhig. Bewusst nur ein Akzent; falls dir mehr Leben fehlt, wäre die nächste Stufe ein zweiter Akzent in Gold auf den Abdrücken (S8 getestet, verworfen).
- **Wiederverwendbar:** Palette, Extrude-Text, Trittstein-Punkte, Abdruck-Konstruktion (gepresster Zweiton + Profil) übertragen sich auf Tiere (z. B. Pfotenspuren, Blasenreihen, Noten statt Punkte).
- **Ton:** nicht gehört, nur Pegel und Aufbau geprüft.
