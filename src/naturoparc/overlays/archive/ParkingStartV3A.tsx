// V3 variant A "Auto mit Charakter": a chubby comic car with eyes in the windshield zooms in, brakes with drawn dust clouds
// (anticipation, squash & stretch, nose dip, rebound, flag antenna follow-through), glances at the REAL white SUV in the
// footage, looks into the camera and blinks; "Los geht's!" pops in letter by letter; the car then zips off to the right.
// 2.2 s (66 frames @30). Beat sheet: 0 zoom-in · 7-16 dust clouds · 18 stop (boing) · 22-32 looks at the SUV · 36 blink ·
// 24-40 letters · 50 letters out, car pulls back (anticipation) · 55-66 zip off.
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { BoilDefs, Cloud, CharCar, PopLetters, CarRig } from './v3/parts';
import { V3, bell, easeInCubic, easeOutCubic, easeOutExpo, prog } from './v3/tokens';

export const PARKING_V3A_DURATION = 66;
const W = 360;
const S = W / 380;
const GROUND_Y = 895;
const FINAL_LEFT = 200;
const START_LEFT = -480;
const TOP = GROUND_Y - 300 * S;

const oscS = (frame: number, start: number, amp: number, freq: number, decay: number) => {
	const t = (frame - start) / 30;
	return t < 0 ? 0 : amp * Math.exp(-decay * t) * Math.sin(2 * Math.PI * freq * t);
};

/** Car left edge in px for a frame (drive in, hold, pull back, zip off). */
const carLeft = (frame: number) => {
	const drive = FINAL_LEFT + (START_LEFT - FINAL_LEFT) * (1 - easeOutExpo(prog(frame, 0, 20)));
	const pull = -16 * Math.sin(Math.PI * 0.5 * prog(frame, 50, 55)); // anticipation: rolls back a little
	const zip = easeInCubic(prog(frame, 55, 66)) * 2400;
	return drive + pull + zip;
};
const speedOf = (frame: number) => (carLeft(frame) - carLeft(frame - 1)) / 80; // ~1 at full speed

export const ParkingStartV3A: React.FC = () => {
	const frame = useCurrentFrame();
	const left = carLeft(frame);
	const sp = Math.max(-0.4, Math.min(1.4, speedOf(frame)));

	// pose
	const antic = -5 * (1 - prog(frame, 0, 7)); // nose up while accelerating
	const brake = 7 * bell(frame, 4, 18) * (frame < 18 ? 1 : 0);
	const rebound = oscS(frame, 18, -6, 2.3, 5);
	const exitAntic = -7 * bell(frame, 50, 56) + (frame > 56 ? 4 * Math.min(1, speedOf(frame)) : 0);
	const pitch = antic + brake + rebound + exitAntic;
	const bob = 6 * bell(frame, 4, 18) * (frame < 18 ? 1 : 0) + oscS(frame, 18, -5, 2.3, 5);
	const squashY = 1 - 0.07 * bell(frame, 8, 20) + 0.05 * bell(frame, 50, 55) + oscS(frame, 18, 0.03, 2.3, 5);
	const squashX = 1 / squashY + 0.12 * Math.max(0, sp);
	const wheelAngle = (((left - START_LEFT) / (37 * S)) * 180) / Math.PI;

	const poleAt = (f: number) => -20 * Math.max(0, speedOf(f)) + oscS(f, 18, 9, 3, 4.2);
	const rig: CarRig = {
		wheelAngle,
		pitch,
		bob,
		eyeX: frame < 22 ? 1 : frame < 33 ? 0.9 : 0.9 - 0.8 * prog(frame, 33, 38),
		eyeY: frame < 22 ? 0 : frame < 33 ? -0.8 : -0.8 * (1 - prog(frame, 33, 37)) + 0.25 * prog(frame, 33, 37),
		eyeScale: 1 + 0.16 * bell(frame, 6, 20) + 0.08 * bell(frame, 22, 28),
		blink: bell(frame, 36, 40),
		poleAngle: poleAt(frame),
		flagAngle: 1.8 * poleAt(frame - 3) - 8 * Math.max(0, sp),
		glow: 0.6 + 0.4 * bell(frame, 16, 26),
	};

	// dust clouds (world space, spawn at the rear wheel)
	const clouds = [7, 10, 13, 16].map((spawn, i) => {
		const t = frame - spawn;
		if (t < 0 || t > 20) return null;
		const g = easeOutCubic(t / 14);
		const x = carLeft(spawn) + 20 - 46 * g - i * 6;
		const y = GROUND_Y - 70 - 36 * g - (i % 2) * 8;
		const size = (80 + i * 14) * (0.45 + 0.75 * g);
		const o = 1 - prog(frame, spawn + 10, spawn + 20);
		return (
			<div key={spawn} style={{ position: 'absolute', left: Math.round(x - size / 2), top: Math.round(y - size * 0.4), opacity: o, transform: `rotate(${(i - 1.5) * 6}deg)` }}>
				<Cloud size={size} seed={i} />
			</div>
		);
	});

	// skid marks behind the rear wheel until the stop
	const rearX = (f: number) => carLeft(f) + 90 * S;
	const skidFrom = rearX(6);
	const skidTo = Math.min(rearX(Math.min(frame, 20)), rearX(20));
	const skidOpacity = frame < 8 ? 0 : 0.3 * (1 - prog(frame, 40, 52));

	const speedLines = frame < 12 ? [-56, -28, 4] : [];

	return (
		<AbsoluteFill>
			<svg width={0} height={0} style={{ position: 'absolute' }}>
				<BoilDefs id="boil" frame={frame} scale={2.2} />
			</svg>

			{/* skid marks */}
			<svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: skidOpacity }}>
				{[6, 20].map((dy) => (
					<line key={dy} x1={skidFrom} y1={GROUND_Y + dy} x2={skidTo} y2={GROUND_Y + dy} stroke={V3.color.ink} strokeWidth={5} strokeLinecap="round" strokeDasharray="26 10" />
				))}
			</svg>

			{/* speed lines */}
			{speedLines.map((dy, i) => (
				<div
					key={dy}
					style={{
						position: 'absolute',
						left: Math.round(left - 40 - 260 * Math.max(0.1, sp)),
						top: GROUND_Y - 120 + dy - i * 6,
						width: 220 * Math.max(0.1, sp),
						height: 9,
						borderRadius: 6,
						background: V3.color.cream,
						border: `3px solid ${V3.color.ink}`,
						opacity: 0.85 * (1 - prog(frame, 6, 12)),
					}}
				/>
			))}

			{/* ground shadow (sun from the left: shadow falls to the right) */}
			<div
				style={{
					position: 'absolute',
					left: Math.round(left + 30),
					top: GROUND_Y - 8,
					width: W * 0.92 * squashX,
					height: 30,
					borderRadius: '50%',
					background: 'rgba(53,38,79,0.30)',
					filter: 'blur(5px)',
					opacity: easeOutCubic(prog(frame, 0, 4)),
				}}
			/>

			{/* car */}
			<div
				style={{
					position: 'absolute',
					left: Math.round(left),
					top: TOP,
					transformOrigin: `${(210 / 380) * 100}% ${(300 / 310) * 100}%`,
					transform: `scale(${squashX}, ${squashY})`,
				}}
			>
				<CharCar width={W} rig={rig} boilId="boil" />
			</div>

			{clouds}

			{/* lettering */}
			<div style={{ position: 'absolute', left: 185, top: 520 }}>
				<PopLetters text="Los geht's!" frame={frame} start={24} stagger={1.5} size={124} outFrom={50} />
			</div>
		</AbsoluteFill>
	);
};
