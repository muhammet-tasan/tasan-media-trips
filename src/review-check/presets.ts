import type { Frage, ReviewCheckProps } from './schema';

/**
 * Style directions of the TASAN Review Check (one component structure, different material decisions):
 * - feldnotiz: the visitor quote is a printed field note (warm paper, slight tilt, soft shadow) laid onto our own
 *   cinematic footage — the "clipping in a travel journal" idea. Palette from the approved Route Check (forest green
 *   ink, terracotta accent). CHOSEN by the user (2026-12-02); further development happens only here.
 * - kino: no card at all; the quote is set in large serif type directly on the graded footage, letterbox bars
 *   frame the quote moment like a film still. Reference only (not developed further).
 * - glas: a frosted glass plate (backdrop blur) with light text. Reference only (not developed further).
 * Voice logic in all variants: OUR voice (headlines, insight, verdict) = Inter, VISITOR voice (quotes) = Newsreader serif.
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

/** Effective palette: preset of the chosen variant (card opacity always from the Inspector), or the manual colours. */
export const paletteOf = (stil: ReviewCheckProps['stil']): Palette => {
	const p = { ...STYLE_PRESETS[stil.variante], kartenOpazitaet: stil.kartenOpazitaet };
	if (stil.farbModus === 'auto') return p;
	return { ...p, akzent: stil.akzent, text: stil.text, flaeche: stil.flaeche, karte: stil.karte, kartenText: stil.kartenText, rahmen: stil.rahmen };
};

const TON_AUS: ReviewCheckProps['ton'] = { aktiv: false, introSound: '', uebergangSound: '', sfxLautstaerke: 0.6, musik: '', musikLautstaerke: 0.25, voiceOver: '', voiceOverLautstaerke: 1 };

/**
 * ENTWURF v1 (2026-12-02) — first exploratory draft, kept as REFERENCE (composition …-EntwurfV1, Kino, Glas).
 * Never edit: the values reproduce the v1 look pixel-identically (checked with stills after the v2 extension).
 */
export const REVIEW_CHECK_ENTWURF_V1: Omit<ReviewCheckProps, 'inhalt'> = {
	entwurfsHinweis: true,
	entwurfsText: 'ENTWURF v1 · NICHT FREIGEGEBEN',
	ausgabe: { teil: 'gesamt', abschnitt: 1 },
	layout: {
		variante: 'auto', kartenSeite: 'wechselnd', fragePosition: 'unten', kartenHoehe: 0.22, kartenBreite: 0.34, kartenSkalierung: 1,
		innenabstand: 46, abstand: 18, textAusrichtung: 'links', frageGroesse: 70, zitatGroesse: 46, zeilenabstand: 1.22,
		kartenRadius: 6, sterneGroesse: 26, sterneAbstand: 0.22, quelleGroesse: 18, safeArea: 0.075, safeAreaUnten: 0.1, fortschritt: 'zahl',
		erkenntnisZeigen: false, kennzeichnungZeigen: false, nameModus: 'initialen',
	},
	hintergrund: { modus: 'video', helligkeit: 0.92, saettigung: 0.9, abdunklung: 0.62, unschaerfe: 5, zoom: 1.04, bewegung: 0.035, vignette: 0.45 },
	stil: {
		variante: 'feldnotiz', kartenAufbau: 'entwurf-v1', farbModus: 'auto', akzent: '#C45E32', text: '#FFF6E8', flaeche: '#13241C', karte: '#F5EFE4',
		kartenText: '#1F2E26', sterneFarbe: '#C9772E', sterneLeer: 0.12, kartenOpazitaet: 1, rahmen: 0, schatten: 0.6, neigung: 1.2,
		papierStruktur: 0.07, nameUnschaerfe: 6, zitatSchrift: 'serif',
	},
	timing: {
		intro: 4, frage: 1.3, rezension: 5.6, haltezeitModus: 'fest', lesetempo: 17, haltezeitKorrektur: 0, uebergang: 0.7, fazit: 10, ausblenden: 0.8,
		geschwindigkeit: 1, versatz: 3, distanz: 60, skalierung: 0.03, daempfung: 26, tiefe: 0.5, bewegungsunschaerfe: 0.5,
	},
	ton: TON_AUS,
};

/**
 * ENTWURF v2 (2026-12-02) — Feldnotiz, redaktionelle Fassung. NOT approved; starting point of the next design iteration.
 * Changes vs v1 (user brief): editorial headlines instead of questions, card ~18 % larger, stars ~50 % larger in gold with
 * visible empty stars, editorial label, reviewer first name + blurred surname mask, source on its own line, far less
 * background blur (footage stays readable), segment progress, reading-time-based hold per section.
 * When the user approves a state, copy it to APPROVED_REVIEW_CHECK_V1 (never edit this one silently).
 */
export const REVIEW_CHECK_ENTWURF_V2: Omit<ReviewCheckProps, 'inhalt'> = {
	entwurfsHinweis: true,
	entwurfsText: 'ENTWURF v2 · NICHT FREIGEGEBEN',
	ausgabe: { teil: 'gesamt', abschnitt: 1 },
	layout: {
		variante: 'auto', kartenSeite: 'wechselnd', fragePosition: 'unten', kartenHoehe: 0.14, kartenBreite: 0.33, kartenSkalierung: 1.18,
		innenabstand: 42, abstand: 16, textAusrichtung: 'links', frageGroesse: 74, zitatGroesse: 43, zeilenabstand: 1.24,
		kartenRadius: 5, sterneGroesse: 33, sterneAbstand: 0.14, quelleGroesse: 17, safeArea: 0.065, safeAreaUnten: 0.1, fortschritt: 'segmente',
		erkenntnisZeigen: false, kennzeichnungZeigen: true, nameModus: 'vorname-weich',
	},
	hintergrund: { modus: 'video', helligkeit: 0.96, saettigung: 0.95, abdunklung: 0.5, unschaerfe: 1.5, zoom: 1.04, bewegung: 0.03, vignette: 0.38 },
	stil: {
		variante: 'feldnotiz', kartenAufbau: 'redaktionell', farbModus: 'auto', akzent: '#C45E32', text: '#FFF6E8', flaeche: '#13241C', karte: '#F5EFE4',
		kartenText: '#1F2E26', sterneFarbe: '#C8921A', sterneLeer: 0.55, kartenOpazitaet: 1, rahmen: 0, schatten: 0.75, neigung: 1.2,
		papierStruktur: 0.1, nameUnschaerfe: 7, zitatSchrift: 'serif',
	},
	timing: {
		intro: 5, frage: 1.3, rezension: 4.5, haltezeitModus: 'auto', lesetempo: 18, haltezeitKorrektur: 0, uebergang: 0.7, fazit: 10, ausblenden: 0.8,
		geschwindigkeit: 1, versatz: 3, distanz: 60, skalierung: 0.03, daempfung: 26, tiefe: 0.5, bewegungsunschaerfe: 0.5,
	},
	ton: TON_AUS,
};

/**
 * ENTWURF v3 (2026-12-02) — v2 with every computed review hold 1 s (30 frames) shorter (user: more fluid and compact);
 * entry/exit animations unchanged. Readability check: all NaturOparC quotes 18.9–19.4 characters/s in the readable
 * window (v2: ~16), i.e. still below 20 characters/s. v2 stays as comparison baseline. NOT approved.
 */
export const REVIEW_CHECK_ENTWURF_V3: Omit<ReviewCheckProps, 'inhalt'> = {
	...REVIEW_CHECK_ENTWURF_V2,
	entwurfsText: 'ENTWURF v3 · NICHT FREIGEGEBEN',
	timing: { ...REVIEW_CHECK_ENTWURF_V2.timing, haltezeitKorrektur: -1 },
};

/**
 * ENTWURF v4 (2026-12-02) — the CURRENT Review Check: graphics only, transparent (user decision: backgrounds are chosen
 * and placed in CapCut; Remotion delivers footage-independent, modular overlays). Identical to v3 in design and timing;
 * `hintergrund.modus` 'transparent' drops footage, grade, focus blur, full-frame shade and vignette. No personal verdict
 * (the content has no `fazit`): the sequence ends with the exit animation of the last review. NOT approved.
 */
export const REVIEW_CHECK_ENTWURF_V4: Omit<ReviewCheckProps, 'inhalt'> = {
	...REVIEW_CHECK_ENTWURF_V3,
	entwurfsText: 'ENTWURF v4 · TRANSPARENT · NICHT FREIGEGEBEN',
	hintergrund: { ...REVIEW_CHECK_ENTWURF_V3.hintergrund, modus: 'transparent' },
};

/** Fills optional section fields so older content files (e.g. v1 content) keep working with the v2 schema. */
export const normalizeFrage = (q: Partial<Frage> & Pick<Frage, 'zitat' | 'sterne'>): Frage => ({
	ueberschrift: '', frage: '', erkenntnis: '', kennzeichnung: '', autor: '', autorVorname: '', autorNachnameLaenge: 0, datum: '',
	uebersetzung: '', hintergrund: '', hintergrundStart: 0, kartenSeite: 'auto', dauer: 0, voiceOverDauer: 0, ...q,
});

/**
 * Hold time of one review (s): the section's own value if set; otherwise fixed or from quote length and reading speed
 * (+0.8 s entry, +0.6 s glance at the source, minimum `rezension`), then shifted by `haltezeitKorrektur` (never below 2 s).
 */
export const haltezeit = (q: Frage, t: ReviewCheckProps['timing']) => {
	if (q.dauer > 0) return q.dauer;
	const base = t.haltezeitModus === 'fest' ? t.rezension : Math.max(t.rezension, 0.8 + q.zitat.length / t.lesetempo + 0.6);
	return Math.max(2, base + t.haltezeitKorrektur);
};

/** Frames after a block's nominal end until its exit animation has finished (exit starts 10 frames before, lasts 14). */
export const exitTail = (t: ReviewCheckProps['timing']) => {
	const d = (frames: number) => Math.max(1, Math.round(frames / t.geschwindigkeit));
	return Math.max(0, d(14) - d(10)) + 1;
};

/**
 * Block timeline in frames: intro, one block per shown section (individual length), optional verdict (reference drafts
 * only). Each block overlaps the next by `uebergang`. Without a verdict the sequence ends when the last review's exit
 * animation has finished — no empty frames. `ausgabe` (intro / one section) gives the length of a standalone module.
 */
export const reviewCheckTimeline = (p: Pick<ReviewCheckProps, 'inhalt' | 'timing'> & Partial<Pick<ReviewCheckProps, 'ausgabe'>>, fps = 30) => {
	const t = p.timing;
	const n = Math.max(1, Math.min(p.inhalt.anzahlFragen, p.inhalt.fragen.length));
	const intro = Math.round(t.intro * fps);
	const lens = p.inhalt.fragen.slice(0, n).map((q) => {
		const card = Math.round((t.frage + haltezeit(q, t)) * fps);
		const vo = q.voiceOverDauer > 0 ? Math.round((q.voiceOverDauer + 0.6) * fps) : 0;
		return Math.max(card, vo);
	});
	const hasFazit = !!p.inhalt.fazit;
	const fazit = hasFazit ? Math.round(t.fazit * fps) : 0;
	const ueb = Math.round(t.uebergang * fps);
	const tail = exitTail(t);
	const fragenStarts: number[] = [];
	let at = intro;
	for (const len of lens) { fragenStarts.push(at); at += len; }
	const gesamt = hasFazit ? at + fazit : at + tail;
	const a = p.ausgabe;
	const k = a ? Math.min(Math.max(1, a.abschnitt), n) - 1 : 0;
	const total = !a || a.teil === 'gesamt' ? gesamt : a.teil === 'intro' ? intro + tail : lens[k] + tail;
	return { n, intro, lens, fazit, hasFazit, ueb, tail, fragenStarts, fazitStart: at, gesamt, total };
};
