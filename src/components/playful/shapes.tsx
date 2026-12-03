// Small illustration motifs of the TASAN Playful Documentary Style (PRODUCTION_STANDARDS §12.3): flat, "pressed"
// two-tone shapes with a deep depth layer, no outline, no faces. All colours come from tokens.ts. Each motif is a
// static drawing; position/rotation/scale and timing are animated from outside (see PlayfulScene.tsx).
import React from 'react';
import { PLAYFUL } from './tokens';

const c = PLAYFUL.color;
const SOFT = 'drop-shadow(0 2px 2px rgba(20,35,30,0.30))';

/** Eighth note (music, singing animals). `size` = height in px. */
export const MusicNote: React.FC<{ size: number; color?: string; opacity?: number }> = ({ size, color = c.ivory, opacity = 1 }) => {
	const body = (
		<>
			<ellipse cx={11} cy={47} rx={10.5} ry={7.5} transform="rotate(-22 11 47)" />
			<rect x={17.6} y={6} width={4.4} height={42} rx={2} />
			<path d="M19.8 6 C24 14 36 16 34 30 C33 22 27 19 19.8 18 Z" />
		</>
	);
	return (
		<svg width={(size * 38) / 58} height={size} viewBox="0 0 38 58" style={{ overflow: 'visible', display: 'block', opacity, filter: SOFT }}>
			<g fill={c.deep} transform="translate(1.2 2.2)">{body}</g>
			<g fill={color}>{body}</g>
		</svg>
	);
};

/** Water drop (Mist body, light top, ivory glint). `size` = height in px. `stretch` > 1 elongates it while falling. */
export const WaterDrop: React.FC<{ size: number; stretch?: number; opacity?: number }> = ({ size, stretch = 1, opacity = 1 }) => {
	const d = 'M0 -24 C6 -13 14 -4 14 6 C14 14 8 20 0 20 C-8 20 -14 14 -14 6 C-14 -4 -6 -13 0 -24 Z';
	return (
		<svg width={(size * 30) / 46} height={size} viewBox="-15 -25 30 46" style={{ overflow: 'visible', display: 'block', opacity, filter: SOFT, transform: `scale(${1 / Math.sqrt(stretch)}, ${stretch})`, transformOrigin: '50% 100%' }}>
			<defs>
				<linearGradient id="playful-drop" x1="0" y1="-24" x2="0" y2="20" gradientUnits="userSpaceOnUse">
					<stop offset="0" stopColor="#9AD2E8" />
					<stop offset="1" stopColor={c.mist} />
				</linearGradient>
			</defs>
			<path d={d} fill={c.deep} transform="translate(1.2 2.2)" />
			<path d={d} fill="url(#playful-drop)" />
			<path d="M-7 2 C-7 -3 -5 -7 -3 -10" stroke={c.ivory} strokeWidth={2.4} strokeLinecap="round" fill="none" opacity={0.85} />
		</svg>
	);
};

/** Four-point sparkle (shine, "freshly groomed"). `size` = width in px. */
export const Sparkle: React.FC<{ size: number; color?: string; opacity?: number }> = ({ size, color = c.orange, opacity = 1 }) => {
	const d = 'M0 -20 C2 -6 6 -2 20 0 C6 2 2 6 0 20 C-2 6 -6 2 -20 0 C-6 -2 -2 -6 0 -20 Z';
	return (
		<svg width={size} height={size} viewBox="-21 -21 42 42" style={{ overflow: 'visible', display: 'block', opacity, filter: SOFT }}>
			<path d={d} fill={c.deep} transform="translate(1 1.8)" />
			<path d={d} fill={color} />
		</svg>
	);
};

/** Heart (affection, "enjoys it"): rounded, slightly asymmetric, deep depth layer + small ivory glint. `size` = width in px. */
export const Heart: React.FC<{ size: number; color?: string; opacity?: number }> = ({ size, color = c.orange, opacity = 1 }) => {
	const d = 'M0 15 C-9 9 -19 1 -19 -7 C-19 -14 -13 -18 -8 -18 C-4 -18 -1 -15 0 -11 C1 -15 4 -18 8.5 -18 C14 -18 19 -13.5 19 -7 C19 1 9 9 0 15 Z';
	return (
		<svg width={size} height={size * 0.9} viewBox="-20 -19 40 36" style={{ overflow: 'visible', display: 'block', opacity, filter: SOFT }}>
			<path d={d} fill={c.deep} transform="translate(1.1 2)" />
			<path d={d} fill={color} />
			<path d="M-13 -9 C-13 -12 -11 -14 -8.5 -14" stroke={c.ivory} strokeWidth={2.2} strokeLinecap="round" fill="none" opacity={color === c.ivory ? 0 : 0.8} />
		</svg>
	);
};

/** Bare footprint (true left/right), toes up; pressed green like ShoePrint, or ivory on dark ground. `width` = sole width in px. */
export const BareFootPrint: React.FC<{ width: number; right?: boolean; opacity?: number; tone?: 'green' | 'ivory' }> = ({ width, right = false, opacity = 1, tone = 'green' }) => {
	const sole = 'M-3 -34 C10 -35 17 -24 15 -10 C13 2 9 8 10 20 C11 33 6 44 -2 44 C-11 44 -15 33 -13 20 C-12 9 -15 0 -16 -12 C-17 -26 -12 -33 -3 -34 Z';
	const toes = [
		[-9, -44, 6.4, 7.4],
		[1, -47, 4.2, 5],
		[8.5, -45, 3.7, 4.3],
		[14, -40.5, 3.2, 3.8],
		[18, -34.5, 2.8, 3.3],
	];
	const shape = (
		<>
			<path d={sole} />
			{toes.map(([x, y, rx, ry], i) => (
				<ellipse key={i} cx={x} cy={y} rx={rx} ry={ry} />
			))}
		</>
	);
	const id = `playful-bare-${tone}-${right ? 'r' : 'l'}`;
	return (
		<svg width={width} height={(width * 100) / 40} viewBox="-20 -54 40 100" style={{ overflow: 'visible', display: 'block', opacity, transform: right ? 'scaleX(-1)' : undefined, filter: SOFT }}>
			<defs>
				<linearGradient id={id} x1="0" y1="-50" x2="0" y2="44" gradientUnits="userSpaceOnUse">
					<stop offset="0" stopColor={tone === 'ivory' ? c.ivory : c.greenLight} />
					<stop offset="1" stopColor={tone === 'ivory' ? '#EFE0C2' : c.green} />
				</linearGradient>
			</defs>
			<g fill={c.deep} transform="translate(1.2 2.2)">{shape}</g>
			<g fill={`url(#${id})`}>{shape}</g>
		</svg>
	);
};

/**
 * Stork in flight, side view, flying left (white body, black flight feathers, orange beak and legs = the accent).
 * `size` = wingspan-independent body length in px. `flap` -1..1 (1 = wings up, -1 = wings down).
 */
export const FlyingStork: React.FC<{ size: number; flap: number; opacity?: number }> = ({ size, flap, opacity = 1 }) => {
	const wing = (
		<g transform={`translate(8 -4) scale(1 ${Math.max(-0.85, Math.min(1, flap))})`}>
			<path d="M-24 0 C-24 -26 -14 -52 -2 -70 L4 -77 L8 -70 L13 -74 L15 -65 L21 -66 C26 -42 30 -18 32 0 Z" fill={c.ivory} />
			<path d="M-2 -70 L4 -77 L8 -70 L13 -74 L15 -65 L21 -66 C26 -42 30 -18 32 0 L19 0 C17 -20 12 -40 3 -56 Z" fill={c.deep} />
		</g>
	);
	return (
		<svg width={size} height={size * 0.8} viewBox="-100 -80 200 160" style={{ overflow: 'visible', display: 'block', opacity, filter: SOFT }}>
			{flap < 0 ? null : wing}
			<g transform="translate(1.2 2.2)" fill={c.deep}>
				<ellipse cx={10} cy={0} rx={38} ry={11} />
				<path d="M-20 -6 C-36 -9 -50 -12 -64 -10 L-64 -1 C-50 -3 -36 0 -20 6 Z" />
			</g>
			<line x1={42} y1={5} x2={98} y2={10} stroke={c.orange} strokeWidth={3.2} strokeLinecap="round" />
			<line x1={42} y1={8} x2={96} y2={16} stroke={c.orange} strokeWidth={3.2} strokeLinecap="round" />
			<path d="M44 -6 L64 -2 L44 7 Z" fill={c.deep} />
			<ellipse cx={10} cy={0} rx={38} ry={11} fill={c.ivory} />
			<path d="M-20 -6 C-36 -9 -50 -12 -64 -10 L-64 -1 C-50 -3 -36 0 -20 6 Z" fill={c.ivory} />
			<circle cx={-66} cy={-5.5} r={6.5} fill={c.ivory} />
			<path d="M-71 -9 L-100 -4 L-71 -2 Z" fill={c.orange} />
			{flap < 0 ? wing : null}
		</svg>
	);
};
