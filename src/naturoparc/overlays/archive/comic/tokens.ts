// PROVISIONAL "TASAN Comic" design tokens (pilot V2, NOT an approved standard yet).
// Draft rationale and rules: analysis/naturoparc/COMIC_STYLE_V2_DRAFT.md. Design basis 1920x1080 @ 30 fps.
export const COMIC = {
	color: {
		ink: '#2E3B3A', // contours, text
		forest: '#3F6B5B', // primary accent (matches Route Check editorial green)
		sage: '#9DBFAE',
		cream: '#F7F1E3', // fills, labels
		terracotta: '#D98A63', // warm accent (matches Route Check)
		mustard: '#E8BE6E', // small highlights only
		mist: '#B9D3DC', // glass / water / sky
	},
	stroke: 3, // contour width in px (1080p design), always `ink`
	radius: 18,
	shadow: 'rgba(30,45,42,0.22)',
	// overlay size and placement (1080p): element height 90-240 px, never above 14 % of frame width per element
	margin: { left: 160, bottom: 150 }, // 8 % left like the Route Check, safe bottom band
	motion: {
		fps: 30,
		enterFrames: 14, // 0.45 s
		exitFrames: 10, // 0.33 s
		spring: { damping: 20, stiffness: 140, mass: 0.8 }, // ~1 % overshoot: soft, no bounce
		maxElements: 3, // visible at the same time
	},
	type: { family: 'Fredoka', weight: 600, labelSize: 56, letterSpacing: 0.5 },
} as const;
