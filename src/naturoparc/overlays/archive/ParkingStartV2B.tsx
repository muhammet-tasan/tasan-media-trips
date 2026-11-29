// V2 variant B "Route": a round car badge follows a dotted route (same visual language as the Route Check) to a P pin;
// "Los geht's!" fades in beside it as plain text with a soft shadow, no container. 1.8 s (54 frames @30).
// Max 3 visible elements. Beat sheet: 0 soft whoosh / badge starts · 22 arrival (soft "pop") · 28 text + one note · 46-54 exit.
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { COMIC } from './comic/tokens';
import { CarBadge, COMIC_FONT, PPin, ease, prog } from './comic/parts';

export const PARKING_V2B_DURATION = 54;
const P0 = { x: 200, y: 925 };
const P1 = { x: 400, y: 800 };
const P2 = { x: 700, y: 925 };
const bez = (t: number) => ({
	x: (1 - t) ** 2 * P0.x + 2 * (1 - t) * t * P1.x + t * t * P2.x,
	y: (1 - t) ** 2 * P0.y + 2 * (1 - t) * t * P1.y + t * t * P2.y,
});
const DOTS = 15;

export const ParkingStartV2B: React.FC = () => {
	const frame = useCurrentFrame();
	const exit = 1 - ease(prog(frame, 46, 54));
	const t = ease(prog(frame, 0, 22));
	const pos = bez(t);
	const badgeOut = 1 - ease(prog(frame, 19, 25));
	const pinIn = ease(prog(frame, 21, 31));
	const textIn = ease(prog(frame, 28, 38));

	return (
		<AbsoluteFill style={{ opacity: exit }}>
			{/* dotted route */}
			<svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
				{Array.from({ length: DOTS }).map((_, i) => {
					const ti = (i + 0.5) / DOTS;
					const p = bez(ti);
					const shown = Math.min(1, ease((t - ti * 0.92) * 9));
					return <circle key={i} cx={p.x} cy={p.y} r={5.5 * shown} fill={COMIC.color.cream} stroke={COMIC.color.ink} strokeWidth={2.5} opacity={shown} />;
				})}
			</svg>

			{/* travelling car badge */}
			<div style={{ position: 'absolute', left: Math.round(pos.x - 42), top: Math.round(pos.y - 42 - 6 * Math.sin(Math.PI * t)), opacity: badgeOut, transform: `scale(${0.85 + 0.15 * badgeOut})` }}>
				<CarBadge size={84} />
			</div>

			{/* destination pin */}
			<div style={{ position: 'absolute', left: P2.x - 46, top: P2.y - 115 + 8 * (1 - pinIn), opacity: pinIn }}>
				<PPin size={92} />
			</div>

			{/* text */}
			<div
				style={{
					position: 'absolute',
					left: P2.x + 70,
					top: P2.y - 98 + 10 * (1 - textIn),
					opacity: textIn,
					fontFamily: COMIC_FONT,
					fontWeight: COMIC.type.weight,
					fontSize: 66,
					lineHeight: 1,
					color: COMIC.color.ink,
					textShadow: '0 0 6px rgba(247,241,227,0.95), 0 0 12px rgba(247,241,227,0.9), 0 0 2px rgba(247,241,227,1)',
					whiteSpace: 'nowrap',
				}}
			>
				Los geht's!
			</div>
		</AbsoluteFill>
	);
};
