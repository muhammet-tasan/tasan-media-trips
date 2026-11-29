// Row of accent dots along a cubic Bezier that pop in one after another ("stepping stones"): visual link between
// an illustration and the key phrase. Playful Style, §12. Absolute-positioned; place inside a full-frame container.
import React from 'react';
import { CURVE, PLAYFUL, prog } from './tokens';

type P = { x: number; y: number };
const cubic = (t: number, a: P, b: P, c: P, d: P): P => {
	const u = 1 - t;
	return { x: u * u * u * a.x + 3 * u * u * t * b.x + 3 * u * t * t * c.x + t * t * t * d.x, y: u * u * u * a.y + 3 * u * u * t * b.y + 3 * u * t * t * c.y + t * t * t * d.y };
};

export const SteppingDots: React.FC<{
	frame: number;
	path: { a: P; b: P; c: P; d: P };
	startAt: number; // first dot appears (frame)
	exitFrom: number; // first dot leaves (frame)
	count?: number;
	gap?: number; // frames between dots
	radius?: number; // first dot radius in px; each next one is 1.2 px smaller
	color?: string;
}> = ({ frame, path, startAt, exitFrom, count = 4, gap = 2.5, radius = 10, color = PLAYFUL.color.orange }) => (
	<>
		{Array.from({ length: count }).map((_, i) => {
			const t = (i + 0.7) / (count + 0.4);
			const pt = cubic(t, path.a, path.b, path.c, path.d);
			const at = startAt + i * gap;
			const r = (radius - i * 1.2) * CURVE.settle(prog(frame, at, at + 8));
			const out = 1 - CURVE.exit(prog(frame, exitFrom + i * 1.5, exitFrom + i * 1.5 + 7));
			return <div key={i} style={{ position: 'absolute', left: Math.round(pt.x - r), top: Math.round(pt.y - r), width: r * 2, height: r * 2, borderRadius: '50%', background: color, boxShadow: '0 2px 2px rgba(20,35,30,0.30)', opacity: out }} />;
		})}
	</>
);
