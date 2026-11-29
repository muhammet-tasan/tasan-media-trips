// Provisional TASAN Comic building blocks (V2). Flat shapes, one ink contour, soft shadow, muted palette.
import React from 'react';
import { loadFont } from '@remotion/google-fonts/Fredoka';
import { easeOutCubic } from '../../../../components/shared';
import { COMIC } from './tokens';

const { fontFamily: FREDOKA } = loadFont('normal', { weights: ['500', '600', '700'], subsets: ['latin', 'latin-ext'] });
export const COMIC_FONT = FREDOKA;

const C = COMIC.color;
const SW = COMIC.stroke;

export const prog = (frame: number, from: number, to: number) => Math.min(1, Math.max(0, (frame - from) / (to - from)));
export const ease = (t: number) => easeOutCubic(Math.min(1, Math.max(0, t)));
/** 1 inside the hold window, eased in/out at both ends. */
export const inOut = (frame: number, inFrom: number, inTo: number, outFrom: number, outTo: number) =>
	ease(prog(frame, inFrom, inTo)) * (1 - ease(prog(frame, outFrom, outTo)));

/** Soft elliptical ground shadow. */
export const SoftShadow: React.FC<{ width: number; opacity?: number }> = ({ width, opacity = 1 }) => (
	<div style={{ width, height: width * 0.1, borderRadius: '50%', background: COMIC.shadow, filter: 'blur(4px)', opacity }} />
);

/** Small stylised hatchback, facing right. 240 x 120 viewBox. */
export const ComicCar: React.FC<{ width: number; wheelAngle: number }> = ({ width, wheelAngle }) => {
	const body = 'M12 84 Q12 62 34 58 L58 54 Q72 30 104 28 L150 28 Q178 30 192 56 L212 62 Q228 66 228 84 L228 94 Q228 100 220 100 L20 100 Q12 100 12 94 Z';
	const Wheel: React.FC<{ cx: number }> = ({ cx }) => (
		<g transform={`translate(${cx} 100) rotate(${wheelAngle})`}>
			<circle r={18} fill={C.ink} />
			<circle r={8} fill={C.mist} stroke={C.cream} strokeWidth={2} />
			<circle r={2.2} cx={0} cy={-4.5} fill={C.cream} />
		</g>
	);
	return (
		<svg width={width} height={(width * 120) / 240} viewBox="0 0 240 120" style={{ overflow: 'visible', display: 'block' }}>
			<path d={body} fill={C.terracotta} stroke={C.ink} strokeWidth={SW} strokeLinejoin="round" />
			<path d="M74 54 Q84 40 104 38 L124 38 L124 56 Z M134 38 L150 38 Q166 40 176 56 L134 56 Z" fill={C.mist} stroke={C.ink} strokeWidth={SW} strokeLinejoin="round" />
			<path d="M20 78 L216 78" stroke={C.cream} strokeWidth={4} strokeLinecap="round" opacity={0.85} />
			<rect x={216} y={68} width={12} height={9} rx={4} fill={C.mustard} stroke={C.ink} strokeWidth={2} />
			<Wheel cx={64} />
			<Wheel cx={176} />
		</svg>
	);
};

/** Parking badge on a short post, grows softly from its base. */
export const PBadge: React.FC<{ size?: number; scale?: number }> = ({ size = 76, scale = 1 }) => (
	<svg width={size} height={size * 1.7} viewBox="0 0 76 130" style={{ overflow: 'visible', display: 'block', transformOrigin: '38px 128px', transform: `scale(${scale})` }}>
		<rect x={35} y={62} width={6} height={66} rx={3} fill={C.ink} />
		<rect x={3} y={3} width={70} height={70} rx={COMIC.radius} fill={C.forest} stroke={C.ink} strokeWidth={SW} />
		<text x={38} y={55} textAnchor="middle" fontFamily={FREDOKA} fontWeight={700} fontSize={48} fill={C.cream}>
			P
		</text>
	</svg>
);

/** Rounded label pill (cream, ink contour) with the short line of text. */
export const LabelPill: React.FC<{ text: string; size?: number }> = ({ text, size = COMIC.type.labelSize }) => (
	<div
		style={{
			display: 'inline-block',
			padding: `${size * 0.16}px ${size * 0.55}px ${size * 0.22}px`,
			borderRadius: 999,
			background: C.cream,
			border: `${SW}px solid ${C.ink}`,
			boxShadow: `0 6px 14px ${COMIC.shadow}`,
			fontFamily: FREDOKA,
			fontWeight: COMIC.type.weight,
			fontSize: size,
			lineHeight: 1.1,
			letterSpacing: COMIC.type.letterSpacing,
			color: C.ink,
			whiteSpace: 'nowrap',
		}}
	>
		{text}
	</div>
);

/** Round route-style badge with a car glyph (reduced variant). */
export const CarBadge: React.FC<{ size?: number }> = ({ size = 84 }) => (
	<svg width={size} height={size} viewBox="0 0 84 84" style={{ display: 'block', overflow: 'visible' }}>
		<circle cx={42} cy={42} r={39} fill={C.cream} stroke={C.ink} strokeWidth={SW} />
		<g transform="translate(14 22) scale(0.24)">
			<path d="M12 84 Q12 62 34 58 L58 54 Q72 30 104 28 L150 28 Q178 30 192 56 L212 62 Q228 66 228 84 L228 94 Q228 100 220 100 L20 100 Q12 100 12 94 Z" fill={C.terracotta} stroke={C.ink} strokeWidth={9} strokeLinejoin="round" />
			<circle cx={64} cy={100} r={20} fill={C.ink} />
			<circle cx={176} cy={100} r={20} fill={C.ink} />
		</g>
	</svg>
);

/** Location pin with P, tip at the bottom centre. */
export const PPin: React.FC<{ size?: number }> = ({ size = 92 }) => (
	<svg width={size} height={size * 1.25} viewBox="0 0 92 115" style={{ display: 'block', overflow: 'visible' }}>
		<path d="M46 110 Q10 70 10 44 A36 36 0 0 1 82 44 Q82 70 46 110 Z" fill={C.forest} stroke={C.ink} strokeWidth={SW} strokeLinejoin="round" />
		<text x={46} y={58} textAnchor="middle" fontFamily={FREDOKA} fontWeight={700} fontSize={42} fill={C.cream}>
			P
		</text>
	</svg>
);
