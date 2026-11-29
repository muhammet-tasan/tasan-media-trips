// V5 "Angekommen, Rundgang beginnt" (refined V4). Staging: everything travels along ONE direction (up-right into the scene),
// prints = the walkers, the thin line = the path continuing under the phrase, the phrase arrives along that same path and settles.
// Composition sits in the free lower-left gravel area (clear of the white SUV and trees through the whole pan).
// Secondary action: soft gravel dust at each step; the line's tail retracts once the phrase has landed; "!" lands last (only accent).
// 2.0 s (60 frames @30), fits inside timeline segment 9 (2.03 s). Beat sheet (frames):
//  0 / 6 / 12 steps · 14-30 line draws under the phrase (cream, thin) · 10 "Los" · 14 "geht's" · 19 "!" · phrase fully readable 26-50 · 46-58 staggered exit.
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { DustPuff, MotionLine, Scrim, ShoePrintV5, V5_FONTS } from './v5/parts';
import { CURVE, V5, prog } from './v5/tokens';

export const PARKING_V5_DURATION = 60;

export type ParkingV5Props = { font?: 'manrope' | 'outfit'; textColor?: 'cream' | 'forest' };

const DIR = { x: 0.82, y: -0.57 };
const PERP = { x: 0.57, y: 0.82 };
const FIRST = { x: 205, y: 1000 };
const STEP = 118;
const ROT = (Math.atan2(DIR.x, -DIR.y) * 180) / Math.PI; // ~55 deg: toe along the walking direction

const prints = [0, 1, 2].map((i) => {
	const side = i % 2 === 0 ? -1 : 1; // left, right, left
	return {
		x: FIRST.x + DIR.x * STEP * i + PERP.x * 15 * side,
		y: FIRST.y + DIR.y * STEP * i + PERP.y * 15 * side,
		w: 40 - i * 3,
		at: i * 6,
		rot: ROT - 6 + side * 5, // slight toe-out, a little less steep than the path
	};
});

const LINE = { a: { x: 452, y: 868 }, b: { x: 520, y: 962 }, c: { x: 820, y: 990 }, d: { x: 1215, y: 950 } };
const TEXT = { left: 540, top: 800 };

export const ParkingStartV5: React.FC<ParkingV5Props> = ({ font = 'outfit', textColor = 'cream' }) => {
	const frame = useCurrentFrame();
	const exitOf = (from: number, dur = 8) => 1 - CURVE.exit(prog(frame, from, from + dur));
	const enter = (at: number, dur: number) => CURVE.enter(prog(frame, at, at + dur));

	const lineReveal = CURVE.sweep(prog(frame, 14, 30));
	const lineTail = Math.min(0.94, CURVE.enter(prog(frame, 34, 48)));

	const word = (content: React.ReactNode, at: number, dur = 12, dx = -36, dy = 16) => {
		const p = enter(at, dur);
		const o = exitOf(50);
		return (
			<span style={{ display: 'inline-block', opacity: Math.min(1, p * 1.4) * o, transform: `translate(${(1 - p) * dx + (1 - o) * 14}px, ${(1 - p) * dy}px)` }}>{content}</span>
		);
	};
	const bangP = CURVE.settle(prog(frame, 19, 29));
	const bangO = exitOf(50);
	const fam = V5_FONTS[font];
	const col = textColor === 'cream' ? V5.color.cream : V5.color.forest;

	return (
		<AbsoluteFill>
			{/* ground dust at each step (secondary action) */}
			{prints.map((p, i) => {
				const t = prog(frame, p.at, p.at + 12);
				if (t <= 0 || t >= 1) return null;
				const size = 40 + 46 * CURVE.enter(t);
				return (
					<div key={`d${i}`} style={{ position: 'absolute', left: Math.round(p.x - DIR.x * 26 - size / 2), top: Math.round(p.y + 34 - size * 0.3 + 8 * t), transform: 'none' }}>
						<DustPuff size={size} opacity={0.42 * (1 - t)} />
					</div>
				);
			})}

			{/* prints (soft press: 108 % -> 100 %, oldest leaves first) */}
			{prints.map((p, i) => {
				if (frame < p.at) return null;
				const t = CURVE.enter(prog(frame, p.at, p.at + 7));
				const press = 1.1 - 0.1 * t;
				const o = Math.min(1, prog(frame, p.at, p.at + 3) * 1.2) * exitOf(46 + i * 2, 7) * 0.93;
				return (
					<div key={i} style={{ position: 'absolute', left: Math.round(p.x - p.w / 2), top: Math.round(p.y - (p.w * 124) / 92), transform: `scaleY(0.86) rotate(${p.rot}deg) scale(${press})`, transformOrigin: '50% 50%' }}>
						<ShoePrintV5 width={p.w} opacity={o} />
					</div>
				);
			})}

			{/* the path the walkers carve: thin forest-green line flowing into the phrase */}
			<MotionLine {...LINE} reveal={lineReveal} fade={lineTail} width={5.5} color={V5.color.cream} opacity={0.85 * exitOf(46, 8)} />

			{/* phrase */}
			<div style={{ position: 'absolute', left: TEXT.left - 120, top: TEXT.top - 70, opacity: enter(10, 10) * exitOf(50) }}>
				{textColor === 'cream' ? <Scrim width={880} height={300} opacity={0.9} /> : null}
			</div>
			<div
				style={{
					position: 'absolute',
					left: TEXT.left,
					top: TEXT.top,
					fontFamily: fam,
					fontWeight: V5.type.weight,
					fontSize: V5.type.size,
					letterSpacing: V5.type.tracking,
					lineHeight: 1,
					color: col,
					textShadow: textColor === 'cream' ? V5.shadow.text : '0 0 10px rgba(255,248,234,0.85), 0 0 3px rgba(255,248,234,0.9)',
					whiteSpace: 'nowrap',
				}}
			>
				{word('Los', 10)}<span style={{ display: 'inline-block', width: '0.2em' }} />
				{word('geht’s', 14)}
				<span
					style={{
						display: 'inline-block',
						color: V5.color.tangerine,
						opacity: Math.min(1, bangP * 1.5) * bangO,
						transform: `translate(${(1 - bangP) * -14}px, ${(1 - bangP) * -20}px) rotate(${(1 - bangP) * -12}deg) scale(${0.7 + 0.3 * bangP})`,
						transformOrigin: '50% 90%',
					}}
				>
					!
				</span>
			</div>
		</AbsoluteFill>
	);
};
