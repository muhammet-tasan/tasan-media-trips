import React from 'react';
import { Composition, Folder } from 'remotion';
import { ReviewCheck, calculateReviewCheckMetadata } from '../review-check/ReviewCheck';
import { reviewCheckSchema, ReviewCheckProps } from '../review-check/schema';
import { REVIEW_CHECK_ENTWURF_V1, STYLE_PRESETS } from '../review-check/presets';
import config from './review-check.json';

// Thin per-video wrapper: content from review-check.json (ENTWURF, content approval pending), design/timing from the
// generic draft baseline REVIEW_CHECK_ENTWURF_V1. Backgrounds: python3 scripts/review-check/make-proxies.py naturoparc.
export const NATUROPARC_REVIEW_CHECK: ReviewCheckProps = {
	...REVIEW_CHECK_ENTWURF_V1,
	inhalt: config.inhalt as ReviewCheckProps['inhalt'],
};

const variant = (v: ReviewCheckProps['stil']['variante']): ReviewCheckProps => ({
	...NATUROPARC_REVIEW_CHECK,
	stil: { ...NATUROPARC_REVIEW_CHECK.stil, variante: v, akzent: STYLE_PRESETS[v].akzent },
});

/** Studio folder "Review-Check (Entwurf)": main composition + the two alternative directions as starting points. */
export const ReviewCheckNaturoparcCompositions: React.FC = () => (
	<Folder name="Review-Check-Entwurf">
		{([
			['ReviewCheck-NaturOparC', 'feldnotiz'],
			['ReviewCheck-NaturOparC-Kino', 'kino'],
			['ReviewCheck-NaturOparC-Glas', 'glas'],
		] as const).map(([id, v]) => (
			<Composition
				key={id}
				id={id}
				component={ReviewCheck}
				schema={reviewCheckSchema}
				defaultProps={variant(v)}
				calculateMetadata={calculateReviewCheckMetadata}
				durationInFrames={1500}
				fps={30}
				width={1920}
				height={1080}
			/>
		))}
	</Folder>
);
