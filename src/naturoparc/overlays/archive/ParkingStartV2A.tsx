// V2 variant A "Einparken": small stylised car glides in, settles next to a P badge, a quiet label "Los geht's!" appears.
// 2.0 s (60 frames @30). Max 3 visible elements. Beat sheet (frames): 0 whoosh / car glides in · 16 stop ("tok") ·
// 12-24 P badge · 26 label + two soft notes · 50-60 exit. Provisional style: see comic/tokens.ts.
import React from 'react';
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COMIC } from './comic/tokens';
import { ComicCar, LabelPill, PBadge, SoftShadow, ease, prog } from './comic/parts';

export const PARKING_V2A_DURATION = 60;
const CAR_W = 250;
const GROUND = 1080 - COMIC.margin.bottom;
const CAR_X = COMIC.margin.left;

export const ParkingStartV2A: React.FC = () => {
	const frame = useCurrentFrame();
	const { fps } = useVideoConfig();
	const exit = 1 - ease(prog(frame, 50, 60));

	const slide = ease(prog(frame, 0, 16));
	const x = -CAR_W - 40 + (CAR_X + CAR_W + 40) * slide;
	const wheelAngle = (((x - (-CAR_W - 40)) / 18.75) * 180) / Math.PI;
	const settle = spring({ frame: frame - 16, fps, config: COMIC.motion.spring });
	const dip = Math.sin(Math.PI * prog(frame, 16, 26)) * 4;
	const pitch = frame >= 16 ? -2.2 * (1 - settle) : 0;

	const badgeIn = ease(prog(frame, 12, 24));
	const labelIn = ease(prog(frame, 26, 38));

	return (
		<AbsoluteFill style={{ opacity: exit }}>
			{/* car + shadow */}
			<div style={{ position: 'absolute', left: Math.round(x), top: GROUND - 125 + dip, transformOrigin: '50% 100%', transform: `rotate(${pitch}deg)` }}>
				<ComicCar width={CAR_W} wheelAngle={wheelAngle} />
			</div>
			<div style={{ position: 'absolute', left: Math.round(x + 6), top: GROUND + 2 }}>
				<SoftShadow width={CAR_W - 12} opacity={ease(prog(frame, 0, 6))} />
			</div>

			{/* P badge */}
			<div style={{ position: 'absolute', left: CAR_X + CAR_W + 40, top: GROUND - 130 + 10 * (1 - badgeIn), opacity: badgeIn }}>
				<PBadge size={76} />
			</div>

			{/* label */}
			<div style={{ position: 'absolute', left: CAR_X, top: GROUND - 125 - 122 + 12 * (1 - labelIn), opacity: labelIn }}>
				<LabelPill text="Los geht's!" size={56} />
			</div>
		</AbsoluteFill>
	);
};
