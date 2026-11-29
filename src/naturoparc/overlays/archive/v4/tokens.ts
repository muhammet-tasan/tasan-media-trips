// PROVISIONAL "TASAN Editorial Playful" tokens (V4 pilot, NOT an approved standard). Design basis 1920x1080 @ 30 fps.
// Rationale: analysis/naturoparc/COMIC_STYLE_V4_DRAFT.md
export { bell, clamp01, easeInCubic, easeInOut, easeOutCubic, easeOutExpo, prog } from '../v3/tokens';

export const V4 = {
	color: {
		forest: '#1F4B3F', // deep green: footprints, key shapes
		cream: '#FFF8EA', // text, outlines
		tangerine: '#FF7A45', // the single accent per animation
		ink: '#1B2A28',
		shadow: 'rgba(20,32,30,0.45)',
	},
	// type: Fraunces (soft editorial serif, italic) for the key phrase; Plus Jakarta Sans for small labels
	type: { phraseSize: 138, labelSize: 40 },
	motion: { fps: 30, enter: 14, exit: 12, stagger: 6 }, // steps every 6 frames (0.2 s)
	line: { max: 20 }, // brush stroke width in px at 1080p
} as const;
