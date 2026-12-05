import { Easing, interpolate } from 'remotion';
import { CAP, SLOTS, POLYS, WORD_W, type Letter } from '../signature';

/**
 * TASAN brand motion — shared choreography (pure functions of the frame, 30 fps, design space 1920x1080, screen px, y down).
 * One source for the 2D motion studies, the 3D crystal render, the 2D graphic layers and the sonic logo timing
 * (scripts/brand/make-sonic-logo-v6.py reads `choreo-timing.json`, generated from TL by scripts/brand/export-choreo-timing.mjs).
 *
 * Principles used: anticipation (squeeze before the split, pull-back before the flight), arc motion (cubic Bezier path),
 * slow-in / slow-out with a fast middle, overlapping action (scale + roll lag the position, letters lag differently),
 * overshoot & settle (damped spring, ~3 % overshoot, no cartoon bounce), secondary motion (bank, yaw swing, scale undershoot),
 * motion blur (sub-frame accumulation in the renderers) and blur-in / focus pulls. After `TL.still` everything is exactly static.
 */
export const W = 1920;
export const H = 1080;
export type Concept = 'route' | 'depth';

export const TL = {
	total: 144,
	aIn: [2, 20],
	squeeze: [17, 22],
	split: [22, 46],
	sIn: [28, 44],
	tIn: [36, 54],
	nIn: [39, 57],
	complete: 58,
	drift: [40, 88],
	antic: [77, 88],
	launch: [88, 112],
	land: 112,
	settle: [112, 138],
	still: 140,
} as const;

const CLAMP = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
export const E = (f: number, a: number, b: number, easing: (t: number) => number = Easing.inOut(Easing.cubic)) => interpolate(f, [a, b], [0, 1], { ...CLAMP, easing });
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const outExpo = Easing.out(Easing.exp);

// ---------------------------------------------------------------- geometry
export const HERO_FRACTION = 0.4; // wordmark width at full size (share of frame width)
export const END_FRACTION = 0.1; // wordmark width as watermark
export const G = (W * HERO_FRACTION) / WORD_W; // px per design unit, hero
export const G_END = (W * END_FRACTION) / WORD_W;
export const S_END = G_END / G;
const MARGIN = W * 0.035;
export const CENTER = { x: W / 2, y: H / 2 };
export const TARGET = { x: MARGIN + (WORD_W * G_END) / 2, y: MARGIN + (CAP * G_END) / 2 };

type P2 = { x: number; y: number };
/** Flight path: cubic Bezier from the centre to the corner (valid for p < 0 and p > 1 too: the curve simply continues). */
const CTRL: Record<Concept, [P2, P2]> = {
	// route: dips down-left first, then sweeps up into the corner (one wide C-shaped swing)
	route: [
		{ x: CENTER.x - 0.22 * (CENTER.x - TARGET.x), y: CENTER.y + 190 },
		{ x: TARGET.x + 0.1 * (CENTER.x - TARGET.x), y: TARGET.y + 420 },
	],
	// depth: lifts up first, then falls into the corner (S-curve, a fly-by)
	depth: [
		{ x: CENTER.x + 120, y: CENTER.y - 330 },
		{ x: TARGET.x + 560, y: TARGET.y + 60 },
	],
};
export const pathPoint = (concept: Concept, p: number): P2 => {
	const [c1, c2] = CTRL[concept];
	const a = CENTER;
	const b = TARGET;
	const q = 1 - p;
	return {
		x: q * q * q * a.x + 3 * q * q * p * c1.x + 3 * q * p * p * c2.x + p * p * p * b.x,
		y: q * q * q * a.y + 3 * q * q * p * c1.y + 3 * q * p * p * c2.y + p * p * p * b.y,
	};
};

// ---------------------------------------------------------------- flight progress
const ANTIC_PULL = 0.05; // pull-back before the launch, as share of the path
const M1 = 0.5; // arrival slope (share of the average speed): arrives with momentum, then the spring takes over
const ZETA = 0.72;
const OMEGA = 0.42; // rad / frame

/** Damped spring offset after the arrival at `t` frames with initial velocity `v0` (per frame). */
const spring = (t: number, v0: number, zeta = ZETA, omega = OMEGA) => {
	if (t <= 0) return 0;
	const wd = omega * Math.sqrt(1 - zeta * zeta);
	return (v0 / wd) * Math.exp(-zeta * omega * t) * Math.sin(wd * t);
};

/** Progress along the path (-ANTIC_PULL .. 1 + overshoot .. 1). */
export const flightP = (f: number): number => {
	const [a0] = TL.antic;
	const [l0, l1] = TL.launch;
	if (f <= a0) return 0;
	if (f < l0) return -ANTIC_PULL * E(f, a0, l0 - 0.001, Easing.inOut(Easing.sin)); // slow pull-back, then hold at the end of the wind-up
	const D = l1 - l0;
	if (f < l1) {
		const u = (f - l0) / D;
		const p0 = -ANTIC_PULL;
		const m0 = 0;
		// cubic Hermite, starts from rest, arrives at p = 1 with slope M1
		return (2 * u ** 3 - 3 * u ** 2 + 1) * p0 + (u ** 3 - 2 * u ** 2 + u) * m0 + (-2 * u ** 3 + 3 * u ** 2) * 1 + (u ** 3 - u ** 2) * M1;
	}
	const v0 = M1 / D;
	const fade = 1 - E(f, TL.settle[1] - 6, TL.still, Easing.inOut(Easing.sin));
	return 1 + spring(f - l1, v0) * fade;
};

// ---------------------------------------------------------------- letters (build phase)
export type LetterState = { id: 'T' | 'A1' | 'S' | 'A2' | 'N'; letter: Letter; x: number; z: number; ry: number; rz: number; sx: number; sy: number; sc: number; op: number; blur: number };
const slotX = (id: string) => {
	const s = SLOTS.find((q) => q.id === id)!;
	return s.x + POLYS[s.letter].w / 2 - WORD_W / 2;
};

export const lettersAt = (concept: Concept, f: number): LetterState[] => {
	const aIn = E(f, TL.aIn[0], TL.aIn[1], Easing.out(Easing.cubic));
	const aBlur = lerp(26, 0, E(f, TL.aIn[0], TL.aIn[1] + 4, outExpo));
	const squeeze = E(f, TL.squeeze[0], TL.squeeze[1], Easing.out(Easing.quad)); // wind-up before the split: A compresses
	const split = E(f, TL.split[0], TL.split[1], Easing.bezier(0.5, 0, 0.12, 1.1)); // tiny overshoot of the opening A pair
	const sP = E(f, TL.sIn[0], TL.sIn[1], Easing.out(Easing.cubic));
	const tP = E(f, TL.tIn[0], TL.tIn[1], Easing.bezier(0.3, 0, 0.1, 1));
	const nP = E(f, TL.nIn[0], TL.nIn[1], Easing.bezier(0.3, 0, 0.1, 1));
	const release = E(f, TL.split[0], TL.split[0] + 8, Easing.out(Easing.back(1.6))); // squeeze releases with a small spring as the A opens
	const sqx = 1 - 0.05 * squeeze * (1 - release) + 0.0 * release;
	const aVis = aIn * E(f, TL.split[0], TL.split[0] + 5, Easing.out(Easing.quad));
	const sBlur = lerp(20, 0, E(f, TL.sIn[0], TL.sIn[1] + 4, outExpo));
	const tBlur = lerp(22, 0, E(f, TL.tIn[0], TL.tIn[1] + 4, outExpo));
	const nBlur = lerp(22, 0, E(f, TL.nIn[0], TL.nIn[1] + 4, outExpo));
	const swing = concept === 'depth' ? 1.15 : 1;
	return [
		{ id: 'T', letter: 'T', x: lerp(slotX('T') + 34, slotX('T'), tP), z: lerp(-26, 0, tP), ry: lerp(0.9, 0, tP) * swing, rz: 0, sx: 1, sy: 1, sc: lerp(0.92, 1, tP), op: E(f, TL.tIn[0], TL.tIn[0] + 8, Easing.out(Easing.quad)), blur: tBlur },
		{ id: 'A1', letter: 'A', x: lerp(0, slotX('A1'), split), z: lerp(-34, 0, aIn), ry: lerp(0.9, 0, aIn) * swing, rz: 0, sx: sqx, sy: 1 + 0.02 * squeeze * (1 - release), sc: lerp(0.86, 1, aIn), op: aIn, blur: aBlur },
		{ id: 'S', letter: 'S', x: slotX('S'), z: lerp(-44, 0, sP), ry: lerp(-0.8, 0, sP) * swing, rz: 0, sx: 1, sy: 1, sc: lerp(0.8, 1, sP), op: sP, blur: sBlur },
		{ id: 'A2', letter: 'A', x: lerp(0, slotX('A2'), split), z: lerp(-34, 0, aIn), ry: lerp(0.9, 0, aIn) * swing, rz: 0, sx: sqx, sy: 1 + 0.02 * squeeze * (1 - release), sc: lerp(0.86, 1, aIn), op: aVis, blur: aBlur },
		{ id: 'N', letter: 'N', x: lerp(slotX('N') - 34, slotX('N'), nP), z: lerp(-26, 0, nP), ry: lerp(-0.9, 0, nP) * swing, rz: 0, sx: 1, sy: 1, sc: lerp(0.92, 1, nP), op: E(f, TL.nIn[0], TL.nIn[0] + 8, Easing.out(Easing.quad)), blur: nBlur },
	];
};

// ---------------------------------------------------------------- whole-logo state
export type LogoState = {
	x: number;
	y: number;
	s: number; // relative to hero size (1 = HERO_FRACTION of the frame width)
	roll: number;
	yaw: number;
	pitch: number;
	blur: number; // defocus of the whole logo (px @1080)
	p: number; // path progress
	letters: LetterState[];
};

export const logoState = (concept: Concept, f: number): LogoState => {
	const p = flightP(f);
	const pt = pathPoint(concept, p);
	const [l0, l1] = TL.launch;
	const u = E(f, l0, l1, Easing.linear);
	const tSettle = Math.max(0, f - l1);
	const settleFade = 1 - E(f, TL.settle[1] - 6, TL.still, Easing.inOut(Easing.sin));

	// --- slow, continuous life before the flight: push-in + gentle sway (never fully still while it is on stage)
	const push = 1 + 0.05 * E(f, 30, TL.antic[1], Easing.inOut(Easing.quad));
	const swayEnv = E(f, 46, 60) * (1 - E(f, 76, 90));
	const sway = Math.sin(((f - 46) / 62) * Math.PI * 2) * swayEnv;
	const floatY = Math.sin(((f - 40) / 48) * Math.PI * 2) * 5 * swayEnv;
	const buildYaw = lerp(0.36, 0, E(f, 0, 58, Easing.out(Easing.cubic)));
	const buildPitch = lerp(-0.1, 0, E(f, 0, 58, Easing.out(Easing.cubic)));

	// --- anticipation: squash + tilt against the flight direction
	const anticE = E(f, TL.antic[0], TL.antic[1], Easing.inOut(Easing.sin));
	const anticRelease = E(f, l0, l0 + 5, Easing.out(Easing.quad));
	const anticAmt = anticE * (1 - anticRelease);
	const squash = 1 - 0.035 * anticAmt;

	// --- scale: lags the position by 2.5 frames (overlapping action), undershoots a touch and settles
	const pS = flightP(f - 2.5);
	const pSc = pS > 1 ? 1 + 0.5 * (pS - 1) : pS; // the scale overshoots only half as much as the position
	const pSd = pSc > 0 ? pSc ** (concept === 'depth' ? 1.5 : 1.3) : pSc; // depth: shrinks late, so the fly-by towards the camera reads
	const sBase = lerp(push, S_END, pSd);
	const depthBump = (concept === 'depth' ? 0.3 : 0.14) * Math.sin(Math.PI * E(f, l0 - 1, l1 + 2, Easing.inOut(Easing.sin))) ** 2; // fly-by towards the camera
	const s = Math.max(0.05, sBase * squash * (1 + depthBump));

	// --- secondary motion
	const bankAmp = concept === 'depth' ? 0.075 : 0.11;
	const bank = -bankAmp * Math.sin(Math.PI * u) * (1 - E(f, l1 - 4, l1 + 1)) + 0.045 * spring(tSettle, 1, 0.62, 0.36) * settleFade; // bank into the curve, small counter-roll in the settle
	const tilt = 0.035 * anticAmt;
	const yawSwing = (concept === 'depth' ? 0.36 : 0.2) * Math.sin(Math.PI * u) * (1 - E(f, l1 - 4, l1 + 1)) + 0.07 * spring(tSettle, 1, 0.65, 0.34) * settleFade;
	const yaw = buildYaw + 0.075 * sway + yawSwing;
	const pitch = buildPitch - 0.05 * Math.sin(Math.PI * u) + 0.03 * anticAmt + 0.02 * (floatY / 5);

	const blur = concept === 'depth' ? 5 * Math.sin(Math.PI * E(f, l0 + 2, l1 - 2, Easing.inOut(Easing.sin))) ** 2 : 0;

	return { x: pt.x, y: pt.y + floatY * (1 - E(f, 80, 90)), s, roll: bank + tilt, yaw, pitch, blur, p, letters: lettersAt(concept, f) };
};

/** Speed of the logo centre in px/frame (for sound and motion blur decisions). */
export const speedAt = (concept: Concept, f: number) => {
	const a = logoState(concept, f - 0.5);
	const b = logoState(concept, f + 0.5);
	return Math.hypot(b.x - a.x, b.y - a.y);
};
