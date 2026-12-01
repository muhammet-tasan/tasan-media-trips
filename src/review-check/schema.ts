import { z } from 'zod';

/**
 * TASAN Review Check — props schema (Studio Inspector).
 * Groups: inhalt (video-specific content, filled from src/<slug>/review-check.json) · layout · hintergrund · stil · timing · ton.
 * Format and editorial rules: docs/PRODUCTION_STANDARDS.md §14. Status: ENTWURF v1 (not approved).
 */
const hex = z.string().regex(/^#([0-9a-fA-F]{6})$/, 'Farbe als #RRGGBB');

export const frageSchema = z.object({
	frage: z.string().describe('Besucherfrage (kurz, eine Zeile, ca. 3–7 Wörter)'),
	erkenntnis: z.string().describe('Optionaler Erkenntnistext unter der Frage (leer = ausgeblendet)'),
	zitat: z.string().describe('Kurzes wörtliches Zitat bzw. gekennzeichnete Übersetzung (Auslassungen mit …)'),
	sterne: z.number().int().min(1).max(5).step(1).describe('Sterne der zitierten Rezension'),
	autor: z.string().describe('Verfasser als Initialen (oder leer) – keine vollen Namen'),
	datum: z.string().describe('Monat Jahr der Rezension (leer = ausgeblendet)'),
	uebersetzung: z.string().describe('z. B. „aus dem Französischen übersetzt“ (leer = Originalzitat)'),
	hintergrund: z.string().describe('Hintergrunddatei unter public/ (Video .mp4 oder Bild .jpg/.png)'),
	hintergrundStart: z.number().min(0).max(60).step(0.1).describe('Startposition im Hintergrundvideo (Sekunden)'),
});

export const reviewCheckSchema = z.object({
	entwurfsHinweis: z.boolean().describe('Kennzeichnung „ENTWURF“ oben rechts (vor dem Export ausschalten)'),
	inhalt: z.object({
		ziel: z.string().describe('Name des Ausflugsziels'),
		ort: z.string().describe('Ort / Region (Unterzeile im Intro)'),
		titel: z.string().describe('Titel des Formats (nach „TASAN ·“)'),
		bewertung: z.number().min(1).max(5).step(0.1).describe('Google-Gesamtbewertung'),
		anzahlBewertungen: z.number().int().min(0).max(1000000).step(1).describe('Anzahl der Google-Bewertungen'),
		stand: z.string().describe('Erhebungsdatum, z. B. „Stand: 1. Dezember 2026“'),
		quelle: z.string().describe('Quellenbezeichnung im Intro, z. B. „Google-Bewertungen“'),
		quelleKarte: z.string().describe('Quellenangabe auf jeder Rezensionskarte, z. B. „Google-Rezension“'),
		anzahlFragen: z.number().int().min(1).max(7).step(1).describe('Wie viele der Fragen gezeigt werden (in Reihenfolge)'),
		fragen: z.array(frageSchema).describe('Besucherfragen mit je einer Rezension'),
		fazit: z.object({
			kennung: z.string().describe('Kennung, z. B. „Unser Fazit“'),
			text: z.string().describe('Persönliches Fazit (nur bestätigte eigene Erfahrung!)'),
			empfehlung: z.string().describe('Optionale kurze Empfehlung / Einschränkung (leer = aus)'),
			platzhalter: z.boolean().describe('Fazit als Platzhalter kennzeichnen (orangefarbener Rahmen)'),
			hintergrund: z.string().describe('Hintergrunddatei für das Fazit'),
			hintergrundStart: z.number().min(0).max(60).step(0.1).describe('Startposition (Sekunden)'),
		}),
		introHintergrund: z.string().describe('Hintergrunddatei für das Intro'),
		introHintergrundStart: z.number().min(0).max(60).step(0.1).describe('Startposition (Sekunden)'),
	}),
	layout: z.object({
		variante: z.enum(['auto', 'gross', 'kompakt']).describe('Kartenlayout: auto = nach Zitatlänge (kurz → gross, lang → kompakt)'),
		kartenSeite: z.enum(['wechselnd', 'rechts', 'links']).describe('Seite der Rezension; Frage steht gegenüber'),
		fragePosition: z.enum(['unten', 'oben']).describe('Vertikale Position der Frage'),
		kartenHoehe: z.number().min(0.15).max(0.6).step(0.01).describe('Vertikale Position der Karte (Anteil der Bildhöhe, Oberkante)'),
		kartenBreite: z.number().min(0.26).max(0.55).step(0.01).describe('Kartenbreite (Anteil der Bildbreite, Layout gross; kompakt = +0,06)'),
		innenabstand: z.number().int().min(16).max(80).step(2).describe('Innenabstand der Karte (px bei 1080p)'),
		abstand: z.number().int().min(4).max(40).step(1).describe('Abstand Sterne / Zitat / Quelle (px)'),
		textAusrichtung: z.enum(['links', 'zentriert']).describe('Ausrichtung des Kartentexts'),
		frageGroesse: z.number().int().min(40).max(110).step(1).describe('Schriftgrösse Frage (px)'),
		zitatGroesse: z.number().int().min(28).max(64).step(1).describe('Schriftgrösse Zitat, Layout gross (kompakt = ×0,82)'),
		zeilenabstand: z.number().min(1).max(1.6).step(0.02).describe('Zeilenabstand Zitat'),
		kartenRadius: z.number().int().min(0).max(40).step(1).describe('Eckenradius der Karte (px)'),
		sterneGroesse: z.number().int().min(14).max(48).step(1).describe('Grösse der Sterne (px)'),
		quelleGroesse: z.number().int().min(12).max(28).step(1).describe('Schriftgrösse Quellenangabe (px)'),
		safeArea: z.number().min(0.04).max(0.14).step(0.005).describe('Sicherheitsrand links/rechts (Anteil der Breite)'),
		safeAreaUnten: z.number().min(0.05).max(0.2).step(0.005).describe('Sicherheitsrand unten (Anteil der Höhe)'),
		fortschritt: z.boolean().describe('Fortschrittsanzeige „02 / 05“ mit Strichen'),
		erkenntnisZeigen: z.boolean().describe('Erkenntnistext unter der Frage einblenden (aus = Voice-over trägt die Erkenntnis; nicht doppelt lesen + hören)'),
	}),
	hintergrund: z.object({
		modus: z.enum(['video', 'bild', 'farbe']).describe('Hintergrund: eigenes Video, Bild oder Farbfläche'),
		helligkeit: z.number().min(0.4).max(1.3).step(0.01).describe('Helligkeit des Hintergrunds'),
		saettigung: z.number().min(0).max(1.4).step(0.01).describe('Farbsättigung des Hintergrunds'),
		abdunklung: z.number().min(0).max(1).step(0.01).describe('Lesbarkeits-Verlauf hinter Text (0 = aus)'),
		unschaerfe: z.number().min(0).max(20).step(0.5).describe('Fokuszug: Unschärfe, sobald die Rezension erscheint (px)'),
		zoom: z.number().min(1).max(1.4).step(0.01).describe('Grundzoom des Hintergrunds'),
		bewegung: z.number().min(0).max(0.15).step(0.005).describe('Langsamer Push-in pro Abschnitt (zusätzlicher Zoom)'),
		vignette: z.number().min(0).max(1).step(0.01).describe('Vignette (0 = aus)'),
	}),
	stil: z.object({
		variante: z.enum(['feldnotiz', 'kino', 'glas']).describe('Gestaltungsrichtung: Feldnotiz (Papier-Notiz) · Kino (ohne Karte, Letterbox) · Glas (Milchglas-Tafel)'),
		farbModus: z.enum(['auto', 'manuell']).describe('auto = Farben der Variante; manuell = Farben unten'),
		akzent: hex.describe('Akzentfarbe (manuell)'),
		text: hex.describe('Textfarbe über dem Video (manuell)'),
		flaeche: hex.describe('Hintergrundfarbe / Farbfläche (manuell)'),
		karte: hex.describe('Kartenfarbe (manuell)'),
		kartenText: hex.describe('Textfarbe auf der Karte (manuell)'),
		sterne: hex.describe('Sternefarbe (manuell)'),
		kartenOpazitaet: z.number().min(0).max(1).step(0.01).describe('Deckkraft der Karte (manuell)'),
		rahmen: z.number().min(0).max(4).step(0.5).describe('Rahmenstärke der Karte (px, manuell)'),
		schatten: z.number().min(0).max(1).step(0.05).describe('Schattenintensität der Karte'),
		neigung: z.number().min(0).max(4).step(0.1).describe('Neigung der Karte in Grad (Feldnotiz, abwechselnd)'),
		zitatSchrift: z.enum(['serif', 'sans']).describe('Zitatschrift: Serif = Stimme der Besucher (Newsreader), Sans = Inter'),
	}),
	timing: z.object({
		intro: z.number().min(2).max(8).step(0.1).describe('Dauer Intro (s)'),
		frage: z.number().min(0.6).max(4).step(0.1).describe('Frage allein sichtbar, bevor die Rezension erscheint (s)'),
		rezension: z.number().min(2).max(10).step(0.1).describe('Rezension sichtbar (Haltezeit inkl. Einblendung, s)'),
		uebergang: z.number().min(0.3).max(1.5).step(0.05).describe('Übergang zwischen Abschnitten (Fokuswechsel, s)'),
		fazit: z.number().min(4).max(16).step(0.1).describe('Dauer persönliches Fazit (s)'),
		ausblenden: z.number().min(0).max(2).step(0.1).describe('Abblende am Ende (s, 0 = aus)'),
		geschwindigkeit: z.number().min(0.5).max(2).step(0.05).describe('Tempo aller Ein-/Ausblendungen (1 = Standard, 2 = doppelt so schnell)'),
		versatz: z.number().int().min(0).max(10).step(1).describe('Versatz zwischen Elementen / Wörtern (Frames)'),
		distanz: z.number().int().min(0).max(160).step(2).describe('Bewegungsdistanz beim Erscheinen (px)'),
		skalierung: z.number().min(0).max(0.15).step(0.005).describe('Skalierung beim Erscheinen der Karte (0 = keine)'),
		daempfung: z.number().min(8).max(200).step(1).describe('Feder-Dämpfung der Karte (hoch = ruhig, niedrig = federnd)'),
		tiefe: z.number().min(0).max(1).step(0.05).describe('Räumliche Tiefe: Parallaxe Karte ↔ Hintergrund + 3D-Neigung'),
		bewegungsunschaerfe: z.number().min(0).max(1).step(0.05).describe('Bewegungsunschärfe bei schnellen Bewegungen (0 = aus)'),
	}),
	ton: z.object({
		aktiv: z.boolean().describe('Ton an/aus (Vorbereitung; finales Sounddesign folgt in Phase 6)'),
		introSound: z.string().describe('Datei unter public/ für den Intro-Akzent (leer = aus)'),
		uebergangSound: z.string().describe('Datei für Übergänge (leer = aus)'),
		sfxLautstaerke: z.number().min(0).max(1).step(0.01).describe('Lautstärke Effekte'),
		musik: z.string().describe('Hintergrundmusik (leer = aus; im Normalfall in CapCut)'),
		musikLautstaerke: z.number().min(0).max(1).step(0.01).describe('Lautstärke Musik'),
		voiceOver: z.string().describe('Voice-over-Vorschau (leer = aus; final in CapCut)'),
		voiceOverLautstaerke: z.number().min(0).max(1).step(0.01).describe('Lautstärke Voice-over'),
	}),
});

export type ReviewCheckProps = z.infer<typeof reviewCheckSchema>;
export type Frage = z.infer<typeof frageSchema>;
