// V3 variant B "Wegweiser mit Vogel": a wooden signpost drops into the real gravel (stretch, impact squash, dust clouds,
// post wobble, arrow plank swings with follow-through), a little bird flaps in, lands on the post (jolts the sign), chirps
// and blinks; then the bird takes off and the sign pops back into the ground. The text is painted on the plank.
// 2.4 s (72 frames @30). Beat sheet: 0-9 drop · 9 impact · 14-34 bird flight · 34 landing (jolt) · 38/44 chirps · 46 blink ·
// 52-56 bird crouches (anticipation) · 57-70 take-off · 58-68 sign sinks.
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { Bird, BirdRig, BoilDefs, Cloud, Signpost, V3_FONT } from './v3/parts';
import { V3, bell, easeInCubic, easeInQuad, easeOutCubic, prog } from './v3/tokens';

export const PARKING_V3B_DURATION = 72;
const SW_ = 420;
const SS = SW_ / 460;
const GROUND_Y = 895;
const SIGN_LEFT = 170;
const SIGN_TOP = GROUND_Y - 500 * SS;
const BIRD_W = 170;
const BS = BIRD_W / 160;
const LAND = { x: SIGN_LEFT + 80 * SS - 85 * BS, y: SIGN_TOP + 92 * SS - 148 * BS };

const oscS = (frame: number, start: number, amp: number, freq: number, decay: number) => {
	const t = (frame - start) / 30;
	return t < 0 ? 0 : amp * Math.exp(-decay * t) * Math.sin(2 * Math.PI * freq * t);
};

const bez = (t: number, a: { x: number; y: number }, b: { x: number; y: number }, c: { x: number; y: number }) => ({
	x: (1 - t) ** 2 * a.x + 2 * (1 - t) * t * b.x + t * t * c.x,
	y: (1 - t) ** 2 * a.y + 2 * (1 - t) * t * b.y + t * t * c.y,
});

export const ParkingStartV3B: React.FC = () => {
	const frame = useCurrentFrame();

	// --- sign ---------------------------------------------------------------------------------------------------
	const fall = easeInQuad(prog(frame, 0, 9));
	const dropY = -(GROUND_Y + 40) * (1 - fall);
	const stretch = frame < 9 ? 1 + 0.08 * fall : 1;
	const squash = 1 - 0.1 * bell(frame, 9, 16) * (frame >= 9 ? 1 : 0);
	const sink = easeInCubic(prog(frame, 58, 68));
	const popUp = 0.06 * bell(frame, 55, 60);
	const signSy = (frame < 9 ? stretch : squash) * (1 + popUp) * (1 - sink);
	const signSx = (frame < 9 ? 1 / stretch : 1 / squash) * (1 + 0.1 * sink);
	const post = oscS(frame, 9, 5.5, 2.4, 3.4) + oscS(frame, 34, 3.2, 2.8, 4.5);
	const plank = oscS(frame, 11, 17, 1.5, 2.0) + oscS(frame, 36, 9, 1.8, 2.4);
	const signVisible = sink < 1;

	// --- bird ---------------------------------------------------------------------------------------------------
	const p0 = { x: 2050, y: 110 };
	const p1 = { x: 1050, y: 20 };
	const flightT = 1 - (1 - prog(frame, 14, 34)) ** 2;
	let pos = bez(flightT, p0, p1, LAND);
	let flapping = frame >= 14 && frame < 34;
	const takeoff = easeInCubic(prog(frame, 57, 70));
	if (frame >= 57) {
		pos = bez(takeoff, LAND, { x: LAND.x + 200, y: LAND.y - 40 }, { x: 1300, y: -300 });
		flapping = true;
	}
	const landed = frame >= 34 && frame < 57;
	const flapPhase = frame * 1.9;
	const flapAmp = frame < 34 ? 55 : frame < 36 ? 40 : 60;
	const rig: BirdRig = {
		wing: flapping ? -20 + flapAmp * Math.sin(flapPhase) : landed ? -8 + oscS(frame, 34, 18, 3.2, 4) : -8,
		beak: 18 * bell(frame, 38, 42) + 18 * bell(frame, 44, 48) + 6 * bell(frame, 22, 30),
		blink: bell(frame, 46, 50) + bell(frame, 36, 38) * 0.5,
		tuft: oscS(frame, 34, -14, 2.6, 3.8) + (flapping ? 10 * Math.sin(flapPhase + 1) : 0),
		tail: oscS(frame, 34, 12, 2.2, 3.6) + (flapping ? 8 * Math.sin(flapPhase + 0.5) : 0),
		feet: frame >= 30 && frame < 56 ? 1 : 0,
	};
	const birdTilt = frame < 34 ? 16 * bell(frame, 26, 34) : landed ? (frame > 49 ? 5 * bell(frame, 49, 56) : 0) : -14 * takeoff;
	const crouch = bell(frame, 52, 57) * 0.1;
	const landSquash = 1 - 0.12 * bell(frame, 34, 41) * (frame >= 34 ? 1 : 0) - crouch;
	const birdSy = landSquash;
	const birdSx = 1 / landSquash;
	const birdVisible = frame >= 14 && pos.y > -260;

	// --- dust ---------------------------------------------------------------------------------------------------
	const baseX = SIGN_LEFT + 80 * SS;
	const dust = [
		{ spawn: 9, dx: -70, size: 130, drift: -38 },
		{ spawn: 10, dx: 70, size: 120, drift: 40 },
		{ spawn: 60, dx: -50, size: 100, drift: -30 },
		{ spawn: 61, dx: 52, size: 96, drift: 30 },
	].map((d, i) => {
		const t = frame - d.spawn;
		if (t < 0 || t > 18) return null;
		const g = easeOutCubic(t / 12);
		const size = d.size * (0.4 + 0.7 * g);
		const o = 1 - prog(frame, d.spawn + 9, d.spawn + 18);
		return (
			<div key={i} style={{ position: 'absolute', left: Math.round(baseX + d.dx + d.drift * g - size / 2), top: Math.round(GROUND_Y - 36 - 26 * g - size * 0.35), opacity: o }}>
				<Cloud size={size} seed={i} />
			</div>
		);
	});

	return (
		<AbsoluteFill>
			<svg width={0} height={0} style={{ position: 'absolute' }}>
				<BoilDefs id="boilB" frame={frame} scale={2.2} />
			</svg>

			{/* ground shadow */}
			<div
				style={{
					position: 'absolute',
					left: Math.round(baseX - 40),
					top: GROUND_Y - 6,
					width: 320,
					height: 30,
					borderRadius: '50%',
					background: 'rgba(53,38,79,0.30)',
					filter: 'blur(5px)',
					opacity: easeOutCubic(prog(frame, 6, 10)) * (1 - sink),
				}}
			/>

			{/* sign */}
			{signVisible && (
				<div
					style={{
						position: 'absolute',
						left: SIGN_LEFT,
						top: SIGN_TOP + dropY,
						transformOrigin: `${(80 / 460) * 100}% ${(500 / 520) * 100}%`,
						transform: `scale(${signSx}, ${signSy})`,
					}}
				>
					<Signpost
						width={SW_}
						post={post}
						plank={plank}
						boilId="boilB"
						text={
							<text x={142} y={216} fontFamily={V3_FONT} fontWeight={800} fontSize={52} fill={V3.color.cream} stroke={V3.color.ink} strokeWidth={9} strokeLinejoin="round" paintOrder="stroke">
								Los geht's!
							</text>
						}
					/>
				</div>
			)}

			{/* bird */}
			{birdVisible && (
				<div
					style={{
						position: 'absolute',
						left: Math.round(pos.x),
						top: Math.round(pos.y),
						transformOrigin: '53% 100%',
						transform: `rotate(${birdTilt}deg) scale(${birdSx}, ${birdSy})`,
					}}
				>
					<Bird width={BIRD_W} rig={rig} boilId="boilB" />
				</div>
			)}

			{dust}
		</AbsoluteFill>
	);
};
