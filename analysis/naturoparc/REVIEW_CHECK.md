# NaturOparC — TASAN Review Check (Version 2, Stand 2026-12-02)

Methode: `docs/PRODUCTION_STANDARDS.md` §14 · Ablauf: `/my-review-check` · Besucheranalyse: `TRIP_INFO.md`.
**Status: Inhalt v2 + Remotion-Entwurf v1 zur gemeinsamen inhaltlichen und visuellen Freigabe.** Fazit = Platzhalter (Fragen in §11).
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
Studio: `http://localhost:3000/ReviewCheck-NaturOparC` (Varianten `…-Kino`, `…-Glas`), Ordner „Review-Check-Entwurf“. Komponente `src/review-check/` (generisch), Inhalt `src/naturoparc/review-check.json`, Hintergründe `python3 scripts/review-check/make-proxies.py naturoparc`. Status: ENTWURF v1, nicht freigegeben.
