// Pressed sneaker print (true left/right), toe up. Part of the TASAN Playful Documentary Style (PRODUCTION_STANDARDS §12).
// Layers: deep depth (offset), green body with lighter top, ivory zig-zag lugs. Rotate/foreshorten from outside
// (e.g. transform: scaleY(0.86) rotate(angle)), place with left/top. Width = foot width in px (length = 2.5 x width).
import React from 'react';
import { PLAYFUL } from './tokens';

const FORE = 'M-2 -60 C14 -61 24 -46 24 -28 C24 -15 21 -6 18 4 L-14 4 C-21 -4 -25 -16 -24 -30 C-23 -47 -14 -60 -2 -60 Z';
const HEEL = 'M-14 11 C-15 7 -7 6 1 6 C9 6 16 7 15 11 C17 30 11 52 1 52 C-10 52 -16 30 -14 11 Z';

export const ShoePrint: React.FC<{ width: number; right?: boolean; opacity?: number }> = ({ width, right = false, opacity = 1 }) => {
	const c = PLAYFUL.color;
	const id = `playful-print-${right ? 'r' : 'l'}`;
	return (
		<svg width={width} height={(width * 124) / 50} viewBox="-25 -62 50 124" style={{ overflow: 'visible', display: 'block', opacity, transform: right ? 'scaleX(-1)' : undefined, filter: 'drop-shadow(0 2px 2px rgba(20,35,30,0.30))' }}>
			<defs>
				<linearGradient id={id} x1="0" y1="-60" x2="0" y2="52" gradientUnits="userSpaceOnUse">
					<stop offset="0" stopColor={c.greenLight} />
					<stop offset="1" stopColor={c.green} />
				</linearGradient>
			</defs>
			<g fill={c.deep} transform="translate(1.2 2.2)">
				<path d={FORE} />
				<path d={HEEL} />
			</g>
			<g fill={`url(#${id})`}>
				<path d={FORE} />
				<path d={HEEL} />
			</g>
			<g stroke={c.ivory} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={0.5}>
				<path d="M-14 -40 L-6 -45 L2 -40 L10 -45 L16 -41" />
				<path d="M-18 -28 L-9 -33 L0 -28 L9 -33 L18 -29" />
				<path d="M-19 -16 L-9 -21 L0 -16 L9 -21 L18 -17" />
				<path d="M-14 -5 L-7 -9 L0 -5 L7 -9 L13 -6" />
				<path d="M-8 22 L0 18 L8 22" />
				<path d="M-8.5 33 L0 29 L8.5 33" />
			</g>
		</svg>
	);
};
