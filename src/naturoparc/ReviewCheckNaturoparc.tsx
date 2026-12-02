import React from 'react';
import { Composition, Folder } from 'remotion';
import { ReviewCheck, calculateReviewCheckMetadata } from '../review-check/ReviewCheck';
import { Frage, reviewCheckSchema, ReviewCheckProps } from '../review-check/schema';
import {
	REVIEW_CHECK_ENTWURF_V1, REVIEW_CHECK_ENTWURF_V2, REVIEW_CHECK_ENTWURF_V3, REVIEW_CHECK_ENTWURF_V4, STYLE_PRESETS, normalizeFrage,
} from '../review-check/presets';
import config from './review-check.json';
import configV1 from './review-check-entwurf-v1.json';

// Thin per-video wrapper. Content: review-check.json (v4 editorial insights, no personal verdict); the v1 content
// (question format, verdict placeholder) stays in review-check-entwurf-v1.json for the reference compositions.
// CURRENT = transparent overlay (preset v4): backgrounds are chosen in CapCut. Export: scripts/review-check/export.py.
type Inhalt = ReviewCheckProps['inhalt'];
const inhaltOf = (c: { inhalt: unknown }): Inhalt => {
	const i = c.inhalt as Inhalt;
	return { ...i, fragen: i.fragen.map((q) => normalizeFrage(q as Frage)) };
};
const INHALT = inhaltOf(config);

/** Current NaturOparC Review Check: graphics only, transparent, no verdict (ENTWURF v4). */
export const NATUROPARC_REVIEW_CHECK: ReviewCheckProps = { ...REVIEW_CHECK_ENTWURF_V4, inhalt: INHALT };
const modul = (ausgabe: ReviewCheckProps['ausgabe']): ReviewCheckProps => ({ ...NATUROPARC_REVIEW_CHECK, ausgabe });

/** References (unchanged looks): v3/v2 with footage and the verdict placeholder they were presented with; v1; Kino; Glas. */
const REFERENZ_FAZIT = (configV1.inhalt as Inhalt).fazit;
const NATUROPARC_V3: ReviewCheckProps = { ...REVIEW_CHECK_ENTWURF_V3, inhalt: { ...INHALT, fazit: REFERENZ_FAZIT } };
const NATUROPARC_V2: ReviewCheckProps = { ...REVIEW_CHECK_ENTWURF_V2, inhalt: { ...INHALT, fazit: REFERENZ_FAZIT } };
const NATUROPARC_V1: ReviewCheckProps = { ...REVIEW_CHECK_ENTWURF_V1, inhalt: inhaltOf(configV1) };
const referenceVariant = (v: ReviewCheckProps['stil']['variante']): ReviewCheckProps => ({
	...NATUROPARC_V1,
	stil: { ...NATUROPARC_V1.stil, variante: v, akzent: STYLE_PRESETS[v].akzent, kartenOpazitaet: STYLE_PRESETS[v].kartenOpazitaet },
});

const comp = (id: string, props: ReviewCheckProps) => (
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
);

/**
 * Studio folders: "Review-Check" = the current transparent overlay (use the Studio's checkerboard toggle to inspect
 * transparency — it is never rendered) · "Review-Check-Module" = intro and every section as standalone exports ·
 * "Review-Check-Referenzen" = earlier drafts with footage (not developed further).
 */
export const ReviewCheckNaturoparcCompositions: React.FC = () => (
	<>
		<Folder name="Review-Check">{comp('ReviewCheck-NaturOparC', NATUROPARC_REVIEW_CHECK)}</Folder>
		<Folder name="Review-Check-Module">
			{comp('ReviewCheck-NaturOparC-Intro', modul({ teil: 'intro', abschnitt: 1 }))}
			{INHALT.fragen.slice(0, INHALT.anzahlFragen).map((_, i) => comp(`ReviewCheck-NaturOparC-Abschnitt-${i + 1}`, modul({ teil: 'abschnitt', abschnitt: i + 1 })))}
		</Folder>
		<Folder name="Review-Check-Referenzen">
			{comp('ReviewCheck-NaturOparC-EntwurfV3', NATUROPARC_V3)}
			{comp('ReviewCheck-NaturOparC-EntwurfV2', NATUROPARC_V2)}
			{comp('ReviewCheck-NaturOparC-EntwurfV1', referenceVariant('feldnotiz'))}
			{comp('ReviewCheck-NaturOparC-Kino', referenceVariant('kino'))}
			{comp('ReviewCheck-NaturOparC-Glas', referenceVariant('glas'))}
		</Folder>
	</>
);
