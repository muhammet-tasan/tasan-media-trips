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

export type FaceMood = 'sad' | 'thirsty' | 'bliss' | 'disgust' | 'puzzled';

/**
 * Reaction face (since 2026-12-04, user request: faces/smileys allowed as reactions; still no faces on animals or people).
 * Flat "pressed" disc in gold (disgust: green tint) with a deep depth layer; features in deep, tongue/blush/tear as accents.
 * `size` = diameter in px. `t` = frames since appearance (drives the tongue wiggle and the tear).
 */
export const Face: React.FC<{ size: number; mood: FaceMood; t?: number; opacity?: number }> = ({ size, mood, t = 0, opacity = 1 }) => {
	const fill = mood === 'disgust' ? c.greenLight : c.gold;
	const st = { stroke: c.deep, strokeWidth: 5.5, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' };
	const wig = Math.sin(t / 2.2);
	let features: React.ReactNode = null;
	if (mood === 'sad') {
		const tear = (t % 26) / 26;
		features = (
			<>
				<path d="M-25 -15 L-9 -21 M25 -15 L9 -21" {...st} />
				<circle cx={-15} cy={-5} r={5.5} fill={c.deep} />
				<circle cx={15} cy={-5} r={5.5} fill={c.deep} />
				<path d="M-16 24 Q0 10 16 24" {...st} />
				<path d={`M19 ${4 + 18 * tear} c3 5 5 8 5 11 a5 5 0 0 1 -10 0 c0 -3 2 -6 5 -11 Z`} fill={c.mist} opacity={1 - tear * 0.6} />
			</>
		);
	} else if (mood === 'thirsty') {
		features = (
			<>
				<path d="M-25 -9 Q-16 -4 -7 -9 M7 -9 Q16 -4 25 -9" {...st} />
				<ellipse cx={0} cy={15} rx={15} ry={11} fill={c.deep} />
				<path d={`M-8 17 L8 17 L8 ${32 + 3 * wig} Q0 ${41 + 3 * wig} -8 ${32 + 3 * wig} Z`} fill={c.orange} transform={`rotate(${6 * wig} 0 17)`} />
				<path d={`M33 -30 c4 6 7 10 7 14 a7 7 0 0 1 -14 0 c0 -4 3 -8 7 -14 Z`} fill={c.mist} transform={`translate(0 ${3 * Math.abs(wig)})`} />
			</>
		);
	} else if (mood === 'bliss') {
		features = (
			<>
				<path d="M-25 -5 Q-16 -16 -7 -5 M7 -5 Q16 -16 25 -5" {...st} />
				<path d="M-21 10 Q0 34 21 10 Z" fill={c.deep} stroke={c.deep} strokeWidth={4} strokeLinejoin="round" />
				<path d="M-9 20 Q0 28 9 20 Q0 17 -9 20 Z" fill={c.orange} />
				<circle cx={-29} cy={9} r={6.5} fill={c.orange} opacity={0.55} />
				<circle cx={29} cy={9} r={6.5} fill={c.orange} opacity={0.55} />
			</>
		);
	} else if (mood === 'disgust') {
		features = (
			<>
				<path d="M-26 -17 L-11 -9 L-26 -2 M26 -17 L11 -9 L26 -2" {...st} />
				<path d="M-19 20 q5 -7 10 0 t10 0 t10 0 t9 0" {...st} />
				<path d={`M2 22 L13 22 L13 ${32 + 2 * wig} Q7.5 ${38 + 2 * wig} 2 ${32 + 2 * wig} Z`} fill={c.orange} />
			</>
		);
	} else {
		features = (
			<>
				<path d="M-25 -17 L-9 -17 M8 -24 Q16 -31 25 -23" {...st} />
				<circle cx={-16} cy={-6} r={5.5} fill={c.deep} />
				<circle cx={16} cy={-7} r={6.5} fill={c.deep} />
				<path d="M-11 20 Q2 14 13 15" {...st} />
			</>
		);
	}
	return (
		<svg width={size} height={size} viewBox="-50 -50 100 100" style={{ overflow: 'visible', display: 'block', opacity, filter: SOFT }}>
			<circle cx={1.6} cy={3} r={44} fill={c.deep} />
			<circle cx={0} cy={0} r={44} fill={fill} />
			<path d="M-30 -22 A36 36 0 0 1 -12 -36" stroke={c.ivory} strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.7} />
			{features}
		</svg>
	);
};

/** Air bubble (water scenes): thin ivory ring, faint mist body, glint. `size` = diameter in px. */
export const Bubble: React.FC<{ size: number; opacity?: number }> = ({ size, opacity = 1 }) => (
	<svg width={size} height={size} viewBox="-22 -22 44 44" style={{ overflow: 'visible', display: 'block', opacity, filter: 'drop-shadow(0 1.5px 1.5px rgba(20,35,30,0.45))' }}>
		<circle r={19} fill={c.mist} fillOpacity={0.28} stroke={c.ivory} strokeWidth={3.2} />
		<path d="M-11 -6 A12 12 0 0 1 -4 -12" stroke={c.ivory} strokeWidth={3.4} strokeLinecap="round" fill="none" />
	</svg>
);

/** Egg (nest scenes). `ghost` = dashed ivory outline only ("missing egg"). `size` = height in px. */
export const Egg: React.FC<{ size: number; ghost?: boolean; opacity?: number }> = ({ size, ghost = false, opacity = 1 }) => {
	const d = 'M0 -24 C11 -24 17 -6 17 6 C17 17 9 24 0 24 C-9 24 -17 17 -17 6 C-17 -6 -11 -24 0 -24 Z';
	return (
		<svg width={(size * 36) / 50} height={size} viewBox="-18 -25 36 50" style={{ overflow: 'visible', display: 'block', opacity, filter: SOFT }}>
			{ghost ? (
				<path d={d} fill="none" stroke={c.ivory} strokeWidth={3} strokeDasharray="6 5" strokeLinecap="round" />
			) : (
				<>
					<path d={d} fill={c.deep} transform="translate(1.2 2.2)" />
					<path d={d} fill={c.ivory} />
					<path d="M-9 -6 C-9 -12 -6 -17 -3 -19" stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" fill="none" opacity={0.9} />
					<circle cx={6} cy={8} r={1.8} fill={c.gravel} />
					<circle cx={-4} cy={13} r={1.4} fill={c.gravel} />
				</>
			)}
		</svg>
	);
};

/** Clapping hand (mitten, palm towards the viewer, fingers up), ivory with deep depth layer and an orange cuff. `size` = height. */
export const Hand: React.FC<{ size: number; opacity?: number }> = ({ size, opacity = 1 }) => {
	const d = 'M-14 22 L-16 -6 C-16 -20 -10 -28 -2 -28 C6 -28 12 -22 12 -10 L12 -2 L20 -10 C24 -14 29 -10 26 -5 L14 12 L12 22 Z';
	return (
		<svg width={(size * 46) / 62} height={size} viewBox="-20 -30 48 62" style={{ overflow: 'visible', display: 'block', opacity, filter: SOFT }}>
			<path d={d} fill={c.deep} transform="translate(1.2 2.2)" />
			<path d={d} fill={c.ivory} />
			<rect x={-16} y={20} width={30} height={9} rx={3} fill={c.orange} />
			<path d="M-6 -18 L-6 -4 M2 -20 L2 -4" stroke={c.gravel} strokeWidth={2} strokeLinecap="round" opacity={0.8} />
		</svg>
	);
};
