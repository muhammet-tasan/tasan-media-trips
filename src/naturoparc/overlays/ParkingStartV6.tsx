// NaturOparC overlay 01 (approved 2026-11-29, TASAN Playful Documentary Style V6): "Angekommen, der Rundgang beginnt".
// Timeline: user marker 27, 00:00:35:11 (draft 1124, segment 9 = 00:00:35:11-00:00:37:12). 2.0 s (60 frames @30) fits segment 9.
// Staging: one direction (up-right into the scene): three prints -> orange stepping dots -> phrase "Los geht's!" (accent "!").
// Beat sheet (frames): 0 / 6 / 12 steps (+ gravel dust) · 12-24 dots · 10 "Los" · 14 "geht's" · 19 "!" ·
// phrase fully readable 26-50 · 46-58 staggered exit. Sound: scripts/naturoparc/make-parking-sfx-v6.py (same frames).
// Composition sits in the free gravel strip bottom-left (clear of the white SUV and trees through the whole pan).
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { DustPuff } from '../../components/playful/DustPuff';
import { PlayfulPhrase } from '../../components/playful/PlayfulPhrase';
import { ShoePrint } from '../../components/playful/ShoePrint';
import { SteppingDots } from '../../components/playful/SteppingDots';
import { CURVE, prog } from '../../components/playful/tokens';

export const PARKING_V6_DURATION = 60;

const DIR = { x: 0.82, y: -0.57 }; // walking direction on screen
const PERP = { x: 0.57, y: 0.82 };
const FIRST = { x: 205, y: 1000 };
const STEP = 118;
const ROT = (Math.atan2(DIR.x, -DIR.y) * 180) / Math.PI;

const prints = [0, 1, 2].map((i) => {
	const side = i % 2 === 0 ? -1 : 1; // left, right, left
	return {
		x: FIRST.x + DIR.x * STEP * i + PERP.x * 15 * side,
		y: FIRST.y + DIR.y * STEP * i + PERP.y * 15 * side,
		w: 44 - i * 3,
		at: i * 6,
		rot: ROT - 6 + side * 5, // slight toe-out
		right: i % 2 === 1,
	};
});

const DOTS = { a: { x: 450, y: 852 }, b: { x: 478, y: 892 }, c: { x: 506, y: 905 }, d: { x: 540, y: 916 } };
const TEXT = { left: 560, top: 800 };

export const ParkingStartV6: React.FC = () => {
	const frame = useCurrentFrame();
	const exitOf = (from: number, dur = 8) => 1 - CURVE.exit(prog(frame, from, from + dur));

	return (
		<AbsoluteFill>
			{/* ground dust at each step (secondary action) */}
			{prints.map((p, i) => {
				const t = prog(frame, p.at, p.at + 12);
				if (t <= 0 || t >= 1) return null;
				const size = 40 + 46 * CURVE.enter(t);
				return (
					<div key={`d${i}`} style={{ position: 'absolute', left: Math.round(p.x - DIR.x * 26 - size / 2), top: Math.round(p.y + 34 - size * 0.3 + 8 * t) }}>
						<DustPuff size={size} opacity={0.42 * (1 - t)} />
					</div>
				);
			})}

			{/* prints: soft press (110 % -> 100 %), oldest leaves first */}
			{prints.map((p, i) => {
				if (frame < p.at) return null;
				const t = CURVE.enter(prog(frame, p.at, p.at + 7));
				const o = Math.min(1, prog(frame, p.at, p.at + 3) * 1.2) * exitOf(46 + i * 2, 7) * 0.95;
				return (
					<div key={i} style={{ position: 'absolute', left: Math.round(p.x - p.w / 2), top: Math.round(p.y - (p.w * 124) / 100), transform: `scaleY(0.86) rotate(${p.rot}deg) scale(${1.1 - 0.1 * t})`, transformOrigin: '50% 50%' }}>
						<ShoePrint width={p.w} right={p.right} opacity={o} />
					</div>
				);
			})}

			{/* stepping dots: link from the last print to the phrase */}
			<SteppingDots frame={frame} path={DOTS} startAt={12} exitFrom={46} />

			{/* key phrase, rising 2 degrees along the walking direction */}
			<PlayfulPhrase
				frame={frame}
				words={[
					{ text: 'Los', at: 10 },
					{ text: 'geht’s', at: 14 },
				]}
				accent={{ text: '!', at: 19 }}
				exitFrom={50}
				style={{ position: 'absolute', left: TEXT.left, top: TEXT.top, transform: 'rotate(-2deg)', transformOrigin: '0% 100%' }}
			/>
		</AbsoluteFill>
	);
};
