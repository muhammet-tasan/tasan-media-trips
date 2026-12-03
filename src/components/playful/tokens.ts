// TASAN Playful Documentary Style: design tokens and motion curves (binding, approved 2026-11-29).
// Rules and rationale: docs/PRODUCTION_STANDARDS.md §12. Design basis 1920x1080 @ 30 fps. Do not change values casually:
// every playful animation uses them (consistent design family).

export const PLAYFUL = {
	color: {
		ivory: '#FFF4DE', // text, highlights
		green: '#3D8C62', // main illustration colour
		greenLight: '#55A877', // light top edge of pressed green shapes
		orange: '#F4893A', // THE accent: one per animation (a character and/or small shapes that rhyme with it)
		gold: '#F2C94C', // reserved warm secondary (sun, sparkle, animal accents); not on light gravel
		deep: '#1E4136', // contours, solid text shadow, depth
		gravel: '#D9C9A8', // ground dust only
		mist: '#69B7D6', // reserved: water / sky scenes
	},
	type: { family: 'Outfit', weight: 700, size: 136, tracking: -1.5 }, // key phrase; labels Outfit 600 at 36-44 px
	motion: { fps: 30, stepFrames: 6 },
} as const;

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
/** Linear progress 0..1 between two frames. */
export const prog = (frame: number, from: number, to: number) => clamp01((frame - from) / (to - from));
/** Bell 0 -> 1 -> 0 between two frames. */
export const bell = (frame: number, from: number, to: number) => Math.sin(Math.PI * prog(frame, from, to));

const bezier = (x1: number, y1: number, x2: number, y2: number) => (x: number) => {
	const cx = 3 * x1;
	const bx = 3 * (x2 - x1) - cx;
	const ax = 1 - cx - bx;
	const cy = 3 * y1;
	const by = 3 * (y2 - y1) - cy;
	const ay = 1 - cy - by;
	let t = x;
	for (let i = 0; i < 8; i++) {
		const xt = ((ax * t + bx) * t + cx) * t - x;
		const dx = (3 * ax * t + 2 * bx) * t + cx;
		if (Math.abs(xt) < 1e-5 || Math.abs(dx) < 1e-6) break;
		t -= xt / dx;
	}
	t = Math.min(1, Math.max(0, t));
	return ((ay * t + by) * t + cy) * t;
};

/** "TASAN curves": CSS-style cubic-bezier easings, solved numerically (frame-exact, deterministic). */
export const CURVE = {
	enter: bezier(0.22, 1, 0.36, 1), // decelerating arrival: everything that appears
	settle: bezier(0.34, 1.25, 0.64, 1), // ~3 % overshoot: ONE accent per animation
	exit: bezier(0.4, 0, 0.9, 0.6), // gentle acceleration away
	sweep: bezier(0.5, 0, 0.1, 1), // lines/strokes: soft start, fast middle, soft landing
};

/** Solid "extrude" shadow that gives light text its edge on bright footage (no text box needed). */
export const extrudeShadow = (deep: string = PLAYFUL.color.deep) => `0 2px 0 ${deep}, 0 4px 0 ${deep}, 0 6px 0 ${deep}, 0 12px 18px rgba(20,35,30,0.38)`;

/** Ivory halo for Deep-Forest text on very light ground (white info boards): the §12.1 exception, never the default. */
export const haloShadow = (ivory: string = PLAYFUL.color.ivory) => `0 0 2px ${ivory}, 0 0 6px ${ivory}, 0 0 14px ${ivory}, 0 2px 0 ${ivory}`;
