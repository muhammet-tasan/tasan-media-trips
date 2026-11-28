/**
 * TASAN "Signatur" wordmark geometry (refined from study mark 5): closed polygons in a unit space with cap height 100
 * (y down). Single source for the SVG renderers and the Three.js renderer, so both draw the exact same shapes.
 *
 * Typographic refinements vs. the study version:
 * - horizontals (T bar) 20 vs. stems 22 (horizontals are drawn lighter so they optically match),
 * - A leg thickness matched to the stem (perpendicular 22.6), flat apex kept, dot lowered slightly into the counter,
 * - round S gets a 1.5 unit overshoot top and bottom, terminals cut vertically/horizontally like the other letters,
 * - N diagonal thinned so it does not look heavier than the stems,
 * - optical kerning per pair (the A's open triangles pull their neighbours closer at the top).
 */
export type Pt = [number, number];
export type Letter = 'T' | 'A' | 'S' | 'N';

export const CAP = 100;
export const STEM = 22;

const T_POLY: Pt[] = [[0, 0], [92, 0], [92, 20], [57, 20], [57, 100], [35, 100], [35, 20], [0, 20]];
const A_POLY: Pt[] = [[0, 100], [35, 0], [65, 0], [100, 100], [76, 100], [50, 26], [24, 100]];
const N_POLY: Pt[] = [[0, 100], [0, 0], [23, 0], [58, 66], [58, 0], [80, 0], [80, 100], [57, 100], [22, 34], [22, 100]];

/** S: sampled centre line of two elliptical bowls, offset by +-STEM/2 along the normal -> exact constant-weight outline. */
const buildS = (): Pt[] => {
	const w = 20.5; // stroke a hair lighter than the stems (curves look heavier)
	const rx = 23.6;
	const over = 1.5;
	const ry = (CAP + 2 * over - w) / 4;
	const topCy = -over + w / 2 + ry;
	const botCy = CAP + over - w / 2 - ry;
	const cx = rx + w / 2;
	const center: Pt[] = [];
	const N = 56;
	// top bowl: from terminal angle -42 deg, counter-clockwise (through top and left) to the bowl bottom (90 deg)
	const a0 = (-42 * Math.PI) / 180;
	const a1 = (-270 * Math.PI) / 180; // -90 - 180 => bottom
	for (let i = 0; i <= N; i++) {
		const a = a0 + ((a1 - a0) * i) / N;
		center.push([cx + rx * Math.cos(a), topCy + ry * Math.sin(a)]);
	}
	// bottom bowl: from its top (-90 deg) clockwise (through right and bottom) to terminal angle 138 deg
	const b0 = (-90 * Math.PI) / 180;
	const b1 = (138 * Math.PI) / 180;
	for (let i = 1; i <= N; i++) {
		const a = b0 + ((b1 - b0) * i) / N;
		center.push([cx + rx * Math.cos(a), botCy + ry * Math.sin(a)]);
	}
	const left: Pt[] = [];
	const right: Pt[] = [];
	for (let i = 0; i < center.length; i++) {
		const p = center[Math.max(0, i - 1)];
		const q = center[Math.min(center.length - 1, i + 1)];
		let tx = q[0] - p[0];
		let ty = q[1] - p[1];
		const len = Math.hypot(tx, ty) || 1;
		tx /= len;
		ty /= len;
		const nx = -ty;
		const ny = tx;
		left.push([center[i][0] + (nx * w) / 2, center[i][1] + (ny * w) / 2]);
		right.push([center[i][0] - (nx * w) / 2, center[i][1] - (ny * w) / 2]);
	}
	return [...left, ...right.reverse()];
};

const S_POLY = buildS();
const minX = (p: Pt[]) => Math.min(...p.map((v) => v[0]));
const maxX = (p: Pt[]) => Math.max(...p.map((v) => v[0]));
const shift = (p: Pt[], dx: number, dy = 0): Pt[] => p.map(([x, y]) => [x - dx, y + dy] as Pt);
const S_N = shift(S_POLY, minX(S_POLY));

export const POLYS: Record<Letter, { pts: Pt[]; w: number }> = {
	T: { pts: T_POLY, w: 92 },
	A: { pts: A_POLY, w: 100 },
	S: { pts: S_N, w: maxX(S_N) },
	N: { pts: N_POLY, w: 80 },
};
export const DOT = { dx: 50, dy: 77, r: 7.5 };

// Optical gaps between bounding boxes (T-A, A-S, S-A, A-N)
const GAPS = [8, 14, 14, 12];
export type Slot = { letter: Letter; x: number; id: 'T' | 'A1' | 'S' | 'A2' | 'N' };
const ORDER: Slot['id'][] = ['T', 'A1', 'S', 'A2', 'N'];
export const SLOTS: Slot[] = (() => {
	const out: Slot[] = [];
	let x = 0;
	ORDER.forEach((id, i) => {
		const letter = (id === 'A1' || id === 'A2' ? 'A' : id) as Letter;
		out.push({ letter, id, x });
		x += POLYS[letter].w + (GAPS[i] ?? 0);
	});
	return out;
})();
export const WORD_W = SLOTS[4].x + POLYS.N.w;
export const WORD_H = CAP + 3; // S overshoot included (visual)

export const pathD = (pts: Pt[]) => `M${pts.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join('L')}Z`;
