import { z } from 'zod';

/**
 * TASAN thumbnail scene — props schema (Studio Inspector).
 * A thumbnail is a free stack of layers (photo, cutout, fill, text, ring, line, arrow, grain) — no fixed template:
 * every video composes its own layout in src/<slug>/thumbnails.json. Rules: docs/PRODUCTION_STANDARDS.md §18.
 * Coordinates are fractions of the canvas (0..1, canvas 3840x2160); sizes in px at 3840 width.
 * Photos only from our own footage/photos (scripts/thumbnail/frames.py → public/_thumbnail/<slug>/).
 */
const hex = z.string().regex(/^#([0-9a-fA-F]{6})$/, 'Farbe als #RRGGBB');
const frac = z.number().min(-1).max(2).step(0.005);

export const gradeSchema = z.object({
	helligkeit: z.number().min(0.5).max(1.5).step(0.01).describe('CSS brightness'),
	kontrast: z.number().min(0.5).max(1.5).step(0.01),
	saettigung: z.number().min(0).max(1.6).step(0.01),
	waerme: z.number().min(-0.3).max(0.3).step(0.01).describe('warm (+) / kühl (−) Tönung, soft-light'),
	abwedeln: z.number().min(0).max(0.6).step(0.01).describe('Nachbelichten (burn) zum Rand hin, 0 = aus — klassische Bildbearbeitung, kein Glow'),
	abwedelnX: frac.describe('Zentrum des hellen Bereichs (Bild-Box-Anteil)'),
	abwedelnY: frac,
});

export const pinSchema = z.object({
	x: frac.describe('Position im Originalbild (0..1)'),
	y: frac,
	label: z.string(),
	dx: z.number().step(1).describe('Versatz der Beschriftung in px'),
	dy: z.number().step(1),
});

const photo = z.object({
	type: z.literal('photo'),
	src: z.string().describe('Pfad unter public/, z. B. _thumbnail/naturoparc/sturgeon-f.png'),
	x: frac, y: frac, w: frac, h: frac,
	fokusX: frac.describe('Bildpunkt (0..1 im Originalbild), der auf den Anker gelegt wird'),
	fokusY: frac,
	ankerX: frac.describe('Wo der Fokuspunkt in der Box liegen soll (0..1)'),
	ankerY: frac,
	zoom: z.number().min(1).max(4).step(0.01),
	spiegeln: z.boolean(),
	form: z.enum(['rechteck', 'kreis']),
	radius: z.number().min(0).max(400).step(1).describe('Eckenradius px (rechteck)'),
	grade: gradeSchema,
	pins: z.array(pinSchema).describe('Anmerkungen am Motiv (bewegen sich mit dem Ausschnitt)'),
	pinFarbe: hex,
	pinGroesse: z.number().min(20).max(300).step(1),
	pinStil: z.enum(['ring', 'ticket']).describe('ring = dünner Kreis, ticket = gefüllte Nummernmarke'),
	imgW: z.number().int(), imgH: z.number().int(),
	unschaerfe: z.number().min(0).max(60).step(0.5).describe('Tiefenunschärfe px (Hintergrundplatte)'),
	drehung: z.number().min(-45).max(45).step(0.5),
	rand: z.number().min(0).max(60).step(1).describe('Rahmen px (Fenster/Panel)'),
	randFarbe: hex,
	schatten: z.number().min(0).max(1).step(0.01).describe('Schlagschatten des Panels'),
});

/** Freigestelltes Motiv (scripts/thumbnail/cutout.py → public/_thumbnail/<slug>/cut-*.png), frei platziert. */
const cutout = z.object({
	type: z.literal('cutout'),
	src: z.string(),
	cx: frac.describe('Mittelpunkt X (Leinwand 0..1)'),
	cy: frac,
	breite: z.number().min(50).max(9000).step(1).describe('Breite px bei 3840'),
	drehung: z.number().min(-180).max(180).step(0.5),
	spiegeln: z.boolean(),
	grade: gradeSchema,
	schatten: z.number().min(0).max(1).step(0.01).describe('weicher Schlagschatten (Tiefe)'),
	schattenBlur: z.number().min(0).max(300).step(1),
	schattenX: z.number().min(-300).max(300).step(1),
	schattenY: z.number().min(-300).max(300).step(1),
	rand: z.number().min(0).max(40).step(1).describe('Freisteller-Kontur px (0 = aus)'),
	randFarbe: hex,
});

const fill = z.object({
	type: z.literal('fill'),
	x: frac, y: frac, w: frac, h: frac,
	farbe: hex,
	deckkraft: z.number().min(0).max(1).step(0.01),
	papier: z.boolean().describe('feine Papierstruktur'),
	verlauf: z.string().describe('optional CSS-Hintergrund (Verlauf) statt Farbe'),
	mischung: z.enum(['normal', 'multiply', 'screen', 'overlay', 'soft-light']),
});

const text = z.object({
	type: z.literal('text'),
	text: z.string().describe('Zeilenumbruch mit \\n'),
	x: frac, y: frac, w: frac,
	ausrichtung: z.enum(['left', 'center', 'right']),
	schrift: z.enum(['serif', 'sans', 'mono', 'display', 'grotesk']),
	gewicht: z.number().int().min(100).max(900).step(100),
	kursiv: z.boolean(),
	groesse: z.number().min(20).max(900).step(1),
	zeilenhoehe: z.number().min(0.6).max(2).step(0.01),
	laufweite: z.number().min(-0.1).max(0.5).step(0.005).describe('em'),
	versal: z.boolean(),
	farbe: hex,
	akzentFarbe: hex.describe('Farbe für [eckige Klammern] im Text'),
	schatten: z.number().min(0).max(1).step(0.01).describe('weicher Schatten hinter der Schrift'),
	kontur: z.number().min(0).max(60).step(1).describe('Schriftkontur px'),
	konturFarbe: hex,
	hartSchatten: z.number().min(0).max(80).step(1).describe('versetzter harter Schatten px (Tiefe)'),
	hartFarbe: hex,
	drehung: z.number().min(-30).max(30).step(0.5),
	box: z.string().describe('Hintergrund-Box (#RRGGBB), leer = keine'),
	boxPadding: z.number().min(0).max(200).step(1),
	boxRadius: z.number().min(0).max(200).step(1),
	zipfel: z.number().min(-1).max(1).step(0.01).describe('Sprechblasen-Zipfel: Position unten (0..1), -1 = keiner'),
	zipfelRichtung: z.number().min(-1).max(1).step(0.05).describe('Neigung des Zipfels'),
});

const ring = z.object({
	type: z.literal('ring'),
	cx: frac, cy: frac,
	r: z.number().min(20).max(2000).step(1).describe('Radius px'),
	text: z.string(),
	groesse: z.number().min(10).max(200).step(1),
	laufweite: z.number().min(0).max(1).step(0.01),
	farbe: hex,
	strich: z.number().min(0).max(30).step(0.5),
	textAbstand: z.number().min(-200).max(200).step(1).describe('Text-Radius relativ zum Ring'),
	start: z.number().min(0).max(360).step(1).describe('Startwinkel Text'),
	punkt: z.boolean().describe('kleiner Punkt als Ortsmarke'),
});

const line = z.object({
	type: z.literal('line'),
	punkte: z.array(z.tuple([z.number(), z.number()])),
	farbe: hex,
	breite: z.number().min(0.5).max(40).step(0.5),
	gestrichelt: z.boolean(),
});

const arrow = z.object({
	type: z.literal('arrow'),
	von: z.tuple([z.number(), z.number()]),
	kurve: z.tuple([z.number(), z.number()]).describe('Kontrollpunkt (Bogen)'),
	nach: z.tuple([z.number(), z.number()]),
	farbe: hex,
	breite: z.number().min(2).max(80).step(1),
	kontur: z.number().min(0).max(40).step(1),
	konturFarbe: hex,
});

const grain = z.object({
	type: z.literal('grain'),
	staerke: z.number().min(0).max(0.4).step(0.005),
	frequenz: z.number().min(0.2).max(3).step(0.05),
});

export const layerSchema = z.discriminatedUnion('type', [photo, cutout, fill, text, ring, line, arrow, grain]);

export const thumbnailSchema = z.object({
	name: z.string(),
	hintergrund: hex,
	ebenen: z.array(layerSchema),
});

export type ThumbnailProps = z.infer<typeof thumbnailSchema>;
export type Layer = z.infer<typeof layerSchema>;
export type PhotoLayer = z.infer<typeof photo>;
export type CutoutLayer = z.infer<typeof cutout>;
