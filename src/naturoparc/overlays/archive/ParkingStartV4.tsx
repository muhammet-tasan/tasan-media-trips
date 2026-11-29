// V4 "Angekommen, Rundgang beginnt": three shoe prints step diagonally into the scene (arrival is done, we walk now),
// a single tangerine brush stroke sweeps after them, "Los geht's!" rises in two beats (italic editorial serif, cream,
// only the "!" is the accent). No faces, no vehicles. 1.8 s (54 frames @30).
// Beat sheet (frames): 0 / 6 / 12 steps · 16-32 brush stroke · 20 "Los" · 25 "geht's!" · 42-54 exit (staggered fade).
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { BrushStroke, ShoePrint, V4_PHRASE_FONT } from './v4/parts';
import { V4, easeOutCubic, easeOutExpo, prog } from './v4/tokens';

export const PARKING_V4_DURATION = 54;

const DIR = { x: 0.85, y: -0.53 }; // walking direction (up and right into the scene)
const PERP = { x: 0.53, y: 0.85 };
const START = { x: 215, y: 995 };
const STEP = 150;
const ROT = (Math.atan2(DIR.x, -DIR.y) * 180) / Math.PI; // toe points along DIR

const prints = [0, 1, 2].map((i) => {
	const side = i % 2 === 0 ? -1 : 1; // left, right, left
	return {
		x: START.x + DIR.x * STEP * i + PERP.x * 30 * side,
		y: START.y + DIR.y * STEP * i + PERP.y * 30 * side,
		scale: 1.75 - i * 0.1,
		at: i * V4.motion.stagger,
		rot: ROT + side * 4,
	};
});

const BRUSH = { a: { x: 610, y: 885 }, b: { x: 800, y: 925 }, c: { x: 1030, y: 862 }, d: { x: 1260, y: 832 } };

export const ParkingStartV4: React.FC = () => {
	const frame = useCurrentFrame();
	const exit = (i: number) => 1 - easeOutCubic(prog(frame, 42 + i * 3, 52 + i * 3));
	const reveal = easeOutExpo(prog(frame, 16, 32));

	const word = (text: React.ReactNode, at: number, rot: number) => {
		const p = easeOutCubic(prog(frame, at, at + 12));
		return (
			<span
				style={{
					display: 'inline-block',
					opacity: p * exit(1),
					transform: `translateY(${(1 - p) * 34 - (1 - exit(1)) * 10}px) rotate(${(1 - p) * rot}deg)`,
					transformOrigin: '0% 100%',
				}}
			>
				{text}
			</span>
		);
	};

	return (
		<AbsoluteFill>
			{/* shoe prints: soft press (slightly bigger, settles), oldest fades first */}
			{prints.map((p, i) => {
				const t = prog(frame, p.at, p.at + 8);
				if (frame < p.at) return null;
				const press = 0.7 + 0.3 * easeOutCubic(t) + 0.1 * Math.sin(Math.PI * t) * (1 - t);
				return (
					<div key={i} style={{ position: 'absolute', left: Math.round(p.x - 45), top: Math.round(p.y - 62), opacity: easeOutCubic(prog(frame, p.at, p.at + 4)) * exit(i) }}>
						<ShoePrint scale={p.scale * press} rotate={p.rot} />
					</div>
				);
			})}

			{/* brush stroke */}
			<BrushStroke {...BRUSH} reveal={reveal} width={V4.line.max} color={V4.color.tangerine} opacity={exit(2)} />

			{/* phrase */}
			<div
				style={{
					position: 'absolute',
					left: 600,
					top: 700,
					fontFamily: V4_PHRASE_FONT,
					fontStyle: 'italic',
					fontWeight: 600,
					fontSize: V4.type.phraseSize,
					lineHeight: 1,
					color: V4.color.cream,
					textShadow: '0 2px 3px rgba(20,32,30,0.55), 0 8px 26px rgba(20,32,30,0.45)',
					whiteSpace: 'nowrap',
					letterSpacing: -1,
				}}
			>
				{word('Los', 20, -3)} {word(<>geht’s<span style={{ color: V4.color.tangerine }}>!</span></>, 25, -3)}
			</div>
		</AbsoluteFill>
	);
};
