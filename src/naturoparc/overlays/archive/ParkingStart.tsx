// NaturOparC overlay 1 (user marker 27, timeline 00:00:35:11): "Auto parkiert – und los geht's zum Rundgang".
// Short (2.4 s), colourful, comic-style, one short text ("Los geht's!"). Transparent overlay for CapCut;
// timing is mirrored by the sound effect (scripts/naturoparc/make-parking-sfx.py).
// Beat sheet (frames @30 fps): 0 whoosh + car drives in · 8 P sign pops · 16 braking (dust) · 26/31 two toots (hops) ·
// 36 footprints start · 44 sticker + confetti + chime · 62 exit · 72 end.
import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { loadFont } from '@remotion/google-fonts/LilitaOne';
import { CartoonCar, COLORS, ConfettiBurst, Footprint, ParkingSign, Puff, Sparkle, ease, pop, prog } from './cartoon';

const { fontFamily: LILITA } = loadFont('normal', { subsets: ['latin', 'latin-ext'] });

export const PARKING_START_DURATION = 72;

const GROUND = 905; // y of the "road" line (1080p design)
const CAR_W = 560;
const CAR_STOP_X = 640; // car centre when parked
const PRINT_COLORS = [COLORS.pink, COLORS.mint, COLORS.sun, COLORS.violet, COLORS.coral, COLORS.sky, COLORS.orange];

export const ParkingStart: React.FC = () => {
	const frame = useCurrentFrame();
	const { fps } = useVideoConfig();

	// Whole-overlay exit (frames 62-72): everything shrinks a little and fades.
	const exit = prog(frame, 62, 72);
	const exitScale = 1 - 0.12 * ease(exit);
	const exitOpacity = 1 - ease(exit);

	// --- Car -------------------------------------------------------------------------------------------------
	const drive = ease(prog(frame, 0, 17)); // 0..1 slide in with decelerating end
	const carX = interpolate(drive, [0, 1], [-340, CAR_STOP_X + 26]) - 26 * ease(prog(frame, 17, 26)); // slight overshoot, settles back
	const driving = frame < 24;
	const wheelAngle = frame * 26 * (driving ? 1 - 0.7 * ease(prog(frame, 14, 24)) : 0) + (driving ? 0 : 24 * 26 * 0.3);
	const bounceDriving = driving ? Math.sin(frame * 1.3) * 5 * (1 - ease(prog(frame, 12, 22))) : 0;
	// braking squash 16-26, toot hops at 26 and 31
	const brake = Math.sin(Math.PI * prog(frame, 16, 27));
	const hop = (at: number) => {
		const p = prog(frame, at, at + 6);
		return p > 0 && p < 1 ? Math.sin(Math.PI * p) * 20 : 0;
	};
	const carLift = bounceDriving + hop(26) + hop(31);
	const squashX = 1 + 0.07 * brake;
	const squashY = 1 - 0.08 * brake;
	const tilt = 3 * brake;
	const blink = frame > 36 && frame < 41;

	// --- Speed lines while driving -----------------------------------------------------------------------------
	const lines = [
		{ y: -90, len: 150, c: COLORS.sun, d: 0 },
		{ y: -50, len: 220, c: COLORS.mint, d: 2 },
		{ y: -10, len: 180, c: COLORS.pink, d: 4 },
	];
	const speedOpacity = frame < 15 ? 1 : 1 - ease(prog(frame, 15, 21));

	// --- Parking sign ------------------------------------------------------------------------------------------
	const signScale = pop(frame, fps, 8, 8, 190);

	// --- Footprints --------------------------------------------------------------------------------------------
	const prints = Array.from({ length: 8 }).map((_, i) => {
		const at = 36 + i * 2.4;
		const x = 900 + i * 128;
		const y = GROUND + 78 + (i % 2 === 0 ? 0 : 40) - i * 4;
		return { at, x, y, i };
	});

	// --- Sticker ("Los geht's!") -------------------------------------------------------------------------------
	const stickerAt = 44;
	const stickerPop = pop(frame, fps, stickerAt, 7, 150);
	const wobble = Math.sin((frame - stickerAt) * 0.45) * 3 * Math.max(0, 1 - prog(frame, stickerAt, stickerAt + 16));
	const stickerOut = 1 - ease(prog(frame, 60, 68));

	return (
		<AbsoluteFill style={{ opacity: exitOpacity, transform: `scale(${exitScale})`, transformOrigin: '50% 85%' }}>
			{/* ground shadow */}
			<div
				style={{
					position: 'absolute',
					left: Math.round(carX - 190),
					top: GROUND + 28,
					width: 380,
					height: 34,
					borderRadius: '50%',
					background: 'rgba(35,41,74,0.28)',
					transform: `scaleX(${squashX})`,
					opacity: ease(prog(frame, 0, 6)),
				}}
			/>

			{/* speed lines */}
			{lines.map((l, i) => (
				<div
					key={i}
					style={{
						position: 'absolute',
						left: Math.round(carX - CAR_W / 2 - l.len - 30 - l.d * 8),
						top: GROUND - 150 - l.y + 90,
						width: l.len,
						height: 14,
						borderRadius: 8,
						background: l.c,
						border: `4px solid ${COLORS.white}`,
						opacity: speedOpacity,
					}}
				/>
			))}

			{/* dust puffs while braking */}
			<Puff x={carX - 160} y={GROUND + 18} t={prog(frame, 16, 34)} dx={-70} />
			<Puff x={carX - 190} y={GROUND + 28} t={prog(frame, 18, 36)} dx={-110} dy={-6} size={46} />
			<Puff x={carX - 120} y={GROUND + 34} t={prog(frame, 20, 38)} dx={-40} dy={-34} size={38} />

			{/* parking sign */}
			<div style={{ position: 'absolute', left: CAR_STOP_X + 300, top: GROUND - 296 + 18 }}>
				<ParkingSign scale={signScale} />
			</div>

			{/* car */}
			<div
				style={{
					position: 'absolute',
					left: Math.round(carX - CAR_W / 2),
					top: Math.round(GROUND - (CAR_W * 240) / 400 + 62 - carLift),
					transformOrigin: '50% 90%',
					transform: `scale(${squashX}, ${squashY}) rotate(${tilt}deg)`,
				}}
			>
				<CartoonCar wheelAngle={wheelAngle} width={CAR_W} blink={blink} />
			</div>

			{/* toot rays radiating from the car roof */}
			{[26, 31].map((at) => {
				const p = prog(frame, at, at + 8);
				if (p <= 0 || p >= 1) return null;
				const cx = carX + 150;
				const cy = GROUND - 200 - carLift;
				return (
					<svg key={at} width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - p * p, overflow: 'visible' }}>
						{[-65, -25, 15, 55].map((a) => {
							const rad = (a * Math.PI) / 180;
							const r1 = 70 + p * 30;
							const r2 = r1 + 60;
							const x1 = cx + Math.sin(rad) * r1;
							const y1 = cy - Math.cos(rad) * r1;
							const x2 = cx + Math.sin(rad) * r2;
							const y2 = cy - Math.cos(rad) * r2;
							return (
								<g key={a} strokeLinecap="round">
									<line x1={x1} y1={y1} x2={x2} y2={y2} stroke={COLORS.white} strokeWidth={26} />
									<line x1={x1} y1={y1} x2={x2} y2={y2} stroke={COLORS.sun} strokeWidth={14} />
								</g>
							);
						})}
					</svg>
				);
			})}

			{/* footprints */}
			{prints.map((p) => {
				const s = pop(frame, fps, p.at, 10, 220);
				const fade = 1 - ease(prog(frame, 56 + p.i * 0.6, 62 + p.i * 0.6));
				if (frame < p.at) return null;
				return (
					<div key={p.i} style={{ position: 'absolute', left: Math.round(p.x - 45), top: Math.round(p.y - 30), opacity: fade }}>
						<Footprint color={PRINT_COLORS[p.i % PRINT_COLORS.length]} scale={s * 1.0} rotate={80 + (p.i % 2 === 0 ? -8 : 8)} />
					</div>
				);
			})}

			{/* sticker */}
			{frame >= stickerAt && (
				<div
					style={{
						position: 'absolute',
						left: 960,
						top: 250,
						transform: `translate(-50%,-50%) rotate(${-6 + wobble}deg) scale(${stickerPop * stickerOut})`,
						opacity: stickerOut,
					}}
				>
					<div
						style={{
							position: 'relative',
							padding: '14px 52px 24px',
							borderRadius: 64,
							background: COLORS.sun,
							border: `10px solid ${COLORS.white}`,
							boxShadow: `0 0 0 6px ${COLORS.navy}, 0 18px 0 6px rgba(35,41,74,0.30)`,
						}}
					>
						<span
							style={{
								fontFamily: LILITA,
								fontSize: 150,
								lineHeight: 1,
								color: COLORS.coral,
								WebkitTextStroke: `10px ${COLORS.navy}`,
								paintOrder: 'stroke fill',
								letterSpacing: 2,
								whiteSpace: 'nowrap',
							}}
						>
							Los geht's!
						</span>
						<div style={{ position: 'absolute', left: -46, top: -42, transform: `scale(${pop(frame, fps, stickerAt + 3, 8, 200)})` }}>
							<Sparkle size={96} color={COLORS.mint} rotate={-10 + (frame - stickerAt) * 3} />
						</div>
						<div style={{ position: 'absolute', right: -36, bottom: -34, transform: `scale(${pop(frame, fps, stickerAt + 6, 8, 200)})` }}>
							<Sparkle size={78} color={COLORS.pink} rotate={14 - (frame - stickerAt) * 3} />
						</div>
					</div>
				</div>
			)}

			<ConfettiBurst frame={frame} at={stickerAt} cx={960} cy={250} count={46} seed="park" life={30} />
		</AbsoluteFill>
	);
};
