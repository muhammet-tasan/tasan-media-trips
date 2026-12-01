import type { ReviewCheckProps } from './schema';

/**
 * Style directions of the TASAN Review Check (one component structure, different material decisions):
 * - feldnotiz: the visitor quote is a printed field note (warm paper, slight tilt, soft shadow) laid onto our own
 *   cinematic footage — the "clipping in a travel journal" idea. Palette from the approved Route Check (forest green
 *   ink, terracotta accent). Main direction.
 * - kino: no card at all; the quote is set in large serif type directly on the graded footage, letterbox bars
 *   frame the quote moment like a film still. Most cinematic and minimal.
 * - glas: a frosted glass plate (backdrop blur) with light text — modern editorial, the footage stays present.
 * Voice logic in all variants: OUR voice (questions, insight, verdict) = Inter, VISITOR voice (quotes) = Newsreader serif.
 */
export type Material = 'papier' | 'ohne' | 'glas';
export type Palette = {
	akzent: string; text: string; flaeche: string; karte: string; kartenText: string; kartenNeben: string; sterne: string;
	kartenOpazitaet: number; rahmen: number; rahmenFarbe: string; material: Material; letterbox: boolean; neigungAktiv: boolean;
};

export const STYLE_PRESETS: Record<ReviewCheckProps['stil']['variante'], Palette> = {
	feldnotiz: {
		akzent: '#C45E32', text: '#FFF6E8', flaeche: '#13241C', karte: '#F5EFE4', kartenText: '#1F2E26', kartenNeben: '#6B7468',
		sterne: '#C9772E', kartenOpazitaet: 1, rahmen: 0, rahmenFarbe: 'rgba(31,46,38,0.18)', material: 'papier', letterbox: false, neigungAktiv: true,
	},
	kino: {
		akzent: '#E3B35A', text: '#FFF6E8', flaeche: '#0B0F0D', karte: '#000000', kartenText: '#FFF6E8', kartenNeben: '#D8D0C0',
		sterne: '#E3B35A', kartenOpazitaet: 0, rahmen: 0, rahmenFarbe: 'transparent', material: 'ohne', letterbox: true, neigungAktiv: false,
	},
	glas: {
		akzent: '#F2C94C', text: '#FFFFFF', flaeche: '#10201A', karte: '#FFFFFF', kartenText: '#FFFFFF', kartenNeben: '#E6ECE8',
		sterne: '#F2C94C', kartenOpazitaet: 0.14, rahmen: 1, rahmenFarbe: 'rgba(255,255,255,0.38)', material: 'glas', letterbox: false, neigungAktiv: false,
	},
};

/** Effective palette: preset of the chosen variant, or the manual colours from the Inspector. */
export const paletteOf = (stil: ReviewCheckProps['stil']): Palette => {
	const p = STYLE_PRESETS[stil.variante];
	if (stil.farbModus === 'auto') return p;
	return {
		...p,
		akzent: stil.akzent, text: stil.text, flaeche: stil.flaeche, karte: stil.karte, kartenText: stil.kartenText,
		sterne: stil.sterne, kartenOpazitaet: stil.kartenOpazitaet, rahmen: stil.rahmen,
	};
};

/**
 * ENTWURF v1 (2026-12-02) — starting point of the design iteration, NOT approved.
 * Design / layout / timing / sound defaults that every video starts from; content comes from src/<slug>/review-check.json.
 * When the user approves a state, copy it to a new constant APPROVED_REVIEW_CHECK_V1 (never edit this one silently).
 */
export const REVIEW_CHECK_ENTWURF_V1: Omit<ReviewCheckProps, 'inhalt'> = {
	entwurfsHinweis: true,
	layout: {
		variante: 'auto', kartenSeite: 'wechselnd', fragePosition: 'unten', kartenHoehe: 0.22, kartenBreite: 0.34,
		innenabstand: 46, abstand: 18, textAusrichtung: 'links', frageGroesse: 70, zitatGroesse: 46, zeilenabstand: 1.22,
		kartenRadius: 6, sterneGroesse: 26, quelleGroesse: 18, safeArea: 0.075, safeAreaUnten: 0.1, fortschritt: true,
		erkenntnisZeigen: false,
	},
	hintergrund: { modus: 'video', helligkeit: 0.92, saettigung: 0.9, abdunklung: 0.62, unschaerfe: 5, zoom: 1.04, bewegung: 0.035, vignette: 0.45 },
	stil: {
		variante: 'feldnotiz', farbModus: 'auto', akzent: '#C45E32', text: '#FFF6E8', flaeche: '#13241C', karte: '#F5EFE4',
		kartenText: '#1F2E26', sterne: '#C9772E', kartenOpazitaet: 1, rahmen: 0, schatten: 0.6, neigung: 1.2, zitatSchrift: 'serif',
	},
	timing: {
		intro: 4, frage: 1.3, rezension: 5.6, uebergang: 0.7, fazit: 10, ausblenden: 0.8,
		geschwindigkeit: 1, versatz: 3, distanz: 60, skalierung: 0.03, daempfung: 26, tiefe: 0.5, bewegungsunschaerfe: 0.5,
	},
	ton: { aktiv: false, introSound: '', uebergangSound: '', sfxLautstaerke: 0.6, musik: '', musikLautstaerke: 0.25, voiceOver: '', voiceOverLautstaerke: 1 },
};

/** Block timeline in frames: intro, one block per shown question, verdict. Each block overlaps the next by `uebergang`. */
export const reviewCheckTimeline = (p: Pick<ReviewCheckProps, 'inhalt' | 'timing'>, fps = 30) => {
	const t = p.timing;
	const n = Math.max(1, Math.min(p.inhalt.anzahlFragen, p.inhalt.fragen.length));
	const intro = Math.round(t.intro * fps);
	const frage = Math.round((t.frage + t.rezension) * fps);
	const fazit = Math.round(t.fazit * fps);
	const ueb = Math.round(t.uebergang * fps);
	const starts = [0];
	for (let i = 0; i < n; i++) starts.push(intro + i * frage);
	const fazitStart = intro + n * frage;
	return { n, intro, frage, fazit, ueb, fragenStarts: starts.slice(1), fazitStart, total: fazitStart + fazit };
};
