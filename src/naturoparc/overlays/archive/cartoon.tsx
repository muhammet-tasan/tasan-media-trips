// Cartoon/sticker primitives for the playful NaturOparC overlays (kid-friendly, colourful, almost no text).
// Pilot: ParkingStart.tsx. Not registered in the library catalog yet: style is still being judged by the user.
// All motion is derived from the current frame (deterministic; safe for parallel render tabs).
import React from 'react';
import { random, spring } from 'remotion';
import { CLAMP, easeOutCubic } from '../../../components/shared';

export const COLORS = {
	coral: '#FF5A4F',
	sun: '#FFD23F',
	sky: '#8FD8FF',
	mint: '#3DDC97',
	pink: '#FF7EB6',
	violet: '#8B6BFF',
	blue: '#2F6FED',
	navy: '#23294A',
	white: '#FFFFFF',
	orange: '#FF9F1C',
};

export const CONFETTI_COLORS = [COLORS.coral, COLORS.sun, COLORS.mint, COLORS.pink, COLORS.violet, COLORS.sky, COLORS.orange];

/** Bouncy pop 0 -> 1 (small overshoot) starting at frame `at`. */
export const pop = (frame: number, fps: number, at: number, damping = 9, stiffness = 170) =>
	spring({ frame: frame - at, fps, config: { damping, stiffness, mass: 0.7 } });

/** Linear progress 0..1 between two frames. */
export const prog = (frame: number, from: number, to: number) => Math.min(1, Math.max(0, (frame - from) / (to - from)));

export const ease = (t: number) => easeOutCubic(Math.min(1, Math.max(0, t)));

/** Cartoon car (side view, facing right). viewBox 0 0 400 240. `wheelAngle` in degrees. */
export const CartoonCar: React.FC<{ wheelAngle: number; width?: number; blink?: boolean }> = ({ wheelAngle, width = 460, blink = false }) => {
	const bodyPath = 'M24 150 Q24 110 66 108 L104 104 Q126 52 176 50 L252 50 Q298 52 318 104 L350 112 Q380 118 380 152 L380 168 Q380 184 362 184 L42 184 Q24 184 24 168 Z';
	const windowPath = 'M122 104 Q138 70 176 68 L206 68 L206 104 Z M222 68 L252 68 Q282 70 296 104 L222 104 Z';
	const Wheel: React.FC<{ cx: number; outline?: boolean }> = ({ cx, outline }) =>
		outline ? (
			<circle cx={cx} cy={188} r={42} fill={COLORS.white} stroke={COLORS.white} strokeWidth={14} />
		) : (
			<g transform={`translate(${cx} 188) rotate(${wheelAngle})`}>
				<circle r={40} fill={COLORS.navy} stroke={COLORS.navy} strokeWidth={4} />
				<circle r={20} fill={COLORS.sun} stroke={COLORS.navy} strokeWidth={4} />
				{[0, 72, 144, 216, 288].map((a) => (
					<line key={a} x1={0} y1={0} x2={0} y2={-16} stroke={COLORS.navy} strokeWidth={5} strokeLinecap="round" transform={`rotate(${a})`} />
				))}
			</g>
		);
	return (
		<svg width={width} height={(width * 240) / 400} viewBox="0 0 400 240" style={{ overflow: 'visible' }}>
			{/* white sticker halo */}
			<g>
				<path d={bodyPath} fill={COLORS.white} stroke={COLORS.white} strokeWidth={26} strokeLinejoin="round" />
				<Wheel cx={110} outline />
				<Wheel cx={298} outline />
			</g>
			{/* colour pass */}
			<path d={bodyPath} fill={COLORS.coral} stroke={COLORS.navy} strokeWidth={6} strokeLinejoin="round" />
			<path d="M24 150 L380 150" stroke={COLORS.sun} strokeWidth={14} strokeLinecap="round" opacity={0.95} />
			<path d={windowPath} fill={COLORS.sky} stroke={COLORS.navy} strokeWidth={6} strokeLinejoin="round" />
			<path d="M140 98 Q150 80 168 76" stroke={COLORS.white} strokeWidth={6} strokeLinecap="round" fill="none" opacity={0.85} />
			{/* headlight = eye */}
			<circle cx={352} cy={132} r={16} fill={COLORS.white} stroke={COLORS.navy} strokeWidth={5} />
			{blink ? (
				<path d="M342 132 Q352 140 362 132" stroke={COLORS.navy} strokeWidth={5} fill="none" strokeLinecap="round" />
			) : (
				<circle cx={356} cy={132} r={7} fill={COLORS.navy} />
			)}
			<circle cx={40} cy={134} r={9} fill={COLORS.orange} stroke={COLORS.navy} strokeWidth={4} />
			<Wheel cx={110} />
			<Wheel cx={298} />
		</svg>
	);
};

/** Parking sign with pole, grows from its base. */
export const ParkingSign: React.FC<{ scale: number }> = ({ scale }) => (
	<svg width={190} height={300} viewBox="0 0 190 300" style={{ overflow: 'visible', transformOrigin: '95px 296px', transform: `scale(${scale})` }}>
		<rect x={84} y={120} width={22} height={176} rx={8} fill={COLORS.white} stroke={COLORS.white} strokeWidth={14} />
		<rect x={84} y={120} width={22} height={176} rx={8} fill="#9AA3B5" stroke={COLORS.navy} strokeWidth={5} />
		<rect x={10} y={10} width={170} height={170} rx={34} fill={COLORS.white} stroke={COLORS.white} strokeWidth={22} />
		<rect x={10} y={10} width={170} height={170} rx={34} fill={COLORS.blue} stroke={COLORS.sun} strokeWidth={9} />
		<rect x={10} y={10} width={170} height={170} rx={34} fill="none" stroke={COLORS.navy} strokeWidth={4} />
		<text x={95} y={140} textAnchor="middle" fontFamily="Lilita One, Fredoka, Comic Sans MS, sans-serif" fontSize={140} fill={COLORS.white} stroke={COLORS.navy} strokeWidth={4} paintOrder="stroke">
			P
		</text>
	</svg>
);

/** Cute paw print (toes up, rotate to point the way). */
export const Footprint: React.FC<{ color: string; scale: number; rotate?: number }> = ({ color, scale, rotate = 0 }) => {
	const toes = [
		{ cx: 18, cy: 34, rx: 11, ry: 15, r: -28 },
		{ cx: 40, cy: 16, rx: 11, ry: 16, r: -8 },
		{ cx: 64, cy: 16, rx: 11, ry: 16, r: 8 },
		{ cx: 86, cy: 34, rx: 11, ry: 15, r: 28 },
	];
	const pad = 'M52 40 Q76 40 88 66 Q96 88 74 94 Q52 88 30 94 Q8 88 16 66 Q28 40 52 40 Z';
	return (
		<svg width={104} height={104} viewBox="0 0 104 104" style={{ overflow: 'visible', transform: `rotate(${rotate}deg) scale(${scale})` }}>
			<g fill={COLORS.white} stroke={COLORS.white} strokeWidth={14} strokeLinejoin="round">
				{toes.map((t, i) => (
					<ellipse key={i} cx={t.cx} cy={t.cy} rx={t.rx} ry={t.ry} transform={`rotate(${t.r} ${t.cx} ${t.cy})`} />
				))}
				<path d={pad} />
			</g>
			<g fill={color} stroke={COLORS.navy} strokeWidth={4} strokeLinejoin="round">
				{toes.map((t, i) => (
					<ellipse key={i} cx={t.cx} cy={t.cy} rx={t.rx} ry={t.ry} transform={`rotate(${t.r} ${t.cx} ${t.cy})`} />
				))}
				<path d={pad} />
			</g>
		</svg>
	);
};

export const Sparkle: React.FC<{ size: number; color: string; rotate?: number }> = ({ size, color, rotate = 0 }) => (
	<svg width={size} height={size} viewBox="-50 -50 100 100" style={{ overflow: 'visible', transform: `rotate(${rotate}deg)` }}>
		<path d="M0 -46 Q6 -6 46 0 Q6 6 0 46 Q-6 6 -46 0 Q-6 -6 0 -46 Z" fill={color} stroke={COLORS.white} strokeWidth={8} strokeLinejoin="round" />
	</svg>
);

/** Deterministic confetti burst from (cx, cy), starting at frame `at`. */
export const ConfettiBurst: React.FC<{ frame: number; at: number; cx: number; cy: number; count?: number; seed?: string; life?: number }> = ({
	frame,
	at,
	cx,
	cy,
	count = 28,
	seed = 'c',
	life = 30,
}) => {
	const t = frame - at;
	if (t < 0 || t > life) return null;
	const p = t / life;
	return (
		<>
			{Array.from({ length: count }).map((_, i) => {
				const ang = random(`${seed}a${i}`) * Math.PI * 2;
				const speed = 320 + random(`${seed}s${i}`) * 640;
				const dist = speed * ease(p * 1.15);
				const grav = 380 * p * p;
				const x = cx + Math.cos(ang) * dist;
				const y = cy + Math.sin(ang) * dist * 0.8 + grav;
				const w = 22 + random(`${seed}w${i}`) * 22;
				const h = 12 + random(`${seed}h${i}`) * 12;
				const rot = random(`${seed}r${i}`) * 360 + t * (random(`${seed}v${i}`) * 28 - 14);
				const circle = i % 4 === 0;
				return (
					<div
						key={i}
						style={{
							position: 'absolute',
							left: Math.round(x),
							top: Math.round(y),
							width: w,
							height: circle ? w : h,
							borderRadius: circle ? '50%' : 4,
							background: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
							border: `3px solid ${COLORS.white}`,
							opacity: 1 - Math.max(0, (p - 0.7) / 0.3),
							transform: `translate(-50%,-50%) rotate(${rot}deg)`,
						}}
					/>
				);
			})}
		</>
	);
};

/** Puff of dust (white cloud) at (x, y), growing and fading. */
export const Puff: React.FC<{ x: number; y: number; t: number; size?: number; dx?: number; dy?: number }> = ({ x, y, t, size = 60, dx = 0, dy = -20 }) => {
	if (t < 0 || t > 1) return null;
	const s = size * (0.5 + ease(t) * 1.1);
	return (
		<div
			style={{
				position: 'absolute',
				left: Math.round(x + dx * ease(t)),
				top: Math.round(y + dy * ease(t)),
				width: s,
				height: s,
				borderRadius: '50%',
				background: COLORS.white,
				border: `4px solid ${COLORS.sky}`,
				opacity: (1 - t) * 0.95,
				transform: 'translate(-50%,-50%)',
			}}
		/>
	);
};

export { CLAMP };
