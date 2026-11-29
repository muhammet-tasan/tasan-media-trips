// TASAN Editorial Playful V4 parts (provisional): flat shapes, soft shadow, one brush stroke, no faces.
import React from 'react';
import { loadFont as loadFraunces } from '@remotion/google-fonts/Fraunces';
import { V4 } from './tokens';

const { fontFamily: FRAUNCES } = loadFraunces('italic', { weights: ['600'], subsets: ['latin', 'latin-ext'] });
export const V4_PHRASE_FONT = FRAUNCES;

/** Stylised shoe print (forefoot + heel), toe pointing up (-y), centred at 0,0. ~96 units long. */
export const ShoePrint: React.FC<{ scale: number; rotate: number; opacity?: number }> = ({ scale, rotate, opacity = 1 }) => (
	<svg width={90} height={110} viewBox="-45 -62 90 110" style={{ overflow: 'visible', display: 'block', opacity, transform: `rotate(${rotate}deg) scale(${scale})`, filter: 'drop-shadow(0 3px 3px rgba(20,32,30,0.35))' }}>
		<g fill={V4.color.forest} stroke={V4.color.cream} strokeWidth={3.5} strokeLinejoin="round">
			<path d="M-22 -18 C-25 -44 -11 -58 2 -58 C16 -58 27 -42 22 -18 C20 -4 12 4 0 4 C-12 4 -20 -4 -22 -18 Z" />
			<path d="M-15 16 C-15 8 -7 10 0 10 C8 10 15 8 15 16 C16 32 8 40 0 40 C-8 40 -16 32 -15 16 Z" />
		</g>
		<g stroke={V4.color.cream} strokeWidth={3} strokeLinecap="round" fill="none" opacity={0.45}>
			<path d="M-10 -34 Q0 -40 12 -34" />
			<path d="M-12 -22 Q0 -28 14 -22" />
			<path d="M-11 -10 Q0 -16 12 -10" />
		</g>
	</svg>
);

type P = { x: number; y: number };
const cubic = (t: number, a: P, b: P, c: P, d: P): P => {
	const u = 1 - t;
	return {
		x: u * u * u * a.x + 3 * u * u * t * b.x + 3 * u * t * t * c.x + t * t * t * d.x,
		y: u * u * u * a.y + 3 * u * u * t * b.y + 3 * u * t * t * c.y + t * t * t * d.y,
	};
};

/** Tapered brush stroke along a cubic Bezier, revealed up to `reveal` (0..1); the head is always tapered. */
export const BrushStroke: React.FC<{ a: P; b: P; c: P; d: P; reveal: number; width: number; color: string; opacity?: number }> = ({ a, b, c, d, reveal, width, color, opacity = 1 }) => {
	if (reveal <= 0.01) return null;
	const N = 48;
	const left: P[] = [];
	const right: P[] = [];
	for (let i = 0; i <= N; i++) {
		const t = (i / N) * reveal;
		const p = cubic(t, a, b, c, d);
		const p2 = cubic(Math.min(1, t + 0.01), a, b, c, d);
		const p1 = cubic(Math.max(0, t - 0.01), a, b, c, d);
		const dx = p2.x - p1.x;
		const dy = p2.y - p1.y;
		const len = Math.hypot(dx, dy) || 1;
		const nx = -dy / len;
		const ny = dx / len;
		const u = i / N;
		const w = (width / 2) * Math.pow(Math.sin(Math.PI * Math.min(1, u * 0.96 + 0.02)), 0.7);
		left.push({ x: p.x + nx * w, y: p.y + ny * w });
		right.push({ x: p.x - nx * w, y: p.y - ny * w });
	}
	const d_ = `M${left.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' L')} L${right.reverse().map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' L')} Z`;
	return (
		<svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity, filter: 'drop-shadow(0 3px 4px rgba(20,32,30,0.30))' }}>
			<path d={d_} fill={color} />
		</svg>
	);
};
