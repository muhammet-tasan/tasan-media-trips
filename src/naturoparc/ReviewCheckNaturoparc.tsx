import React from 'react';
import { Composition, Folder } from 'remotion';
import { ReviewCheck, calculateReviewCheckMetadata } from '../review-check/ReviewCheck';
import { Frage, reviewCheckSchema, ReviewCheckProps } from '../review-check/schema';
import { REVIEW_CHECK_ENTWURF_V1, REVIEW_CHECK_ENTWURF_V2, REVIEW_CHECK_ENTWURF_V3, STYLE_PRESETS, normalizeFrage } from '../review-check/presets';
import config from './review-check.json';
import configV1 from './review-check-entwurf-v1.json';

// Thin per-video wrapper. Content: review-check.json (v4 editorial insights, content approval pending); the v1 content
// (question format) stays in review-check-entwurf-v1.json for the reference compositions. Design/timing come from the
// generic draft presets. Backgrounds: python3 scripts/review-check/make-proxies.py naturoparc.
type Inhalt = ReviewCheckProps['inhalt'];
const inhaltOf = (c: { inhalt: unknown }): Inhalt => {
	const i = c.inhalt as Inhalt;
	return { ...i, fragen: i.fragen.map((q) => normalizeFrage(q as Frage)) };
};

/** Preferred NaturOparC draft: Feldnotiz, editorial headlines, holds 1 s shorter (ENTWURF v3). */
export const NATUROPARC_REVIEW_CHECK: ReviewCheckProps = { ...REVIEW_CHECK_ENTWURF_V3, inhalt: inhaltOf(config) };

/** Comparison baseline: the same content with the v2 timing. */
const NATUROPARC_V2: ReviewCheckProps = { ...REVIEW_CHECK_ENTWURF_V2, inhalt: inhaltOf(config) };

/** Overlay export (ProRes 4444 + alpha, scripts/review-check/export.py): the current draft without footage. */
const NATUROPARC_TRANSPARENT: ReviewCheckProps = {
	...NATUROPARC_REVIEW_CHECK,
	hintergrund: { ...NATUROPARC_REVIEW_CHECK.hintergrund, modus: 'transparent' },
};

/** Reference: the first draft exactly as presented on 2026-12-02 (v1 preset + v1 content). */
const NATUROPARC_V1: ReviewCheckProps = { ...REVIEW_CHECK_ENTWURF_V1, inhalt: inhaltOf(configV1) };
const referenceVariant = (v: ReviewCheckProps['stil']['variante']): ReviewCheckProps => ({
	...NATUROPARC_V1,
	stil: { ...NATUROPARC_V1.stil, variante: v, akzent: STYLE_PRESETS[v].akzent, kartenOpazitaet: STYLE_PRESETS[v].kartenOpazitaet },
});

/** Studio folder "Review-Check-Entwurf": current draft, transparent export variant + references (v2, v1, Kino, Glas). */
export const ReviewCheckNaturoparcCompositions: React.FC = () => (
	<Folder name="Review-Check-Entwurf">
		{([
			['ReviewCheck-NaturOparC', NATUROPARC_REVIEW_CHECK],
			['ReviewCheck-NaturOparC-Transparent', NATUROPARC_TRANSPARENT],
			['ReviewCheck-NaturOparC-EntwurfV2', NATUROPARC_V2],
			['ReviewCheck-NaturOparC-EntwurfV1', referenceVariant('feldnotiz')],
			['ReviewCheck-NaturOparC-Kino', referenceVariant('kino')],
			['ReviewCheck-NaturOparC-Glas', referenceVariant('glas')],
		] as const).map(([id, props]) => (
			<Composition
				key={id}
				id={id}
				component={ReviewCheck}
				schema={reviewCheckSchema}
				defaultProps={props}
				calculateMetadata={calculateReviewCheckMetadata}
				durationInFrames={1500}
				fps={30}
				width={1920}
				height={1080}
			/>
		))}
	</Folder>
);
