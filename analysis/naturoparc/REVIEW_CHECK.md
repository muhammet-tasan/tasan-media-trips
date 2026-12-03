# NaturOparC — TASAN Review Check (Version 2, Stand 2026-12-02)

Methode: `docs/PRODUCTION_STANDARDS.md` §14 · Ablauf: `/my-review-check` · Besucheranalyse: `TRIP_INFO.md`.
**Status: Inhalt v2 + Remotion-Entwurf v1 zur gemeinsamen inhaltlichen und visuellen Freigabe.** Fazit = Platzhalter (Fragen in §11).
**Aktuell (Runde 4, 2026-12-02): Inhalt v4 — Erkenntnisse mit Belegen statt Fragen → §14; Remotion-Entwurf v2 (Feldnotiz) umgesetzt, nicht freigegeben.** Frühere Runde 3 (Relevanz-Perspektive): Er ersetzt bei Freigabe die Rezensionen in §6 (Fragen bleiben); `src/naturoparc/review-check.json` und der Remotion-Entwurf sind bewusst noch unverändert.
Version 1 (2026-12-01, im Grundsatz freigegeben) liegt in Git (`b1defd5`); v2 ersetzt Fragen und Rezensionen nach dem Feedback des Nutzers: Besucherperspektive schärfer, keine Tier-Aufzählung, Wetter als Kriterium, Sprache ohne eigene Karte.

## 1. Datengrundlage

| Feld | Wert |
|---|---|
| Google-Maps-Eintrag | „NaturOparC (eg Reintroduction Center)“, Wildpark, Rte de Ribeauvillé, 68150 Hunawihr; Place-ID `0x47915def16a9565f:0x1345471523caeea8`; Website-Verknüpfung naturoparc.fr; kein zweiter Eintrag |
| Link | https://www.google.com/maps/place/NaturOparC+(eg+Reintroduction+Center)/@48.1796,7.3209011,17z/data=!4m6!3m5!1s0x47915def16a9565f:0x1345471523caeea8!8m2!3d48.1796!4d7.3209011 |
| Gesamtbewertung / Anzahl | **4,5 ★ · 5.835 Bewertungen** (5★ 3.660 · 4★ 1.526 · 3★ 418 · 2★ 131 · 1★ 100), am 2026-12-01 erhoben und am 2026-12-02 (Nacht) unverändert bestätigt |
| Im Video | „4,5 ★ · 5.835 Google-Bewertungen · Stand: 1. Dezember 2026“ — **keine Prozentangaben im Video** (Stichprobe nicht repräsentativ genug) |

## 2. Methode, Abdeckung und Nachweis (transparent)

| Ebene | Anzahl | Wie belegt |
|---|---|---|
| Google-Bewertungen gesamt | 5.835 | Anzeige im Eintrag |
| Geladene Bewertungen | Runde 1 (2026-12-01): 915 verschiedene (Relevanteste 240, Neueste 650, Niedrigste 182); Runde 2 (2026-12-02): 500 Neueste neu geladen | Browser des Nutzers (Claude in Chrome), Skript `scripts/review-check/maps-reviews.js` |
| **Letzte 12 Monate** | **438 Bewertungen, davon 278 mit Text** | siehe Nachweis unten |
| Vollständig gelesen | **alle 278 Textbewertungen der letzten 12 Monate** (in Runde 1 zusätzlich alle 128 Textbewertungen mit 1–3 ★ des Bestands aus allen Jahren) | Volltext gelesen; bei ca. 10 sehr langen Texten nur die ersten 450–700 Zeichen, die ausgewählten Rezensionen vollständig und im Original |
| Automatisierte Stichwortzählung | über die 278 Texte (Google-Übersetzungen) | nur Größenordnungen, Kontrolle durch das Lesen |
| Ergänzende Quellen | naturoparc.fr (Preise 2026, FAQ) | getrennt in `TRIP_INFO.md` **[O]**, nie mit Rezensionen vermischt |

**Nachweis „letzte 12 Monate vollständig“:** Die Sortierung „Neueste“ wurde bis über die Einjahresgrenze geladen (500 Einträge). Die relativen Datumsangaben sind über alle 500 Einträge **lückenlos monoton** (0 Ordnungsverstöße), der erste Eintrag mit „vor einem Jahr“ steht an Position 439 → alle 438 jüngeren Einträge, die Google in dieser Liste anzeigt, sind erfasst. **Nicht nachweisbar:** ob Google alle Bewertungen in der Liste zeigt (gefilterte/entfernte Bewertungen sind unsichtbar) und die genaue Grenze (Google rundet relative Daten; „vor 11 Monaten“ kann bis knapp 12 Monate bedeuten). Ältere Jahre sind nur stichprobenartig erfasst.

**Wichtigster Methodenbefund:** Googles automatische Übersetzung ist für Zitate unbrauchbar. Beispiel: das französische „Agréable avec des enfants maternelle/primaire“ übersetzt Google mit „**Ideal** für Kinder im Vorschul- und Grundschulalter“ — korrekt ist „Angenehm …“. Alle Zitate unten sind **eigene Übersetzungen aus dem geprüften Original**.

## 3. Perspektive eines Besuchers, der noch überlegt

Eine Familie aus Südbaden/Basel/Elsass sieht „Storchenpark Hunawihr“ und fragt sich: *Haben unsere Kinder (in ihrem Alter) etwas davon? Ist das ein richtiger Tierpark oder „nur“ ein Spaziergang? Wie lange sind wir beschäftigt — lohnt die Anfahrt? Geht das bei 30 Grad mit einem Kleinkind? Sind 12,50 € pro Erwachsenem fair?* Die offizielle Website beantwortet Preise, Öffnung, Picknick, Kinderwagen, Hunde — **nicht** beantwortet sie: wie viele Tiere man tatsächlich sieht, ob Kinder sich langweilen, ab welchem Alter es zu wenig ist, wie es sich bei Hitze anfühlt, wie lange man bleibt, ob der Preis als fair empfunden wird. Genau dort liefern Besucher den Mehrwert.

## 4. Kandidaten und Bewertung (1 = schwach … 3 = stark)

Kriterien: E Entscheidungsrelevanz · Z Zielgruppe · I Informationsmehrwert · N Neugier · U Unterschied zu anderen Fragen · R Aussagekraft der Rezensionen · A audiovisuelle Darstellbarkeit · M Bezug zu unserem Material

| Kandidatenfrage | E | Z | I | N | U | R | A | M | Σ | Entscheidung |
|---|---|---|---|---|---|---|---|---|---|---|
| **Zoo oder Naturpark?** | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 24 | ✔ Kern-Erwartung, häufigste Enttäuschung |
| **Und an heißen Sommertagen?** | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 24 | ✔ konsistentestes Lob, NaturOparC-typisch |
| **Für welches Alter lohnt es sich?** | 3 | 3 | 3 | 2 | 3 | 2 | 3 | 3 | 22 | ✔ ersetzt allgemeine „kinderfreundlich?“-Frage |
| **Wie viel Zeit sollte man einplanen?** | 3 | 3 | 3 | 2 | 2 | 3 | 2 | 2 | 20 | ✔ mit Praxistipp (feste Fütterungszeiten) |
| **Ist der Eintritt sein Geld wert?** | 3 | 3 | 2 | 2 | 3 | 3 | 2 | 2 | 20 | ✔ umstrittenstes Thema, führt ins Fazit |
| Wie nah kommt man den Tieren? („diebischer Storch“) | 2 | 3 | 2 | 3 | 2 | 3 | 2 | 2 | 19 | Reserve (überschneidet „Zoo oder Naturpark“) |
| Wann sieht man die jungen Störche? | 2 | 2 | 3 | 3 | 3 | 2 | 1 | 1 | 17 | Reserve (unser Besuch im September, kaum Storchbilder) |
| Kommt man ohne Französisch zurecht? | 2 | 2 | 3 | 2 | 3 | 2 | 1 | 2 | 17 | entfällt als Karte (Nutzerentscheid); bleibt Erkenntnis |
| Wie gut ist Essen/Picknick? | 2 | 2 | 2 | 1 | 2 | 2 | 2 | 2 | 15 | nein (widersprüchlich, offiziell beantwortet) |
| Lohnt es sich für Teenager? | 2 | 2 | 2 | 2 | 2 | 2 | 1 | 1 | 14 | in „Für welches Alter“ integriert |
| Was, wenn es regnet? | 2 | 2 | 1 | 2 | 3 | 1 | 1 | 1 | 13 | nein (nur 3 Erwähnungen) |
| Wie gepflegt sind Gehege/Wasser? | 2 | 2 | 2 | 1 | 2 | 2 | 1 | 1 | 13 | nein als Karte (widersprüchlich); im Voice-over von „Zoo oder Naturpark“ angedeutet |

## 5. Wetter als Besucherkriterium (Belege der letzten 12 Monate)

- **Schatten / Kühle:** das konsistenteste positive Praxis-Thema (rund 40 Textbewertungen nennen Schatten, Bäume oder Kühle; selbst eine 1-★-Bewertung räumt ein: „es sei denn, Sie suchen eine Abkühlung“). Konkrete Belege: 36 °C mit dreijährigem Kind (Juli), „fast alles im Schatten der Bäume“ (August), Schattenplätze bei Hitze (August), „durch die vielen Bäume schön kühl“ (Oktober).
- **Heiße Tage:** rund 12 ausdrückliche Erwähnungen, alle positiv; zusätzlich Sprühnebel-Stationen (Juli 2026, schon 2025 „Bogen mit Nebel“).
- **Regen / wechselhaft:** nur 3 Erwähnungen, alle positiv („trotz Regen ein tolles Erlebnis“) — **zu wenig für eine Aussage**; überdachte Bereiche werden kaum erwähnt (eine überdachte Rutsche), Toiletten „nicht beheizt“ (Mai).
- **Wetter/Tageszeit und Tiere:** einige Tiere „versteckt (wahrscheinlich Schlafenszeit)“ (Juli), Störche fliegen morgens zum Fressen aus (Einzelangabe 2021); Herbst: keine Jungstörche (Oktober 2026), „nicht in voller Pracht“ (Oktober).
- **Saison:** Jungstörche/Eier ab April (Beobachtungsturm aus Holz), Küken im Sommer; Winterpause (Eintrag am 2026-12-01 „vorübergehend geschlossen“).
- **Entscheidungsrelevanteste Erkenntnis:** *Der Park ist eine ungewöhnlich gute Wahl für heiße Sommertage — auch mit Kleinkind.* Daraus die Frage „Und an heißen Sommertagen?“.

## 6. Die fünf Fragen und Rezensionen (Reihenfolge im Video)

Sterne 4 · 4 · 5 · 5 · 4 — keine künstliche Mischung; entspricht dem Bild der letzten 12 Monate (Textbewertungen: 5★ 66 %, 4★ 19 %, 3★ 9 %, 1–2★ 6 % — nur intern, nicht im Video). Kritik steckt in Frage 1 (Teenager), 2 (weniger Arten, nicht jedes Tier sichtbar) und 5 (Preis). Bewusst keine 1-★-Karte: deren Kern (wenige Tiere, Preis, Pflegezustand) ist in Frage 2/5 informativer vertreten; die 1-★-Texte selbst sind meist polemisch oder Einzelfälle.

### Frage 1 — „Für welches Alter lohnt es sich?“
- **Original (Französisch):** « Jolie découverte....parc avec animaux, animations, petite restauration possible. Agréable avec des enfants maternelle/primaire. »
- **Kurzzitat (eigene Übersetzung, gekennzeichnet):** „Angenehm mit Kindern im Kindergarten- und Grundschulalter.“
- **Sterne / Datum / Quelle:** 4 ★ · verfasst ca. April/Mai 2026 („vor 7 Monaten“), besucht April 2026 · Google-Rezension, Verfasser C. U. · erhoben 2026-12-02
- **Begründung:** beantwortet die Altersfrage direkt und nüchtern (kein Superlativ), kurz, aktuell.
- **Einordnung:** Muster — rund die Hälfte der Texte erwähnt Kinder, sehr oft „kleine Kinder“, „Kleinkind“, „Vorschule/Grundschule“; Gegenstimmen: „für Teenager leider wenig spektakulär“ (3 ★, Juli), „für ältere Kinder weniger“ (3 ★, Juni).
- **Einblendung:** Frage + Zitat + ★★★★☆ + „Google-Rezension · C. U. · April 2026 · aus dem Französischen übersetzt“
- **Voice-over:** „Ideal für Familien mit kleineren Kindern – für Teenager eher wenig spektakulär.“
- **Szene:** `DJI_20260906…_0052_D` Trittsteine/Balancierpfad über dem Teich, ab 0:06 (Mitmach-Charakter, keine Gesichter im Fokus)

### Frage 2 — „Zoo oder Naturpark?“
- **Original (Französisch):** « Un parc au calme et très agréable. Certes il y a moins de diversité d espèces que dans d autres parcs mais leur objectif est autre. Les programmes menés sont en faveur du bien être animal. Le personnel fournit des explications très intéressantes. »
- **Kurzzitat (eigene Übersetzung):** „Sicher gibt es weniger Artenvielfalt als in anderen Parks, aber ihr Ziel ist ein anderes.“
- **Sterne / Datum / Quelle:** 4 ★ · verfasst ca. August/September 2026 („vor 3 Monaten“), besucht August 2026 · Google-Rezension, Verfasser M. V.
- **Begründung:** erklärt *was* NaturOparC ist und *wer* enttäuscht wird, ohne Aufzählung; gemischt (räumt die Hauptkritik ein); glaubwürdig.
- **Einordnung:** häufigster Grund für schlechte Bewertungen sind „wenige/versteckte Tiere“ (12 von 43 kritischen Texten der letzten 12 Monate); zugleich mehrfach „Erwarten Sie keinen Zoo“, „keine Käfige wie im Zoo“, „Tiere haben viel Platz“, Störche laufen frei herum. Alternative: „Erwarten Sie keinen Zoo. Hier leben Wildtiere.“ (5 ★, August 2026, Niederländisch: « Verwacht geen dierentuin. Het zijn dieren die hier in de natuur leven »).
- **Einblendung:** Frage + Zitat + ★★★★☆ + „Google-Rezension · M. V. · August 2026 · aus dem Französischen übersetzt“
- **Voice-over:** „Kein klassischer Zoo: heimische Tiere, Artenschutz – und nicht jedes Tier zeigt sich.“
- **Szene:** `…_0041_D` schwarze Schwäne frei auf der Wiese, ab 0:11

### Frage 3 — „Wie viel Zeit sollte man einplanen?“
- **Original (Englisch):** “A fantastic location with plenty of fun information and activities. Great for children (or animal loving adults). Expect around 2 hours of entertainment, and make sure to check out the timed events (like otter feeding and raccoon time). Plus the sheer number of storks is honestly shocking”
- **Kurzzitat (eigene Übersetzung):** „Rechnen Sie mit etwa zwei Stunden … und verpassen Sie nicht die festen Programmpunkte wie die Otterfütterung.“
- **Sterne / Datum / Quelle:** 5 ★ · verfasst ca. Mai/Juni 2026 („vor 6 Monaten“), besucht Mai 2026 · Google-Rezension, Verfasser P. S.
- **Begründung:** Dauer **plus** umsetzbarer Tipp in einem Satz; typischer Wert.
- **Einordnung:** Dauerangaben 2026 meist 1,5–3 h (einzelne: 1–1,5 h, halber Tag, ganzer Tag, 5,5 h mit Event); Kritiker ohne Kinder 30–40 min. Programmpunkte zu festen Zeiten mehrfach erwähnt (u. a. „schon vorbei, wenn man ankommt“, Mai).
- **Einblendung:** Frage + Zitat + ★★★★★ + „Google-Rezension · P. S. · Mai 2026 · aus dem Englischen übersetzt“
- **Voice-over:** „Die meisten bleiben rund zwei Stunden. Tipp: Fütterungen und Vorführungen laufen zu festen Zeiten.“
- **Szene:** `…_0037_D` Otter-Tunnel, ab 0:01,5 (Otter sichtbar ca. 0:03,3–0:05)

### Frage 4 — „Und an heißen Sommertagen?“
- **Original (Französisch):** « Très beau parc très bien arboré, nous l'avons fait par 36 degrés avec un enfant de 3 ans, nous n'avons pas souffert de la chaleur »
- **Kurzzitat (eigene Übersetzung):** „Wir waren bei 36 Grad mit einem dreijährigen Kind dort und haben nicht unter der Hitze gelitten.“
- **Sterne / Datum / Quelle:** 5 ★ · verfasst ca. Juli/August 2026 („vor 4 Monaten“), besucht Juli 2026 · Google-Rezension, Verfasser M.
- **Begründung:** konkreteste und emotionalste Wetter-Erfahrung (Zahl + Kleinkind), passt zur Hauptzielgruppe, steht für das stärkste Praxis-Muster.
- **Einordnung:** siehe §5 — Schatten ist das konsistenteste Lob; Regen nicht belegt.
- **Einblendung:** Frage + Zitat + ★★★★★ + „Google-Rezension · M. · Juli 2026 · aus dem Französischen übersetzt“
- **Voice-over:** „Im Hochsommer ein echter Vorteil: Fast überall spendet der Park Schatten.“
- **Szene:** `…_0042_D` Enten im Bach unter Weiden, Licht und Schatten, ab 0:01

### Frage 5 — „Ist der Eintritt sein Geld wert?“
- **Original (Deutsch):** „Schön und es ist toll, den Tieren so nah sein zu können. Viele Kinderspielplätze. Allerdings empfanden wir den Eintritt als gesalzen.“
- **Kurzzitat (Original):** „Schön und es ist toll, den Tieren so nah sein zu können. … Allerdings empfanden wir den Eintritt als gesalzen.“
- **Sterne / Datum / Quelle:** 4 ★ · verfasst ca. April/Mai 2026 („vor 7 Monaten“), besucht April 2026 · Google-Rezension, Verfasser M. R.
- **Begründung:** typisches „schön, aber teuer“ einer zufriedenen Familie; deutsches Original; leitet ins Fazit.
- **Einordnung:** Preis wird in rund 18 Texten als zu hoch genannt (10 davon 1–3 ★), rund 11 nennen ihn fair/günstig — das umstrittenste Thema. Preis 12,50 € (Erwachsene) = **offizielle Quelle naturoparc.fr**, im Voice-over als unsere Information, nicht als Rezension.
- **Einblendung:** Frage + Zitat + ★★★★☆ + „Google-Rezension · M. R. · April 2026“
- **Voice-over:** „Beim Preis gehen die Meinungen auseinander: 12,50 Euro pro Erwachsenem sind manchen zu viel.“
- **Szene:** `…_0002_D` Eingangsschild mit Bus, ab 0:00

**Reserve:** „Wie nah kommt man den Tieren?“ — « attention à la cigogne voleuse qui, en un quart de seconde, a englouti notre part de tarte! » („Vorsicht vor dem diebischen Storch, der in einer Viertelsekunde unser Stück Kuchen verschlungen hat!“, 5 ★, August 2026) · „Und an heißen Tagen?“ deutsch: „Auch an warmen Tagen empfehlswert, da es viele schattige Plätze gibt.“ (5 ★, September 2026, Original mit Tippfehler „empfehlswert“).

## 7. Ergänzende Erkenntnisse (ohne eigene Karte)
- **Sprache:** Schilder und Vorführungen auf Französisch (3 Erwähnungen in 12 Monaten, ~25 über alle Jahre; eigene Aufnahmen bestätigen französische Schildtitel) → Kandidat für Voice-over im Hauptteil oder Planning Check.
- **Früher größer / Show eingestellt:** wiederkehrend bei Wiederkehrern („früher war es schöner“, Wassershow abgesagt); 2026 gibt es Otter-/Waschbär-Vorführungen.
- **Pflege/Wasser:** einzelne deutliche Kritik (Algen, Geruch) vs. viele „sehr gepflegt“ — widersprüchlich, als Einzelstimmen gewertet.
- **Events:** Halloween und Ostereiersuche werden sehr positiv erwähnt (saisonal).

## 8. Inhaltlicher Ablauf und Dramaturgie (Entwurf, ca. 48,5 s)

| Teil | Zeit | Bild | Voice-over (Entwurf) | Einblendung |
|---|---|---|---|---|
| Überleitung aus dem Video | letzte 2–3 s der vorherigen Szene | Ende des Rundgangs | „Soweit unser Tag.“ (optional, im Hauptteil) | — |
| A · Intro | 0:00–0:04 | Plattform-Blick auf Weiden + Storchennest (`0039` ab 1:04) | „Lohnt sich der Ausflug? Fünf Fragen – beantwortet von anderen Besuchern.“ | TASAN · REVIEW CHECK · NaturOparC · 4,5 ★ · 5.835 Google-Bewertungen · Stand |
| B1–B5 | je 6,9 s (Frage 1,3 s + Rezension 5,6 s) | Szenen siehe §6 | je ca. 11–14 Wörter am Anfang des Abschnitts, danach 1,5–2 s nur Musik zum Lesen des Zitats | Frage, Zitat-Karte, Sterne, Quelle |
| C · Fazit | 0:38,5–0:48,5 | Rückweg zum Parkplatz mit Bergen (`0056` ab 0:12), wärmer gegradet | **Platzhalter** (ca. 20–25 Wörter, vom Nutzer) | „Unser Fazit“ + Text + Empfehlung |

Prinzipien: Voice-over sagt die **Erkenntnis**, die Karte zeigt den **Beleg** — nie dasselbe gleichzeitig lesen und hören (Erkenntniszeile im Prototyp deshalb standardmäßig aus). Die Preisfrage steht zuletzt, weil sie die Frage „lohnt es sich?“ aufwirft, die das Fazit beantwortet. Fortschrittsanzeige „01 / 05“ hält die Spannung (Zuschauerbindung).

## 9. Rechtliches (Schweiz, Deutschland, international) — keine Rechtsberatung
- **Schweiz, Art. 25 URG (Zitatrecht):** Zitat zulässig, wenn es der Erläuterung/Veranschaulichung dient und der Umfang durch den Zweck gerechtfertigt ist; Zitat und Quelle sind zu bezeichnen, **nennt die Quelle den Urheber, ist er ebenfalls anzugeben**. Google zeigt den Anzeigenamen → streng genommen gehört der Name (wie angezeigt) zur Quellenangabe. Kurze Alltagssätze erreichen oft keinen Werkschutz (fehlende Individualität), darauf sollte man sich aber nicht verlassen.
- **Deutschland, §§ 51/63 UrhG:** vergleichbar (Zitatzweck, deutliche Quellenangabe inkl. Urheber, soweit bekannt).
- **Datenschutz (DSG/DSGVO):** möglichst wenig Personenbezug → Kompromiss **Anzeigename gekürzt („Vorname + Initial“, wie bei Google sichtbar)** statt vollem Namen; keine Profilbilder, keine Rezensionsfotos. Entscheidung beim Nutzer (Prototyp zeigt Initialen als Platzhalter).
- **Google:** Rezensionen gehören ihren Verfassern (Google hat nur eine Lizenz) → wir stützen uns auf das Zitatrecht, nicht auf eine Google-Lizenz; keine Screenshots der Google-Oberfläche, kein Google-Logo, „Google“ nur als Quellenbezeichnung; Maps-Bedingungen verbieten Massen-Export → manuelle Ansicht, kein gespeicherter Korpus. Google-Kartenmaterial in Online-Videos wäre nur mit Attribution erlaubt (nicht genutzt).
- **Empfehlung:** auf der Karte „Google-Rezension · [Vorname Initial] · Monat Jahr“ + in der YouTube-Beschreibung „Rezensionen: Google Maps, NaturOparC, abgerufen am 1./2. Dezember 2026; Zitate gekürzt bzw. übersetzt“.
- Quellen: [Art. 25 URG (Fedlex, englische Übersetzung via droit-bilingue.ch)](https://droit-bilingue.ch/en-de/2/23/231.1-25-37.html) · [§ 63 UrhG](https://www.gesetze-im-internet.de/urhg/__63.html) · [Google Geo Guidelines](https://about.google/brand-resource-center/products-and-services/geo-guidelines/) · [Google: How your content is used](https://support.google.com/contributionpolicy/answer/7412443?hl=en) · [Google Maps Additional Terms](https://www.google.com/intl/en-gb/help/terms_maps.html)

## 10. Verbleibende Recherchegrenzen
- Ältere Jahre nur stichprobenartig (Relevanz-/Niedrigste-Sortierung; Letztere bricht nach ~180 Einträgen ab und ist ab ~60 nicht streng sortiert).
- Google-Filter (entfernte/ausgeblendete Bewertungen) nicht sichtbar; relative Datumsangaben gerundet.
- Stichwortzählungen beruhen auf Maschinenübersetzungen → nur Größenordnungen, nie im Video.
- Teilen-Links einzelner Rezensionen nicht automatisch auslesbar; Referenz = Initialen + Sterne + Datum + Textanfang.
- Selbstselektion und Sommerlastigkeit der Bewertungen; Texte bewerten kritischer als reine Sterne.
- Ob es deutsche Zusatztexte im Park gibt, ist nicht geprüft; Öffnungsdaten 2027 nicht verifiziert.

## 11. Fragen an euch für das persönliche Fazit (nichts wird erfunden)
**Entfällt (Nutzerentscheid 2026-12-02):** Der Review Check enthält kein persönliches Fazit; ein Fazit ergänzt der Nutzer bei Bedarf selbst in CapCut. Die Fragen bleiben nur als Notiz für den Hauptteil des Videos.
1. Würdet ihr wieder hingehen — und mit wem?
2. Was hat euren Kindern am besten gefallen (Tier, Station, Moment)? Gab es Langeweile?
3. Wie lange wart ihr am 6. September dort? Habt ihr eine Fütterung/Vorführung gesehen?
4. Wie habt ihr Wetter und Schatten erlebt (Temperatur an dem Tag)?
5. Fandet ihr 12,50 € / 9 € angemessen?
6. Habt ihr Störche gesehen (im September sind die Jungen meist schon weg)?
7. Für wen würdet ihr den Park empfehlen, für wen eher nicht?
8. Ein Tipp in einem Satz (z. B. Tageszeit, Kombination mit Schmetterlingsgarten/Riquewihr)?
9. Quellenangabe auf den Karten: nur Initialen oder „Vorname + Initial“?

## 12. Remotion-Entwurf
Studio: `http://localhost:3000/ReviewCheck-NaturOparC` (Varianten `…-Kino`, `…-Glas`), Ordner „Review-Check-Entwurf“. Komponente `src/review-check/` (generisch), Inhalt `src/naturoparc/review-check.json`, Hintergründe `python3 scripts/review-check/make-proxies.py naturoparc`. Status: ENTWURF v2 (Feldnotiz, Inhalt v4), nicht freigegeben — Details §14.6; Entwurf v1 als Referenz `…-EntwurfV1` (Inhalt v2 in `review-check-entwurf-v1.json`).

## 13. Runde 3 — Relevanz-Perspektive und überarbeitete Auswahl (Vorschlag v3, 2026-12-02)

Auftrag: Googles Standardsortierung „Relevanteste“ stärker berücksichtigen, fünf Perspektiven getrennt auswerten, die fünf informativsten Rezensionen unabhängig von den Sternen wählen. Methode jetzt verbindlich in `PRODUCTION_STANDARDS` §14.2/§14.3 und `/my-review-check`.

### 13.1 Datengrundlage Runde 3
Eintrag unverändert: **4,5 ★ · 5.835 Bewertungen** (5★ 3.660 · 4★ 1.526 · 3★ 418 · 2★ 131 · 1★ 100), erneut bestätigt am 2026-12-02.

| Ebene | Anzahl |
|---|---|
| Geladen in Runde 3 (verschiedene) | 386 — Relevanteste 330, Niedrigste 130, Höchste 60 (Überschneidungen) |
| Relevanteste vollständig gelesen | **Ränge 1–100** (Volltext), Ränge 101–330 nur per Stichwortsuche |
| Niedrigste gelesen | erste 45 (Runde 1: alle 128 Texte mit 1–3 ★ aller Jahre) |
| Höchste gelesen | erste 40 |
| Hilfreich-Markierungen | 335 von 386 ohne Markierung, 35 × 1, Maximum 7 (2 ★, Mai 2022, FR) → **kein verwertbares Signal** bei diesem Ziel |
| Neueste (12 Monate) | aus Runde 2 unverändert: 438 Bewertungen, 278 Texte, alle gelesen (§2) |

### 13.2 Fünf Perspektiven — Befunde
| Perspektive | Befund | Bedeutung für die Auswahl |
|---|---|---|
| **A · Relevanteste** (deutsche Oberfläche) | **sprachpersonalisiert:** Ränge 1–229 fast nur deutschsprachige Rezensionen, ab Rang 230 Französisch/Englisch/Italienisch/Niederländisch. Top 100: 68 × 5★, 23 × 4★, 4 × 3★, 5 × 2★, 0 × 1★ (ähnlich der Gesamtverteilung). Nur 27 der Top 100 aus den letzten 12 Monaten; Einträge bis 9 Jahre alt, teils mit **veralteten Fakten** (Seelöwen-/Pinguin-Show, 10–11 € Eintritt, telefonische Anmeldung 2022). Häufigste Themen (Größenordnung): Kinder/Familie ~48 · Schatten/Kühle ~19 · Nähe zu den Tieren ~16 · Preis ~12 kritisch und ~15 positiv · **nur Französisch ~14 (Ränge 2, 3, 16 …)** · Dauer 10 · Fütterungen 10 · Pflegezustand 5 (alle älter als 12 Monate) | Das ist, was ein deutschsprachiger Zuschauer bei Google zuerst liest → stärkstes Gewicht bei gleichwertigen Kandidaten. **Nur 1 unserer 5 bisherigen Rezensionen steht in den Top 100** (M. R., Rang 8); die vier anderen sind fremdsprachig und erscheinen in der deutschen Relevanzliste erst im fremdsprachigen Block oder gar nicht (M. V. Rang 237). |
| **B · Neueste** | wie Runde 2 (§2/§5): Schatten konsistentestes Lob, Preis umstrittenstes Thema, „wenige/versteckte Tiere“ häufigster Kritikgrund | Aktualitätsprüfung jeder Relevanz-Aussage |
| **C · Niedrigste** | Wiederkehrende Probleme (mehrere unabhängige Stimmen, auch 2026): **Preis im Verhältnis zum Gesehenen** („in 30 Minuten durch“, „zu schnell vorbei“), **wenige/versteckte Tiere**, **stehendes/trübes Wasser** (2026: 1★ Aug FR, 1★ Aug ES, 2★ Mai DE, 1★ Jul FR), eingestellte Wasser-Show (2025), nur Französisch. Einzelfälle: Kasse früher zu, eine Moderatorin, Plattform in Renovierung (2025), Corona 2020 | Preis-/Dauer-Kritik ist das relevanteste wiederkehrende Problem → gehört sichtbar hinein. Wasser/Pflege: wiederkehrend bei Kritikern, aber in den Relevanz-Top-100 der letzten 12 Monate nicht vertreten und von vielen „gepflegt“ widersprochen → Entscheidung offen (§13.6) |
| **D · Höchste** | spiegelt innerhalb der 5★ die Relevanzreihenfolge; konkret genannt: Störche aus der Nähe/Jungtiere, Schatten an heißen Tagen, Nebelbogen, kinderwagentaugliche Wege, Spielplatz, Dauer „2–3 h“ bzw. „1–1,5 h“ | bestätigt die Fragen 1, 3, 4 |
| **E · Gesamtbestand** | Googles Themen-Chips: „darstellende Kunst“ 193 und „Animation“ 125 (= Vorführungen/Fütterungen, maschinell übersetzt) · Nutria 77 · Waschbären 76 · Auswilderung 56 · Weißstorch 49 · Schattenbaum 44 · Flammkuchen 42 · Hamster 41 · Halloween 23 | Vorführungen/Fütterungen sind das größte Einzelthema des Bestands → Tipp „feste Zeiten“ gehört ins Voice-over |

**Googles Sprachangabe ist unzuverlässig:** mehrere deutsche Rezensionen (u. a. M. F., M. M., J.) tragen „Original ansehen (Französisch)“, das Original ist aber derselbe deutsche Text.

**Bessere Fragen?** Die Top 100 bestätigen die fünf Fragen. Zwei Themen sind dort stärker als bisher angenommen: *Sprache* (~14, Ränge 2/3) und *Nähe zu den Tieren* (~16). Statt neuer Karten: Sprache steckt im neuen Zitat zu Frage 2 (der Nutzerentscheid „keine eigene Sprachkarte“ bleibt gewahrt), Nähe bleibt Reserve (kaum Storch-Nahaufnahmen in unserem Material).

### 13.3 Rezensionsauswahl — Google-Ebene und redaktionelle Ebene getrennt
| Frage | Kandidat | Google: Rang · Hilfreich | Redaktionell | Entscheidung |
|---|---|---|---|---|
| 1 Alter | **M. G.** 5★ Jun 2026 DE | 13 · 0 | konkrete Kleinkind-Erfahrung, Größe/Wege, Original | **neu** |
| | C. U. 4★ Apr 2026 FR (bisher) | nicht unter den ersten 330 · 0 | nüchtern, aber allgemein; Übersetzung | Reserve |
| 2 Zoo/Naturpark | **B. M.** 4★ Sep 2026 DE | **2** · 0 | erklärt, was der Park ist und nicht ist, inkl. „nur Französisch“; Volltext: Otter versteckt, Fütterung verpasst | **neu** |
| | M. V. 4★ Aug 2026 FR (bisher) | 237 · 0 | gute Einordnung, Übersetzung | Reserve |
| 3 Dauer | **J. W.** 5★ Okt 2026 DE | **1** · 0 | erlebter Planungsfehler („zu wenig Zeit“) + Zahl, jüngste Stimme | **neu** |
| | P. S. 5★ Mai 2026 EN (bisher) | nicht unter den ersten 330 · 0 | Dauer + Tipp, aber Übersetzung | Reserve (Tipp wandert ins Voice-over) |
| 4 Hitze | **M.** 5★ Jul 2026 FR (bisher) | nicht unter den ersten 330 · 0 | konkreteste Belegstelle (36 °C, dreijähriges Kind) | **bleibt** |
| | S. K. 5★ Sep 2026 DE | 22 · 0 | „auch an warmen Tagen … viele schattige Plätze“ — deutsch, aber allgemeiner | deutsche Reserve |
| | V. / S. B. 5★ 2025 DE | 10 / 14 · 0 | konkret (Nebelbogen, heißer Tag), aber älter als 12 Monate | nein |
| 5 Preis | **M. F.** 3★ Jul 2026 DE | 64 · 0 | Begründung („für das Gebotene“) + für wen es nicht reicht (Teenager); vollständige Rezension | **neu** |
| | M. R. 4★ Apr 2026 DE (bisher) | **8** · 0 | „gesalzen“ ohne Begründung, freundlich-mild | starke Alternative |
| | I. 2★ Aug 2026 FR | nicht unter den ersten 330 · 0 | drastisch konkret: „in 30 Minuten durch … 12,50 € dafür ist teuer“ | Reserve, Beleg fürs Voice-over |

**Werbe-Test:** v2 (4·4·5·5·4, Kritik nur angedeutet) hätte fast unverändert in einer Anzeige stehen können. v3 (5·4·5·5·3) zeigt sichtbar: nur heimische Tiere, nur Französisch, für Teenager zu wenig, für das Gebotene teuer — und das Voice-over nennt, wer enttäuscht wird. Keine 1-★-Karte: deren wiederkehrender Kern (kurz, wenig gesehen, teuer) steckt in Frage 5 und ihrem Voice-over; die 1-★-Texte selbst sind meist pauschal oder Einzelfälle.

### 13.4 Die fünf Rezensionen v3 (vollständige Dokumentation)

**Frage 1 — „Für welches Alter lohnt es sich?“**
- Original (Deutsch): „Super mit Kleinkind an einem sonnigen Tag, da viel Schatten und es viel zu entdecken gibt. Trotzdem nicht zu riesig und auch für kleine Füße gut schaffbar.“
- Kurzzitat: „Super mit Kleinkind … Trotzdem nicht zu riesig und auch für kleine Füße gut schaffbar.“ (Schatten-Teil ausgelassen, um Frage 4 nicht vorwegzunehmen)
- 5 ★ · „vor 5 Monaten“, besucht Juni 2026 · Google-Rezension, M. G. · Relevanzrang 13 · Hilfreich 0
- Begründung: konkrete Erfahrung der Hauptzielgruppe (Kleinkind), beantwortet „schaffen die Kleinen das?“; deutsches Original.
- Einordnung: Kinder/Familie ist das häufigste Thema (Relevanz-Top-100 ~48, Kleinkind/Kinderwagen ~11); Gegenstimme Teenager → Frage 5.
- Einblendung: Frage + Zitat + ★★★★★ + „Google-Rezension · M. G. · Juni 2026“
- Voice-over (neu): „Am meisten haben kleine Kinder davon: Spielplätze, Mitmachstationen, kurze Wege.“
- Szene: unverändert `…_0052_D` Trittsteine, ab 0:06

**Frage 2 — „Zoo oder Naturpark?“**
- Original (Deutsch, Auszug): „Obwohl dieser an sich nur "heimische" Tiere wie Storch, Nutria, Fischotter und Felshamster sowie diverse Enten und Aquarien mit heimischen Fischen beheimatet, ist dieser sehr schön in die Natur eingebettet und vermittelt zudem viel Wissenswertes (leider nur auf französischer Sprache) an Kinder und interessierte Erwachsene. […] Wir hatten die Fischotter an diesem Tag leider nicht gesehen, die Tiere haben ausreichend Versteckmöglichkeiten. Die Fütterung hatten wir leider verpasst.“ (Volltext ca. 1.040 Zeichen, gelesen)
- Kurzzitat (empfohlen): „Obwohl dieser an sich nur „heimische“ Tiere … beheimatet, ist dieser sehr schön in die Natur eingebettet und vermittelt zudem viel Wissenswertes (leider nur auf französischer Sprache) …“ — 24 Wörter, braucht ca. 6,5 s Lesezeit. Kürzere Variante ohne Sprache (14 Wörter): „Obwohl dieser an sich nur „heimische“ Tiere … beheimatet, ist dieser sehr schön in die Natur eingebettet …“
- 4 ★ · „vor 2 Monaten“, besucht September 2026 · Google-Rezension, B. M. · Relevanzrang 2 · Hilfreich 0
- Begründung: zweithöchster Relevanzrang; erklärt ohne Superlativ, was der Park ist (heimische Arten, Natur, Lernen) und was nicht; enthält die häufigste praktische Kritik deutschsprachiger Besucher.
- Einordnung: „wenige/versteckte Tiere“ häufigster Kritikgrund (§6); Sprache ~14 in den Relevanz-Top-100, 3 in den 12-Monats-Texten.
- Einblendung: Frage + Zitat + ★★★★☆ + „Google-Rezension · B. M. · September 2026“
- Voice-over (unverändert): „Kein klassischer Zoo: heimische Tiere, Artenschutz – und nicht jedes Tier zeigt sich.“
- Szene: unverändert `…_0041_D` schwarze Schwäne, ab 0:11

**Frage 3 — „Wie viel Zeit sollte man einplanen?“**
- Original (Deutsch): „Fantastischer Park! So liebevoll angelegt. Kinderfreundlich, Regional und trotzdem vielseitig. Wir haben viel zu wenig Zeit mitgebracht. Man kann mit Kindern locker 3-4 Stunden erkunden, entdecken und auch einiges lernen.“
- Kurzzitat: „Wir haben viel zu wenig Zeit mitgebracht. Man kann mit Kindern locker 3-4 Stunden erkunden, entdecken und auch einiges lernen.“ (20 Wörter)
- 5 ★ · „vor einem Monat“, besucht Oktober 2026 · Google-Rezension, J. W. · **Relevanzrang 1** · Hilfreich 0
- Begründung: die erste Rezension, die deutschsprachige Nutzer sehen; erlebter Planungsfehler statt Durchschnittswert → umsetzbarer Rat; jüngste Stimme.
- Einordnung: Dauerangaben streuen stark — mit Kindern meist 2–3 h (Einzelwerte: 2 h mit Kleinkind, 3 h mit 10- und 12-Jährigen, 3,5 h, „1 bis 4 Stunden je nach Fütterungen“), ohne Kinder bzw. bei Kritikern 30–40 min. „3–4 Stunden“ ist das obere Ende → das Voice-over nennt den typischen Wert.
- Einblendung: Frage + Zitat + ★★★★★ + „Google-Rezension · J. W. · Oktober 2026“
- Voice-over (neu): „Familien bleiben meist zwei, drei Stunden. Tipp: Die Fütterungen laufen zu festen Zeiten.“
- Szene: unverändert `…_0037_D` Otter-Tunnel, ab 0:01,5

**Frage 4 — „Und an heißen Sommertagen?“** — unverändert (§6: M., 5 ★, Juli 2026, aus dem Französischen übersetzt, 36 °C mit dreijährigem Kind). Begründung zum Behalten: konkreteste Hitze-Erfahrung; die deutschsprachigen Relevanz-Alternativen sind älter als 12 Monate (V., S. B.) oder allgemeiner (S. K. Rang 22, S. G. Rang 18).

**Frage 5 — „Ist der Eintritt sein Geld wert?“**
- Original (Deutsch, vollständig; Google beschriftet es fälschlich als Französisch): „Eintritt etwas teuer für das Gebotene, Park ist schön angelegt, für Teenager leider wenig spektakulär.“
- Kurzzitat: vollständig (15 Wörter), keine Auslassung
- 3 ★ · „vor 4 Monaten“, besucht Juli 2026 · Google-Rezension, M. F. · Relevanzrang 64 · Hilfreich 0
- Begründung: begründete, gemischte Stimme — schön, aber für das Gebotene teuer, und für ältere Kinder zu wenig; führt direkt zur Fazit-Frage „für wen lohnt es sich?“; deutsches Original, aktuell.
- Einordnung: Preis in 12 Monaten ~18 × zu hoch / ~11 × fair; wiederkehrendes Kritikmuster „schnell durch → teuer“ (I. 2★ Aug 2026, Original: « On a fait la visite en 30 min » / « 12,50€ pour ça c'est cher »; 2★ Aug 2026 „viel zu schnell vorbei“; 1★ 2022 „keine 30 min“).
- Einblendung: Frage + Zitat + ★★★☆☆ + „Google-Rezension · M. F. · Juli 2026“
- Voice-over (neu): „Beim Preis gehen die Meinungen auseinander: Wer schnell durch ist, findet 12,50 Euro zu viel.“ (Preis = offizielle Quelle, unsere Information)
- Szene: unverändert `…_0002_D` Eingangsschild

### 13.5 Vergleich alt (v2) → neu (v3)
| Frage | v2 | v3 | Begründung |
|---|---|---|---|
| 1 Alter | C. U. 4★ FR, Übersetzung | **M. G. 5★ DE**, Rang 13 | konkrete Kleinkind-Erfahrung statt Altersangabe, Original statt Übersetzung, höhere Relevanz; Teenager-Einschränkung wandert in Frage 5 |
| 2 Zoo/Naturpark | M. V. 4★ FR, Rang 237 | **B. M. 4★ DE, Rang 2** | gleiche Aussage, aber konkreter, zweithöchste Relevanz, enthält die Sprachbarriere ohne eigene Sprachkarte |
| 3 Dauer | P. S. 5★ EN | **J. W. 5★ DE, Rang 1** | erste Rezension bei Google; „zu wenig Zeit mitgebracht“ ist ein Rat, den Familien sofort umsetzen; unser bisheriges „rund zwei Stunden“ war zu knapp → Voice-over korrigiert |
| 4 Hitze | M. 5★ FR | M. 5★ FR (bleibt) | keine gleich konkrete, aktuelle deutsche Alternative |
| 5 Preis | M. R. 4★ DE, Rang 8 | **M. F. 3★ DE**, Rang 64 | nennt Grund und betroffene Gruppe statt nur „gesalzen“; kritischer, ohne polemisch zu sein; M. R. bleibt gleichwertige Alternative mit höherem Rang |

### 13.6 Offene Entscheidungen für die Freigabe
1. **Sprache im Zitat von Frage 2:** lange Variante (ca. 6,5 s Lesezeit) oder kurze ohne Sprache? Empfehlung: lang — für deutschsprachige Familien einer der häufigsten praktischen Hinweise.
2. **Frage 5:** M. F. (3★, Grund + Teenager, empfohlen) oder M. R. (4★, höherer Rang, milder)?
3. **Wasser/Pflegezustand:** wiederkehrend bei Kritikern 2026, aber widersprochen und in der Relevanzliste aktuell nicht vertreten → Empfehlung: keine Karte, kein Voice-over; erst prüfen, ob unser eigenes Material (6. September 2026) trübe Teiche zeigt.
4. Folge für die Umsetzung nach Freigabe: Zitat-Haltezeit pro Frage einstellbar machen (Frage 2 länger) — erst nach Freigabe; Remotion bleibt bis dahin unverändert.

## 14. Runde 4 — ergebnisoffene Neubewertung: Erkenntnisse statt Fragen (Inhalt v4, 2026-12-02)

Auftrag: nicht mehr von fünf festen Fragen ausgehen, sondern von dem, was die Rezensionen tatsächlich hergeben; redaktionelle Überschriften statt Besucherfragen; Feldnotiz (Variante A) weiterentwickeln. **Datengrundlage:** Runden 1–3 (alle 278 Textbewertungen der letzten 12 Monate, Relevanz-Ränge 1–100, 1–3-★-Texte aller Jahre, Google-Themen) — keine erneute Vollrecherche. **Gezielt ergänzt:** öffentliche Vornamen und Nachnamenlänge der fünf Belege (für die Namensdarstellung, §14.7). Methode jetzt verbindlich: `PRODUCTION_STANDARDS` §14.3.

### 14.1 Ergebnisoffene Analyse — was Besucher berichten
| Richtung | Wiederkehrende Erkenntnisse (Größenordnung, nur intern) |
|---|---|
| **Positiv** | Familien mit kleinen Kindern (rund die Hälfte der Texte, Relevanz-Top-100 ~48, Kleinkind/Kinderwagen ~11) · Schatten/Kühle (~40 von 278, Top-100 ~19, Google-Thema „Schattenbaum“ 44) · Nähe zu den Tieren, Störche überall (Top-100 ~16) · Fütterungen/Vorführungen als Höhepunkt (größtes Google-Thema: „darstellende Kunst“ 193, „Animation“ 125) · naturnah, liebevoll gestaltet · „schöner als erwartet“ (mehrere) |
| **Gemischt** | Preis (12 Monate ~18 zu hoch / ~11 fair; Top-100 ~12 / ~15) · Dauer (mit Kindern 2–4 h, ohne Kinder/Kritiker 30–40 min) · Essen am Kiosk (widersprüchlich) |
| **Negativ, wiederkehrend** | wenige/versteckte Tiere (häufigster Grund für schlechte Bewertungen, 12 von 43 kritischen Texten der 12 Monate) · Erklärungen und Vorführungen nur auf Französisch (Top-100 ~14, 12 Monate 3) · stehendes/trübes Wasser (bei Kritikern 2026 ~4, von vielen „gepflegt“ widersprochen) · eingestellte Wasser-Show (Wiederkehrer, v. a. 2022–2025) |
| **Einzelfälle** | Kasse früher geschlossen, eine Moderatorin, Plattform in Renovierung (2025), Getränke nur in Dosen |

### 14.2 Kandidaten-Erkenntnisse und Bewertung (1 = schwach … 3 = stark)
W Informationswert für dieses Ziel · E Entscheidungsrelevanz · Z Zielgruppe · B Belegstärke · N Neugier/Überraschung · U Unterschiedlichkeit · R Aussagekraft der Belege · M eigenes Material
| Kandidaten-Erkenntnis | W | E | Z | B | N | U | R | M | Σ | Entscheidung |
|---|---|---|---|---|---|---|---|---|---|---|
| **Heimische Tiere statt Exoten** (nicht jedes Tier zeigt sich) | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 24 | ✔ korrigiert die häufigste Fehlerwartung |
| **Am schönsten mit kleinen Kindern** | 3 | 3 | 3 | 3 | 2 | 3 | 3 | 3 | 23 | ✔ |
| **Viel Schatten, auch im Hochsommer** | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 2 | 23 | ✔ (Regen ausdrücklich nicht behauptet, §14.6) |
| **Beim Preis scheiden sich die Geister** | 3 | 3 | 3 | 3 | 2 | 3 | 3 | 2 | 22 | ✔ führt ins Fazit |
| **Mit Kindern kein Kurzbesuch** | 3 | 3 | 3 | 2 | 3 | 3 | 3 | 2 | 22 | ✔ inkl. Tipp feste Zeiten |
| Fütterungen sind der Höhepunkt (feste Zeiten) | 3 | 2 | 3 | 3 | 2 | 2 | 3 | 2 | 20 | ins Voice-over von „kein Kurzbesuch“ (gleiche Handlung: Zeit planen) |
| Erklärungen nur auf Französisch | 3 | 2 | 3 | 3 | 2 | 3 | 2 | 1 | 19 | ins Voice-over (Nutzerentscheid: keine eigene Karte) |
| Störche zum Greifen nah | 2 | 2 | 3 | 3 | 3 | 2 | 3 | 1 | 19 | Reserve — im September kaum Storch-Nahaufnahmen in unserem Material |
| Kleiner als gedacht, aber mehr drin | 2 | 2 | 2 | 2 | 3 | 1 | 2 | 2 | 16 | nein (überschneidet Kinder/Dauer, wirkt werblich) |
| Trübes Wasser / Pflegezustand | 2 | 2 | 2 | 2 | 1 | 3 | 2 | 1 | 15 | nein (widersprochen, aktuell nicht in der Relevanzliste) — offen §13.6 |
| Wasser-Show eingestellt, „früher besser“ | 1 | 1 | 1 | 2 | 1 | 2 | 2 | 1 | 11 | nein (betrifft nur Wiederkehrer, veraltet) |

### 14.3 Die fünf Erkenntnisse und Belege (Reihenfolge im Video)
Dramaturgie: stärkstes Lob → Erwartung richtigstellen → Komfort → Zeit (Brücke) → Preis (hängt an der Zeit) → Fazit. Sterne 5 · 4 · 5 · 5 · 3.

| # | Überschrift | Kennzeichnung (Beleglage) | Beleg (Original, eigene Kürzung) | ★ / Monat / Quelle / Relevanz | Voice-over (Entwurf) | Szene · Karte |
|---|---|---|---|---|---|---|
| 1 | **Am schönsten mit kleinen Kindern** | *Oft gelobt* — häufigstes Lob, viele unabhängige Stimmen | „Super mit Kleinkind … Trotzdem nicht zu riesig und auch für kleine Füße gut schaffbar.“ (DE) | 5 ★ · Juni 2026 · M. G. · Rang 13 | „Am häufigsten loben ihn Familien mit kleinen Kindern: Spielplätze, Mitmachstationen, Picknickplätze.“ | `0052` Trittsteine · rechts |
| 2 | **Heimische Tiere statt Exoten** | *Gut zu wissen* — Erwartung; „wenige Tiere“ häufigster Kritikgrund | „Obwohl dieser an sich nur ‚heimische‘ Tiere … beheimatet, ist dieser sehr schön in die Natur eingebettet …“ (DE) | 4 ★ · September 2026 · B. M. · Rang 2 | „Kein klassischer Zoo: Hier geht es um Artenschutz – und nicht jedes Tier lässt sich blicken.“ | `0041` Schwäne · links (Schwäne bleiben frei) |
| 3 | **Viel Schatten, auch im Hochsommer** | *Oft gelobt* — konsistentestes Praxis-Lob | „Wir waren bei 36 Grad mit einem dreijährigen Kind dort und haben nicht unter der Hitze gelitten.“ (eigene Übersetzung aus dem Französischen) | 5 ★ · Juli 2026 · M. · fremdsprachig, nicht in der dt. Relevanzliste | „Bäume, Bachläufe und Sprühnebel kühlen – wie es bei Regen ist, berichten dagegen kaum Besucher.“ | `0042` Bach im Schatten · rechts |
| 4 | **Mit Kindern kein Kurzbesuch** | *Besuchertipp* — mehrfach „mehr Zeit“, „Zeiten beachten“, „Fütterung verpasst“ | „Wir haben viel zu wenig Zeit mitgebracht. Man kann mit Kindern locker 3-4 Stunden erkunden, entdecken und auch einiges lernen.“ (DE) | 5 ★ · Oktober 2026 · J. W. · **Rang 1** | „Fütterungen und Vorführungen laufen zu festen Zeiten – erklärt wird allerdings nur auf Französisch.“ | `0037` Otter-Tunnel · links (Otter bleibt frei) |
| 5 | **Beim Preis scheiden sich die Geister** | *Geteilte Meinungen* — beide Seiten zahlreich | „Eintritt etwas teuer für das Gebotene, Park ist schön angelegt, für Teenager leider wenig spektakulär.“ (DE, vollständig) | 3 ★ · Juli 2026 · M. F. · Rang 64 | „Zwölf fünfzig pro Erwachsenem: Wer schnell durch ist, findet das eher zu viel.“ (Preis = offizielle Quelle) | `0002` Eingangsschild · rechts (Schild bleibt frei) |

**Hinweis 2026-12-03:** Die aufzunehmenden Review-Check-Texte stehen jetzt gekürzt als RV0–RV5 in `NARRATION.md` (auf die Abschnittsfenster des exportierten Overlays abgestimmt); die Entwürfe hier bleiben als Herleitung.

Intro-Voice-over: „Lohnt sich der Ausflug? Wir haben Hunderte Google-Rezensionen gelesen – das Wichtigste in fünf Punkten.“ (belegt: 278 + 100 + 128 gelesene Texte). Übergang ins Fazit: „Und wie war es bei uns?“ — danach euer Fazit (Platzhalter, §11).

**Datenlage im Voice-over beachtet:** „3–4 Stunden“ steht nur als Einzelstimme auf der Karte, nie als „die meisten“; „nicht jedes Tier lässt sich blicken“ und „nur auf Französisch“ sind Muster; Regen wird ausdrücklich nicht positiv behauptet.

**Werbe-Test:** bestanden — sichtbar sind: keine Exoten/nicht jedes Tier, nur Französisch, teuer für das Gebotene, für Teenager zu wenig, Regen unklar. Keine pauschale 1-★-Karte (deren Kern steckt in 2 und 5).

**Reserven:** L. E. 5★ Okt 2026, Rang 3 („Leider sind alle Tafeln und die Vorführungen auf Französisch, so dass diese für unsere Kinder nicht so spannend waren. Das Highlight war die Fütterung der Otter.“) — Alternative zu 4, wenn Sprache sichtbar statt gesprochen sein soll · M. R. 4★ Rang 8 (Preis, milder) · I. 2★ Aug 2026 („in 30 Minuten durch … teuer“) · S. K. 5★ Rang 22 (Schatten, deutsch) · Störche-Nähe („diebischer Storch“, 5★ Aug 2026).

### 14.4 Vergleich bisheriges ↔ neues Konzept
| | v2/v3 (Fragen) | v4 (Erkenntnisse) |
|---|---|---|
| Ausgangspunkt | fünf Fragen, dann passende Rezension | Rezensionen → Erkenntnisse → bester Beleg |
| Text über der Karte | Besucherfrage | redaktionelle Überschrift (Frage bleibt als Option) |
| Wetter | „Und an heißen Sommertagen?“ | „Viel Schatten, auch im Hochsommer“ + Voice-over: Kühle belegt, Regen kaum |
| Dauer | „Wie viel Zeit …?“ + Durchschnittswert | „Mit Kindern kein Kurzbesuch“ + Tipp feste Zeiten |
| Sprache | eigene Karte gestrichen / im Zitat (v3) | im Voice-over von 4 (belegt, ohne Karte) |
| Reihenfolge | Alter, Zoo, Dauer, Hitze, Preis | Kinder, Tiere, Schatten, Zeit, Preis (Zeit → Preis als Brücke) |
| Kennzeichnung | — | optional je Karte (belegt) |
| Belege | v3: M. G., B. M., J. W., Maxime, M. F. | gleiche Belege (sie tragen auch die neuen Erkenntnisse); B. M. kürzer (Sprache wandert ins Voice-over) |

### 14.5 Wetter und Besuchskomfort (differenziert)
| Aspekt | Beleglage | Verwendung |
|---|---|---|
| Schatten | stark (~40 Texte, Google-Thema 44, auch 1★ räumt Kühle ein) | Überschrift 3 |
| Hitze | stark (alle ausdrücklichen Erwähnungen positiv, 36 °C mit Kleinkind) | Beleg 3 |
| Kühlung durch Wasser/Sprühnebel | mehrfach (Nebelbogen 2025, Sprühnebel 2026, Bachläufe) | Voice-over 3 |
| Regen / wechselhaft | schwach (3 positive Erwähnungen; „bei trockenem Wetter machen“ 2024; „Wege bei Regen nicht“ 2019) | nur als „kaum Erfahrungen“ |
| Unterstellmöglichkeiten, überdachte Bereiche | kaum erwähnt (eine überdachte Rutsche) | nicht behauptet |
| Wege | kinderwagen-/rollatortauglich mehrfach + offizielle FAQ | nicht nötig (Erkenntnis 1 deckt „kleine Füße“) |
| Sitzplätze im Schatten | mehrfach | — |
| Tieraktivität | Tiere bei Hitze/Mittag teils versteckt/schlafend (einzelne) | im „nicht jedes Tier lässt sich blicken“ enthalten |
| Saison | Jungstörche Frühjahr/Sommer, im Oktober keine; Winterpause | Reserve / Fazit-Frage 6 |

### 14.6 Gestaltung Entwurf v2 (Feldnotiz) — umgesetzt, nicht freigegeben
Studio: `http://localhost:3000/ReviewCheck-NaturOparC` (v2) · Referenz `…-EntwurfV1` (v1 pixelgleich) · `…-Kino`, `…-Glas` (Referenz, nicht weiterentwickelt). Preset `REVIEW_CHECK_ENTWURF_V2` in `src/review-check/presets.ts`. Änderungen: Überschriften, Karte +18 % (`kartenSkalierung` 1,18), Sterne +50 % in Gold mit sichtbaren Konturen, Kennzeichnung, Verfasser „Vorname + Maske“, Quelle als eigene ruhige Zeile, Hintergrund-Unschärfe 5 → 1,5 px und Abdunklung 0,62 → 0,5, Segment-Fortschritt, Haltezeit pro Abschnitt (automatisch, 18 Zeichen/s) → Gesamtdauer 57,2 s (vorher 48,5 s).

### 14.7 Verfassernamen — Prüfung und Umsetzung
- Wunsch: echter öffentlicher Name, sichtbar anonymisiert. **Vollständige Unschärfe** erfüllt die Urheberangabe nach Art. 25 Abs. 2 URG nicht (nennt die Quelle den Urheber, ist er anzugeben) → nicht als Standard.
- **Umsetzung (Standard):** Vorname lesbar + Nachname als **weichgezeichnete Maske gleicher Länge** — der echte Nachname wird nie gerendert (weichgezeichneter echter Text lässt sich teils rekonstruieren) und nie gespeichert; `review-check.json` enthält nur Vorname + Zeichenzahl. Zusätzlich Quellenzeile in der YouTube-Beschreibung mit „Vorname Initial“. Keine erfundenen Namen; einwortige Anzeigenamen (Maxime) erscheinen wie bei Google.
- Alternativen im Inspector (`layout.nameModus`): Vorname + Initial (vollständigste sichtbare Urheberangabe), Initialen, ganz weichgezeichnet, aus. Keine Rechtsberatung.

### 14.8 Offene gestalterische Entscheidungen (Hypothesen, im Studio zu prüfen)
1. Sterne +50 % / Gold `#C8921A` / Konturen — schneller erfassbar, aber zu dominant?
2. Karte +18 % — passt das Verhältnis zur Überschrift und zum Motiv?
3. Kennzeichnung auf der Karte — hilfreich oder zu viel Text? (abschaltbar)
4. Namensdarstellung — „Vorname + Maske“ oder „Vorname + Initial“?
5. Hintergrund-Unschärfe 1,5 px / Abdunklung 0,5 — Lesbarkeit auf hellem Himmel (Abschnitt 5) prüfen.
6. Segment-Fortschritt statt „02 / 05“ — orientierend genug, ohne App-Anmutung?
7. Lesetempo 18 Zeichen/s → 57 s gesamt; bei 20 Zeichen/s ca. 54 s. Nach der Voice-over-Aufnahme `voiceOverDauer` je Abschnitt eintragen.
8. Überschrift zuerst (1,3 s), dann Karte — Rhythmus im Studio prüfen.

### 14.9 Verbleibende Recherchegrenzen (zusätzlich zu §10)
- Größenordnungen beruhen teils auf Google-Übersetzungen; Belegstärke-Einschätzungen sind redaktionell, nicht statistisch.
- Relevanzrang nur für die deutsche Oberfläche erhoben.
- Regen, Unterstellmöglichkeiten und Pflegezustand bleiben unklar; nicht im Video behauptet.

### 14.10 Entwurf v3 — kürzere Haltezeiten, Export vorbereitet (2026-12-02)
Nutzer: Entwurf gefällt grundsätzlich; jede Rezension standardmäßig 1 s (30 Frames) kürzer, Animationen unverändert, sonst keine Gestaltungsänderung. Umsetzung: `timing.haltezeitKorrektur` = −1 im neuen Preset `REVIEW_CHECK_ENTWURF_V3` (Studio `ReviewCheck-NaturOparC`); v2 bleibt als `…-EntwurfV2` zum Vergleich (pixelgleich geprüft), eigene Haltezeit pro Abschnitt weiterhin im Inspector. **Gesamtdauer automatisch: 52,2 s** (v2: 57,2 s).

| Abschnitt | Zeichen | Haltezeit v2 → v3 | Lesefenster v3 | Lesetempo v3 |
|---|---|---|---|---|
| 1 Kinder | 86 | 6,2 → 5,2 s | 4,4 s | 19,4 Z/s |
| 2 Heimische Tiere | 106 | 7,3 → 6,3 s | 5,5 s | 19,1 Z/s |
| 3 Schatten | 96 | 6,7 → 5,7 s | 5,0 s | 19,3 Z/s |
| 4 Kein Kurzbesuch | 126 | 8,4 → 7,4 s | 6,7 s | 18,9 Z/s |
| 5 Preis | 102 | 7,1 → 6,1 s | 5,3 s | 19,2 Z/s |

Lesefenster = Haltezeit − ca. 0,75 s (Zitat einblenden, Ausblendung). Alle unter 20 Z/s (übliche Obergrenze für Untertitel), aber knapper als v2 (~16 Z/s); dazu kommt der Überschrift-Vorlauf von 1,3 s. Falls ein Zitat im Studio zu kurz wirkt: nur diesen Abschnitt über `dauer` verlängern.

**Export vorbereitet, nicht ausgeführt:** `scripts/review-check/export.py` (`mp4` deckend mit Footage 4K · `alpha` transparentes Overlay ProRes 4444 · `alpha-test` · `check`). **Alpha-Test gerendert** (nur Abschnitt 1, Frames 150–364): `out/naturoparc/review-check/ReviewCheck-NaturOparC-Transparent_alpha-test.mov` (gelöscht 2026-12-03) — ProRes 4444 (Profil 4), `yuva444p12le`, 1920×1080, 30 fps, 7,17 s, ohne Ton, 642 MB; Alpha 0…255, Bild 120: 18 % deckend (Karte, Überschrift), 82 % weich (Schatten, Abdunklung, Vignette). Keine Farbraum-Kennzeichnung im ProRes. In CapCut zu prüfen: Hintergrund durchsichtig, Kartenkanten sauber, Schatten und Abdunklung ohne Rand/Stufen, Namensmaske weich, Kartenfarbe wie im Studio.

### 14.11 Entwurf v4 — transparent, ohne Fazit, modular exportierbar (2026-12-02)
Nutzer: Fazit vollständig entfernen; nur noch die transparente Version (Footage, Hintergrundeffekte, Voice-over, Musik, Abmischung in CapCut); Exporte optimieren; modular exportieren; Timing und Gestaltung unverändert.
- **Fazit entfernt** — in der Komposition, nicht nur im Inhalt: `review-check.json` ohne `fazit`, die Zeitachse rechnet ohne Fazit; Ende = Ausblendung der letzten Rezension. Nur die Referenzen v1–v3 zeigen den alten Platzhalter.
- **Transparent:** Preset `REVIEW_CHECK_ENTWURF_V4` (= v3 + `hintergrund.modus` „transparent“): kein Footage, keine Farbkorrektur, keine Unschärfe, kein Abdunklungsverlauf, keine Vignette. Geprüft: außerhalb von Karte, Überschrift, Fortschritt und Intro-Text Alpha exakt 0.
- **Dauer (Studio `ReviewCheck-NaturOparC`): 1270 Frames = 42,33 s** (v3 mit Fazit: 52,17 s).

| Teil | im Gesamtablauf | als Modul (inkl. sauberer Ausblendung) |
|---|---|---|
| Intro | 0–149 (5,00 s; Abschnitt 1 blendet ab Frame 150 über) | 155 Frames = 5,17 s |
| 1 Am schönsten mit kleinen Kindern | 150–343 (194 Frames = 6,47 s) | 199 = 6,63 s |
| 2 Heimische Tiere statt Exoten | 344–571 (228 = 7,60 s) | 233 = 7,77 s |
| 3 Viel Schatten, auch im Hochsommer | 572–782 (211 = 7,03 s) | 216 = 7,20 s |
| 4 Mit Kindern kein Kurzbesuch | 783–1043 (261 = 8,70 s) | 266 = 8,87 s |
| 5 Beim Preis scheiden sich die Geister | 1044–1269 (221 + 5 Frames Ausblendung = 7,53 s) | 226 = 7,53 s |

- **Szenen aus §14.3** sind nur noch Vorschläge für den Schnitt in CapCut.
- **Export:** siehe `docs/REMOTION_LIBRARY.md` (Formatvergleich) und `scripts/review-check/export.py`; Testdateien: `out/naturoparc/review-check/naturoparc-review-check_00-intro_1080p.mov`, `…_01-am-schoensten-mit-kleinen-kindern_1080p.mov` (ProRes 4444, 8-Bit-Alpha, bt709) und `…/vergleich/…_1080p_vp9.webm`. CapCut-Test mit ProRes bestanden; Testdateien gelöscht 2026-12-03, finale Dateien §14.12.
- **Hinweis Lesbarkeit:** Ohne die frühere Abdunklung hängt die Lesbarkeit der weißen Überschrift auf hellem Footage vom Textschatten ab — in CapCut ggf. Clip abdunkeln oder dunkler wählen (gestalterische Frage für die Freigabe).

### 14.12 Finaler Export (2026-12-02)
Nutzer: Transparenz des ProRes-4444-Tests in CapCut einwandfrei → finaler Export ohne Gestaltungsänderung, ohne Fazit, ohne Entwurfskennzeichnung.
Befehl: `python3 scripts/review-check/export.py render ReviewCheck-NaturOparC --teile alle --aufloesung 2160 --final` → `out/naturoparc/review-check/final/` (nicht in Git).

| Datei | Inhalt | Frames | Dauer | Größe |
|---|---|---|---|---|
| `naturoparc-review-check_gesamt_2160p.mov` | gesamter Review Check | 1270 | 42,33 s | 1.905,5 MB |
| `naturoparc-review-check_00-intro_2160p.mov` | Intro | 155 | 5,17 s | 81,7 MB |
| `naturoparc-review-check_01-am-schoensten-mit-kleinen-kindern_2160p.mov` | Am schönsten mit kleinen Kindern | 199 | 6,63 s | 295,4 MB |
| `naturoparc-review-check_02-heimische-tiere-statt-exoten_2160p.mov` | Heimische Tiere statt Exoten | 233 | 7,77 s | 359,7 MB |
| `naturoparc-review-check_03-viel-schatten-auch-im-hochsommer_2160p.mov` | Viel Schatten, auch im Hochsommer | 216 | 7,20 s | 339,4 MB |
| `naturoparc-review-check_04-mit-kindern-kein-kurzbesuch_2160p.mov` | Mit Kindern kein Kurzbesuch | 266 | 8,87 s | 466,3 MB |
| `naturoparc-review-check_05-beim-preis-scheiden-sich-die-geister_2160p.mov` | Beim Preis scheiden sich die Geister | 226 | 7,53 s | 366,1 MB |

**Technische Prüfung (alle 7 bestanden):** ProRes 4444 (Profil 4) · 3840 × 2160 · 30 fps · `yuva444p12le` mit Alpha (8-Bit-Alpha-Kodierung) · Rec.-709-Kennzeichnung · nur Videospur · Frames = Kompositionsdauer · erstes und letztes Bild vollständig transparent · Bildmitte mit sichtbarer Grafik. Abschnitt 1, Bild 100 gegen das 4K-PNG der Komposition: PSNR 53,9 dB, max. Farbabweichung 10/255, max. Alpha-Abweichung 2/255, außerhalb der Grafik Alpha 0. Wiedergabe und Wirkung in CapCut beurteilt der Nutzer.
