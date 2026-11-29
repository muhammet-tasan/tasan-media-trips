// PROVISIONAL "TASAN Playful Documentary" tokens (V5, NOT an approved standard). Design basis 1920x1080 @ 30 fps.
// Rationale and rules: analysis/naturoparc/PLAYFUL_DOCUMENTARY_V5_DRAFT.md
export { bell, clamp01, prog } from '../v3/tokens';

export const V5 = {
	color: {
		forest: '#1F4B3F', // primary: illustration shapes, lines
		cream: '#FFF8EA', // text
		tangerine: '#FF7A45', // the single accent per animation (one character or one small shape)
		gravel: '#D9C9A8', // dust, only for ground interaction
		ink: '#14201E', // shadows only
	},
	type: { family: 'Outfit', weight: 700, size: 136, tracking: -1.5 },
	shadow: { text: '0 1px 2px rgba(14,24,22,0.55), 0 4px 14px rgba(14,24,22,0.40)', shape: 'drop-shadow(0 2px 2px rgba(14,24,22,0.28))' },
} as const;

/** Standard motion curves ("TASAN curves"), CSS-style cubic-bezier solved numerically. */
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
export const CURVE = {
	enter: bezier(0.22, 1, 0.36, 1), // decelerating arrival (default for everything that appears)
	settle: bezier(0.34, 1.25, 0.64, 1), // arrival with ~3 % overshoot (used for one accent only)
	exit: bezier(0.4, 0, 0.9, 0.6), // gentle acceleration away
	sweep: bezier(0.5, 0, 0.1, 1), // line drawing: starts soft, flies, lands soft
};
