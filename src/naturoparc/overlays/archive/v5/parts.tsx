// TASAN Playful Documentary V5 parts (provisional): refined shoe print, tapered motion line, ground dust, text scrim.
import React from 'react';
import { loadFont as loadManrope } from '@remotion/google-fonts/Manrope';
import { loadFont as loadOutfit } from '@remotion/google-fonts/Outfit';
import { V5 } from './tokens';

const manrope = loadManrope('normal', { weights: ['700', '800'], subsets: ['latin', 'latin-ext'] });
const outfit = loadOutfit('normal', { weights: ['600', '700'], subsets: ['latin', 'latin-ext'] });
export const V5_FONTS = { manrope: manrope.fontFamily, outfit: outfit.fontFamily };

/** Sneaker print, toe up (-y), 46 x 124 units: forefoot + heel with an arch gap, subtle lugs, no heavy outline. */
export const ShoePrintV5: React.FC<{ width: number; opacity?: number }> = ({ width, opacity = 1 }) => (
	<svg width={width} height={(width * 124) / 46} viewBox="-23 -62 46 124" style={{ overflow: 'visible', display: 'block', opacity, filter: V5.shadow.shape }}>
		<g fill={V5.color.forest}>
			<path d="M0 -60 C16 -60 24 -45 24 -28 C24 -14 20 -4 17 4 L-17 4 C-20 -4 -24 -14 -24 -28 C-24 -45 -16 -60 0 -60 Z" />
			<path d="M-15 11 C-16 7 -8 6 0 6 C8 6 16 7 15 11 C17 30 11 52 0 52 C-11 52 -17 30 -15 11 Z" />
		</g>
		<g stroke={V5.color.cream} strokeWidth={1.6} strokeLinecap="round" fill="none" opacity={0.34}>
			<path d="M-12 -45 Q0 -50 12 -45" />
			<path d="M-17 -34 Q0 -40 17 -34" />
			<path d="M-19 -23 Q0 -29 19 -23" />
			<path d="M-17 -12 Q0 -18 17 -12" />
			<path d="M-8 20 Q0 17 8 20" />
			<path d="M-8.5 31 Q0 28 8.5 31" />
			<path d="M-8 42 Q0 39 8 42" />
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

/** Tapered line along a cubic Bezier: grows from the start (`reveal` 0..1), thin at both ends, head always tapered. */
export const MotionLine: React.FC<{ a: P; b: P; c: P; d: P; reveal: number; fade?: number; width: number; color: string; opacity?: number }> = ({ a, b, c, d, reveal, fade = 0, width, color, opacity = 1 }) => {
	if (reveal <= 0.01) return null;
	const N = 56;
	const startAt = fade; // tail retracts after the head has landed
	const left: P[] = [];
	const right: P[] = [];
	for (let i = 0; i <= N; i++) {
		const u = i / N;
		const t = startAt + (reveal - startAt) * u;
		const p = cubic(t, a, b, c, d);
		const p2 = cubic(Math.min(1, t + 0.01), a, b, c, d);
		const p1 = cubic(Math.max(0, t - 0.01), a, b, c, d);
		const len = Math.hypot(p2.x - p1.x, p2.y - p1.y) || 1;
		const nx = -(p2.y - p1.y) / len;
		const ny = (p2.x - p1.x) / len;
		const w = (width / 2) * Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, u * 0.96 + 0.02))), 0.8);
		left.push({ x: p.x + nx * w, y: p.y + ny * w });
		right.push({ x: p.x - nx * w, y: p.y - ny * w });
	}
	const pts = (arr: P[]) => arr.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' L');
	return (
		<svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity, filter: V5.shadow.shape }}>
			<path d={`M${pts(left)} L${pts([...right].reverse())} Z`} fill={color} />
		</svg>
	);
};

/** Soft dust puff (gradient, no outline) for ground contact. */
export const DustPuff: React.FC<{ size: number; opacity: number }> = ({ size, opacity }) => (
	<div style={{ width: size, height: size * 0.62, borderRadius: '50%', background: `radial-gradient(ellipse at center, ${V5.color.gravel} 0%, rgba(217,201,168,0.0) 70%)`, opacity }} />
);

/** Very soft dark pool behind text (no box): lifts light text off bright ground. */
export const Scrim: React.FC<{ width: number; height: number; opacity: number }> = ({ width, height, opacity }) => (
	<div style={{ width, height, borderRadius: '50%', background: 'radial-gradient(ellipse at center, rgba(14,24,22,0.34) 0%, rgba(14,24,22,0.0) 70%)', opacity }} />
);
