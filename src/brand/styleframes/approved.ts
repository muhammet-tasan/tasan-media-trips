/**
 * TASAN brand intro — APPROVED static design (phase 2 styleframe, approved by the user 2026-12-01).
 * Binding basis for storyboard, animatic and all later phases. Change only with the user's explicit consent.
 * (The Studio composition TasanStyleframe-B-Dezent carries the same values inline as its defaultProps.)
 * The preview background ("natur") is not part of the design; the deliverable is transparent.
 */
export const APPROVED_STYLEFRAME = {
	variante: 'B',
	logoGroesse: 0.32,
	unterlinie: false,
	intensitaet: 0.37,
	ausdehnung: 1.65,
	weichheit: 0.88,
} as const;

/**
 * Motion study TasanCinematicFormation — APPROVED letter formation (user, 2026-12-01; S → ASA duration changed by the
 * user from 24 to 32 frames on purpose). Also the inline defaultProps of the composition. Change only with consent.
 */
export const APPROVED_FORMATION = {
	// S → ASA (starts at frame 33 = 1.1 s)
	dauer: 32,
	versatzA2: 5,
	unschaerfe: 1,
	tiefe: 1,
	// ASA → TASAN
	tnStart: 75,
	tnDauer: 24, // reduced by the user from 36 on purpose
	tnVersatz: 4,
	tnTiefe: 1,
	// S entsteht
	sImpuls: 8,
	sDauer: 24,
	sBewegung: 1,
	sTiefe: 1,
	// cinematic camera (approved 2026-12-01)
	kamera: true,
	kAnnaeherung: 1,
	kPerspektive: 1,
	kAuslauf: 115,
	// light choreography (approved 2026-12-01)
	licht: true,
	lIntensitaet: 1.5,
	lFarbe: 'neutral',
	lAkzent: 1.5,
	lAkzentFrame: 108,
	lAuslauf: 24,
	// cinematic retreat / flight (approved 2026-12-01)
	flug: true,
	flugStart: 115,
	flugDauer: 42,
	ausholen: 1,
	bahn: 0,
	flugTiefe: 0.7,
	flugUnschaerfe: 0.5,
	// arrival + signature finish (approved 2026-12-01)
	ankunft: true,
	ankSammeln: 0.05,
	ankUeberschwingen: 0.6,
	ankDauer: 30,
	ankVersatz: 8,
} as const;

/** Watermark target state (TasanWatermarkStudy / TasanWatermark) — APPROVED by the user 2026-12-01. Preview background not part of it. */
export const APPROVED_WATERMARK = {
	variante: 'A · Signature',
	breite: 0.08,
	deckkraft: 1,
	randX: 0.02,
	randY: 0.03,
	strichstaerke: 0.35,
	schatten: 0.5,
} as const;
