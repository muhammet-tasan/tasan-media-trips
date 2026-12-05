import React from 'react';
import { AbsoluteFill, Audio, Easing, OffthreadVideo, interpolate, spring, staticFile, useCurrentFrame } from 'remotion';
import { KLING_VIDEO_FILE } from './TasanBrandIntro';

/**
 * TASAN brand intro V2 — built ON the original TasanBrandIntro (Kling build S -> ASA -> TASAN, its typography and its sound),
 * composited over footage with a soft radial black instead of the old rectangular crop. NOT approved; TasanBrandIntro stays
 * untouched as the reference.
 *
 * Why the original showed a rectangle: it cut a fixed rectangle out of the Kling video (overflow:hidden + a 20 px linear
 * feather) and painted the whole canvas #030509. Everything that glows beyond that rectangle (the centre glint's flare and
 * bloom) was clipped hard at the rectangle edge, and the rectangle could not grow because the Kling ring appears just
 * outside it. Fix here:
 *   1. The Kling video is only used while it is clean (0 - 3.5 s, before the ring exists: measured, ring 99th pct. stays
 *      at background level until ~3.6 s). It is SCREEN-blended (its near-black background vanishes) and masked with a
 *      large elliptical radial gradient — no box, no overflow clipping anywhere.
 *   2. From 3.4 s the same letters continue as clean alpha layers lifted out of the Kling frames
 *      (scripts/brand/extract-intro-letters.py -> public/brand/intro-v2/*.png, pixel-identical typography).
 *   3. The glint is redrawn with radial gradients that reach zero well inside their own boxes, so it fades out softly.
 *   4. The black is its own full-frame radial gradient (smooth, multi-stop) — the footage stays visible outside it,
 *      and it dissolves completely during the flight.
 * Then: multi-phase flight (anticipation, launch toward camera, organic two-segment path, staggered letters, banking,
 * perspective, directional motion blur, deceleration, counter-swing), and in the corner a short transformation of the
 * wordmark into a compact symbol: T and N fold away, the two A become two overlapping peaks, the S tilts back onto the
 * ground plane as a winding path leading up to them. Ends as a static, slightly transparent watermark.
 */

export const INTRO_V2_FRAMES = 278;
const FPS = 30;
const CL = { extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const };
const iv = (f: number, a: number, b: number, e?: (t: number) => number) => interpolate(f, [a, b], [0, 1], { ...CL, easing: e });
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const spr = (f: number, start: number, stiffness: number, damping: number, mass = 1) =>
	spring({ frame: f - start, fps: FPS, config: { stiffness, damping, mass } });
const sinIO = Easing.inOut(Easing.sin);

// ---------------------------------------------------------------- source geometry (Kling pixels, 1920x1080)
type Box = { x: number; y: number; w: number; h: number };
const BOX: Record<'T' | 'A1' | 'S' | 'A2' | 'N' | 'line', Box> = {
	T: { x: 445, y: 362, w: 138, h: 131 },
	A1: { x: 654, y: 363, w: 159, h: 131 },
	S: { x: 891, y: 362, w: 137, h: 132 },
	A2: { x: 1102, y: 363, w: 159, h: 131 },
	N: { x: 1336, y: 363, w: 134, h: 130 },
	line: { x: 543, y: 588, w: 835, h: 11 },
};
const LETTERS = ['T', 'A1', 'S', 'A2', 'N'] as const;
type L = (typeof LETTERS)[number];
const OFF_Y = 60; // whole Kling picture moved down so wordmark + underline sit optically centred
const ORIGIN_SRC = { x: 959.5, y: 428 }; // S centre in the source = local origin of the logo group
const HOME = { x: ORIGIN_SRC.x, y: ORIGIN_SRC.y + OFF_Y }; // on screen
const BASE_Y = 494 - ORIGIN_SRC.y; // baseline in local units (+66)
const GLINT = { x: 958.5 - ORIGIN_SRC.x, y: 593 - ORIGIN_SRC.y }; // local

// ---------------------------------------------------------------- timeline (frames @30)
const XF0 = 102; // Kling -> own letters cross-fade (letters are static in the source here)
const XF1 = 107;
const G0 = 105; // own glint
const GPEAK = 113;
const G1 = 140;
const LAUNCH = 156;
const X0 = 204; // corner transformation
const FADE_WM = [X0 + 30, X0 + 46];

// ---------------------------------------------------------------- flight
const G = 0.235; // group scale on landing (wordmark ~240 px wide) = final symbol scale (~3.2 % of the frame width)
const P0 = HOME;
// rises first, then swings left in a long arc and glides into the corner from the right
const SEG1 = [P0, { x: 935, y: 320 }, { x: 780, y: 255 }, { x: 600, y: 215 }];
const SEG2 = [{ x: 600, y: 215 }, { x: 420, y: 175 }, { x: 255, y: 74 }, { x: 165, y: 64 }];
const LAND = SEG2[3];
const cub = (p: { x: number; y: number }[], t: number) => {
	const m = 1 - t;
	return {
		x: m * m * m * p[0].x + 3 * m * m * t * p[1].x + 3 * m * t * t * p[2].x + t * t * t * p[3].x,
		y: m * m * m * p[0].y + 3 * m * m * t * p[1].y + 3 * m * t * t * p[2].y + t * t * t * p[3].y,
	};
};
const pathAt = (u: number) => {
	if (u <= 0) return P0;
	if (u < 0.5) return cub(SEG1, u * 2);
	if (u <= 1) return cub(SEG2, (u - 0.5) * 2);
	// overshoot: continue along the end tangent
	const tx = SEG2[3].x - SEG2[2].x;
	const ty = SEG2[3].y - SEG2[2].y;
	return { x: LAND.x + tx * (u - 1) * 6, y: LAND.y + ty * (u - 1) * 6 };
};
const POS_K = 22;
const POS_D = 7.5; // zeta ~0.8 -> ~1.7 % overshoot, i.e. a few px past the corner and back
const uAt = (f: number, delay = 0) => spr(f, LAUNCH + delay, POS_K, POS_D);

// symbol: final placement of the group (moves the formed symbol into the margin)
const SYMBOL_POS = { x: 74, y: 60 };

type Pose = { x: number; y: number; s: number; rz: number; rx: number; ry: number; vx: number; vy: number };
const posAt = (f: number) => {
	const live = 1 - iv(f, LAUNCH - 14, LAUNCH - 2);
	const floatY = 3.5 * Math.sin((f / 75) * Math.PI * 2) * live;
	// anticipation: sink + a touch toward the lower right, i.e. against the launch
	const antic = interpolate(f, [LAUNCH - 12, LAUNCH - 1, LAUNCH + 4], [0, 1, 0], { ...CL, easing: sinIO });
	const u = uAt(f);
	const p = pathAt(u);
	const settle = spr(f, X0 + 2, 90, 16);
	return {
		x: lerp(p.x + 9 * antic, SYMBOL_POS.x, settle),
		y: lerp(p.y + 16 * antic + floatY, SYMBOL_POS.y, settle),
		antic,
		u,
	};
};
const poseAt = (f: number): Pose => {
	const a = posAt(f);
	const b = posAt(f - 0.5);
	const c = posAt(f + 0.5);
	const vx = c.x - b.x;
	const vy = c.y - b.y;
	const push = 1 + 0.035 * iv(f, 0, LAUNCH - 10, sinIO);
	const ps = spr(f, LAUNCH + 2, 22, 9); // scale follows the position a little later (no overshoot), log-interpolated
	const towardCam = 0.07 * Math.sin(Math.PI * iv(f, LAUNCH, LAUNCH + 18, Easing.out(Easing.quad)));
	const s = Math.exp(lerp(Math.log(push), Math.log(G), ps)) * (1 + towardCam) * (1 - 0.02 * a.antic);
	const pl = spr(f, LAUNCH + 2, 22, 6.6); // lagging spring -> banking + counter-swing on arrival
	const rz = (pl - a.u) * 16 + 1.6 * a.antic;
	const clamp = (v: number, m: number) => Math.max(-m, Math.min(m, v));
	return { x: a.x, y: a.y, s, rz, rx: clamp(-vy * 0.32, 16) + 5 * a.antic, ry: clamp(vx * 0.3, 18), vx, vy };
};

// per-letter follow-through: T leads, N trails (the flight goes left)
const LETTER_DELAY: Record<L, number> = { T: 0, A1: 0.3, S: 0.6, A2: 0.9, N: 1.2 };
const letterLag = (f: number, id: L, s: number) => {
	if (f < LAUNCH || f > X0) return { x: 0, y: 0 };
	const pc = pathAt(uAt(f, 0.6));
	const pi = pathAt(uAt(f, LETTER_DELAY[id]));
	return { x: (pi.x - pc.x) / s, y: (pi.y - pc.y) / s };
};

// ---------------------------------------------------------------- symbol transformation (local units)
// Two peaks + a path: the second A comes forward as the main peak, the first A steps back as a smaller, dimmer peak behind it
// (its hidden leg is clipped along the front peak's outline, with a small gap), and the S tilts back onto the ground plane
// as a winding path that starts in the valley between them and runs toward the viewer.
type LT = { dx: number; dy: number; sc: number; sx: number; op: number; blur: number; tilt: number; rot: number };
const SYM = { a1x: -75, a2x: 30, a1s: 0.86, a2s: 1.12, a1op: 0.72, sS: 0.64, sx: -26, sTop: BASE_Y + 4, tilt: 66 };
const A_LEG = { top: { x: 72, y: 4 }, foot: { x: 5, y: 126 } }; // outer left edge of an A, in its own png pixels
const letterT = (f: number, id: L): LT => {
	const base = { dx: 0, dy: 0, sc: 1, sx: 1, op: 1, blur: 0, tilt: 0, rot: 0 };
	if (f < X0) return base;
	const cx = BOX[id].x + BOX[id].w / 2 - ORIGIN_SRC.x;
	if (id === 'T' || id === 'N') {
		const k = iv(f, X0 + (id === 'N' ? 2 : 0), X0 + (id === 'N' ? 13 : 11), Easing.in(Easing.cubic));
		const dir = id === 'T' ? 1 : -1;
		return { ...base, dx: dir * 70 * k, sx: 1 - 0.75 * k, op: 1 - k, blur: 7 * k };
	}
	if (id === 'A1' || id === 'A2') {
		const k = spr(f, X0 + (id === 'A2' ? 4 : 6), 120, 15.5);
		const tx = id === 'A1' ? SYM.a1x : SYM.a2x;
		return { ...base, dx: (tx - cx) * k, sc: lerp(1, id === 'A1' ? SYM.a1s : SYM.a2s, k), op: id === 'A1' ? lerp(1, SYM.a1op, k) : 1 };
	}
	// S: drops into the valley, tilts back onto the ground plane -> the path
	const k = spr(f, X0 + 9, 95, 13);
	const topNow = BOX.S.y - ORIGIN_SRC.y;
	const kt = spr(f, X0 + 12, 80, 11);
	return { ...base, dx: (SYM.sx - (BOX.S.x + BOX.S.w / 2 - ORIGIN_SRC.x)) * k, dy: (SYM.sTop - topNow) * k, sc: lerp(1, SYM.sS, k), tilt: SYM.tilt * kt, blur: 1.4 * Math.sin(Math.PI * Math.min(1, k)) };
};

/** element px -> local, for an A (transform-origin bottom centre) */
const aToLocal = (id: 'A1' | 'A2', t: LT, lag: { x: number; y: number }, px: number, py: number) => {
	const b = BOX[id];
	return { x: b.x - ORIGIN_SRC.x + b.w / 2 + (px - b.w / 2) * t.sc * t.sx + t.dx + lag.x, y: b.y - ORIGIN_SRC.y + b.h + (py - b.h) * t.sc + t.dy + lag.y };
};
const localToA = (id: 'A1' | 'A2', t: LT, lag: { x: number; y: number }, X: number, Y: number) => {
	const b = BOX[id];
	return { x: b.w / 2 + (X - (b.x - ORIGIN_SRC.x + b.w / 2) - t.dx - lag.x) / (t.sc * t.sx), y: b.h + (Y - (b.y - ORIGIN_SRC.y + b.h) - t.dy - lag.y) / t.sc };
};
/** clip of the back peak: keep only what lies left of the front peak's outer left edge (minus a small gap) */
const backPeakClip = (f: number, s: number): string | undefined => {
	if (f < X0) return undefined;
	const t1 = letterT(f, 'A1');
	const t2 = letterT(f, 'A2');
	const l1 = letterLag(f, 'A1', s);
	const l2 = letterLag(f, 'A2', s);
	const GAP = 7;
	const a = aToLocal('A2', t2, l2, A_LEG.top.x - GAP, A_LEG.top.y);
	const b = aToLocal('A2', t2, l2, A_LEG.foot.x - GAP, A_LEG.foot.y);
	const pa = localToA('A1', t1, l1, a.x, a.y);
	const pb = localToA('A1', t1, l1, b.x, b.y);
	const xAt = (y: number) => pa.x + ((pb.x - pa.x) * (y - pa.y)) / (pb.y - pa.y || 1e-6);
	return `polygon(-400px -400px, ${xAt(-400)}px -400px, ${xAt(600)}px 600px, -400px 600px)`;
};

// ---------------------------------------------------------------- pieces
const img = (id: string) => staticFile(`brand/intro-v2/${id}.png`);

const Letter: React.FC<{ id: L; f: number; s: number }> = ({ id, f, s }) => {
	const b = BOX[id];
	const t = letterT(f, id);
	const lag = letterLag(f, id, s);
	const isS = id === 'S';
	return (
		<img
			src={img(id)}
			style={{
				position: 'absolute',
				left: b.x - ORIGIN_SRC.x,
				top: b.y - ORIGIN_SRC.y,
				width: b.w,
				height: b.h,
				opacity: t.op,
				transformOrigin: isS ? '50% 0%' : '50% 100%',
				transform: `translate(${t.dx + lag.x}px, ${t.dy + lag.y}px) ${isS ? `perspective(${150}px) rotateX(${t.tilt}deg)` : ''} scale(${t.sc * t.sx}, ${t.sc})`,
				filter: t.blur > 0.05 ? `blur(${t.blur}px)` : undefined,
				clipPath: id === 'A1' ? backPeakClip(f, s) : undefined,
			}}
		/>
	);
};

/** soft glint: every gradient reaches 0 well inside its own box -> nothing can be clipped */
const Glint: React.FC<{ f: number }> = ({ f }) => {
	const up = iv(f, G0, GPEAK, Easing.in(Easing.quad));
	const down = 1 - iv(f, GPEAK, G1, Easing.out(Easing.cubic));
	const k = up * down;
	if (k <= 0.001) return null;
	const pre = iv(f, G0 - 6, G0); // the centre dot the Kling hands over
	const blob = (w: number, h: number, inner: string, o: number) => (
		<div
			style={{
				position: 'absolute',
				left: GLINT.x - w / 2,
				top: GLINT.y - h / 2,
				width: w,
				height: h,
				opacity: o,
				background: `radial-gradient(ellipse ${w / 2}px ${h / 2}px at 50% 50%, ${inner} 0%, rgba(110,170,255,0.32) 22%, rgba(80,140,255,0.12) 48%, rgba(60,120,255,0.03) 75%, rgba(60,120,255,0) 100%)`,
				mixBlendMode: 'screen',
			}}
		/>
	);
	return (
		<>
			{blob(760, 640, 'rgba(150,200,255,0.8)', k)}
			{blob(1800, 44, 'rgba(200,225,255,1)', k)}
			{blob(1100, 12, 'rgba(255,255,255,1)', k)}
			{blob(240, 240, 'rgba(235,245,255,1)', k)}
			{blob(70, 70, 'rgba(255,255,255,1)', Math.max(k, 0.75 * pre))}
		</>
	);
};

/** directional motion blur: rotate into the motion direction, blur along x only, rotate back */
const MotionBlur: React.FC<{ id: string; sigma: number; angle: number; ox: number; oy: number; children: React.ReactNode }> = ({ id, sigma, angle, ox, oy, children }) => {
	if (sigma < 0.35) return <>{children}</>;
	const origin = `${ox}px ${oy}px`;
	return (
		<AbsoluteFill style={{ transformOrigin: origin, transform: `rotate(${angle}rad)` }}>
			<svg width={0} height={0} style={{ position: 'absolute' }}>
				<filter id={id} x="-50%" y="-50%" width="200%" height="200%" colorInterpolationFilters="sRGB">
					<feGaussianBlur stdDeviation={`${sigma} 0`} />
				</filter>
			</svg>
			<AbsoluteFill style={{ filter: `url(#${id})` }}>
				<AbsoluteFill style={{ transformOrigin: origin, transform: `rotate(${-angle}rad)` }}>{children}</AbsoluteFill>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

/** far layer: hand-drawn-feeling contour lines (terrain), warm, drifting slowly */
const CONTOURS = [0, 1, 2, 3, 4].map((i) => {
	const r = 300 + i * 92;
	const pts: string[] = [];
	for (let a = 0; a <= 360; a += 6) {
		const t = (a * Math.PI) / 180;
		const rr = r * (1 + 0.07 * Math.sin(2 * t + i * 0.9) + 0.045 * Math.sin(3 * t + 1.7 + i * 0.4) + 0.02 * Math.sin(5 * t + i));
		pts.push(`${(rr * Math.cos(t)).toFixed(1)},${(rr * 0.46 * Math.sin(t)).toFixed(1)}`);
	}
	return `M${pts.join('L')}Z`;
});
const Contours: React.FC<{ f: number }> = ({ f }) => {
	const out = iv(f, LAUNCH - 4, LAUNCH + 14, Easing.in(Easing.quad));
	const mask = 'radial-gradient(ellipse 1000px 450px at 960px 545px, rgba(0,0,0,1) 0%, rgba(0,0,0,0.85) 45%, rgba(0,0,0,0.4) 72%, rgba(0,0,0,0.1) 88%, rgba(0,0,0,0) 100%)';
	return (
		<AbsoluteFill style={{ opacity: 1 - out, maskImage: mask, WebkitMaskImage: mask, filter: `blur(${0.7 + 6 * out}px)` }}>
			<svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
				<g transform={`translate(960 ${545 - 8 * iv(f, 0, LAUNCH)}) rotate(${-1.5 + 3 * iv(f, 0, LAUNCH)}) scale(${1 + 0.05 * iv(f, 0, LAUNCH) + 0.25 * out})`}>
					{CONTOURS.map((d, i) => {
						const draw = iv(f, 6 + i * 9, 46 + i * 11, Easing.inOut(Easing.cubic));
						return (
							<path
								key={i}
								d={d}
								pathLength={1}
								fill="none"
								stroke="#e8c793"
								strokeWidth={1.6}
								strokeOpacity={0.34 - i * 0.04}
								strokeDasharray={`${draw} 1`}
								strokeDashoffset={-0.15 * i}
							/>
						);
					})}
				</g>
			</svg>
		</AbsoluteFill>
	);
};

/** mid layer: the flight draws its own dashed route, which is rolled up again behind the landing */
const Route: React.FC<{ f: number }> = ({ f }) => {
	if (f < LAUNCH || f > X0 + 6) return null;
	const head = Math.min(1, uAt(f, 2.2));
	const tail = iv(f, LAUNCH + 12, X0 + 2, Easing.inOut(Easing.sin));
	if (head - tail < 0.002) return null;
	const d = `M${SEG1[0].x},${SEG1[0].y} C${SEG1[1].x},${SEG1[1].y} ${SEG1[2].x},${SEG1[2].y} ${SEG1[3].x},${SEG1[3].y} C${SEG2[1].x},${SEG2[1].y} ${SEG2[2].x},${SEG2[2].y} ${SEG2[3].x},${SEG2[3].y}`;
	return (
		<svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
			<defs>
				<mask id="route-reveal" maskUnits="userSpaceOnUse" x={0} y={0} width={1920} height={1080}>
					<path d={d} pathLength={1} fill="none" stroke="#fff" strokeWidth={10} strokeLinecap="round" strokeDasharray={`${head - tail} 2`} strokeDashoffset={-tail} />
				</mask>
			</defs>
			<g mask="url(#route-reveal)" opacity={0.75}>
				<path d={d} fill="none" stroke="rgba(10,14,12,0.35)" strokeWidth={4} strokeDasharray="5 11" strokeLinecap="round" transform="translate(0 1.5)" />
				<path d={d} fill="none" stroke="#f0d3a2" strokeWidth={2.2} strokeDasharray="5 11" strokeLinecap="round" />
			</g>
		</svg>
	);
};

// ---------------------------------------------------------------- main
export const TasanBrandIntroV2: React.FC<{ plate?: string }> = ({ plate = 'busy' }) => {
	const f = useCurrentFrame();
	const pose = poseAt(f);
	const kling = f < XF1 ? 1 - iv(f, XF0, XF1) : 0;
	const own = iv(f, XF0, XF1);
	const lineOut = iv(f, 136, 150, Easing.in(Easing.quad));
	const flightK = iv(f, LAUNCH - 2, LAUNCH + 16);

	// black: radial, generous, follows the logo a little as it leaves, then dissolves completely
	const blackIn = iv(f, 0, 14, Easing.out(Easing.quad));
	const blackOut = iv(f, LAUNCH - 2, LAUNCH + 20, Easing.inOut(Easing.sin));
	const bx = 960 + (pose.x - HOME.x) * 0.25 * blackOut;
	const by = 530 + (pose.y - HOME.y) * 0.25 * blackOut;
	const black = `radial-gradient(ellipse ${1080 * (1 - 0.3 * blackOut)}px ${470 * (1 - 0.3 * blackOut)}px at ${bx}px ${by}px, rgba(2,4,8,0.96) 0%, rgba(2,4,8,0.95) 36%, rgba(2,4,8,0.9) 48%, rgba(2,4,8,0.78) 58%, rgba(2,4,8,0.6) 67%, rgba(2,4,8,0.4) 76%, rgba(2,4,8,0.22) 84%, rgba(2,4,8,0.09) 91%, rgba(2,4,8,0.025) 96%, rgba(2,4,8,0) 100%)`;

	// warm "first light" behind the peaks: rises slowly during the build, gone with the black
	const warm = iv(f, 20, 120, sinIO) * (1 - blackOut);

	const sigma = Math.min(7, 0.11 * Math.hypot(pose.vx, pose.vy));
	const angle = Math.atan2(pose.vy, pose.vx);
	const wm = 1 - 0.15 * iv(f, FADE_WM[0], FADE_WM[1], sinIO);
	const shadowK = flightK;
	const inFlight = iv(f, LAUNCH, LAUNCH + 6) * (1 - iv(f, LAUNCH + 26, LAUNCH + 40));

	const groupTransform = `translate(${pose.x}px, ${pose.y}px) perspective(1100px) rotateX(${pose.rx}deg) rotateY(${pose.ry}deg) rotateZ(${pose.rz}deg) scale(${pose.s})`;
	// the Kling picture gets exactly the same "life" transform as the own letters (they must match during the cross-fade)
	const klingTransform = `translate(${pose.x - HOME.x}px, ${pose.y - HOME.y}px) scale(${pose.s})`;
	const klingMask = 'radial-gradient(ellipse 760px 330px at 958px 482px, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 62%, rgba(0,0,0,0.75) 74%, rgba(0,0,0,0.35) 86%, rgba(0,0,0,0.08) 95%, rgba(0,0,0,0) 100%)';

	return (
		<AbsoluteFill style={{ backgroundColor: '#000' }}>
			<OffthreadVideo src={staticFile(`_brandtest/${plate}.mp4`)} muted playbackRate={6 / (INTRO_V2_FRAMES / FPS)} style={{ width: 1920, height: 1080, objectFit: 'cover' }} />
			<AbsoluteFill style={{ background: black, opacity: blackIn * (1 - blackOut) }} />
			{warm > 0.001 && (
				<AbsoluteFill
					style={{
						opacity: warm,
						background: `radial-gradient(ellipse 620px ${190 + 30 * warm}px at 960px ${700 - 40 * warm}px, rgba(255,190,120,0.24) 0%, rgba(255,175,105,0.12) 40%, rgba(255,160,90,0.04) 72%, rgba(255,160,90,0) 100%)`,
						mixBlendMode: 'screen',
					}}
				/>
			)}
			<Contours f={f} />

			{kling > 0 && (
				<AbsoluteFill style={{ mixBlendMode: 'screen', opacity: kling, maskImage: klingMask, WebkitMaskImage: klingMask, transformOrigin: `${HOME.x}px ${HOME.y}px`, transform: klingTransform }}>
					<OffthreadVideo src={staticFile(KLING_VIDEO_FILE)} muted style={{ position: 'absolute', left: 0, top: OFF_Y - OFF_Y, width: 1920, height: 1080, transform: `translateY(${OFF_Y}px)` }} />
				</AbsoluteFill>
			)}

			<Route f={f} />

			{own > 0 && (
				<MotionBlur id="v2-mb" sigma={sigma} angle={angle} ox={pose.x} oy={pose.y}>
					<AbsoluteFill style={{ opacity: own * wm, filter: shadowK > 0 ? `drop-shadow(0 ${1.5 * shadowK}px ${(3 + 4.5 * inFlight) * shadowK}px rgba(0,0,0,${0.5 * shadowK}))` : undefined }}>
						<div style={{ position: 'absolute', left: 0, top: 0, width: 0, height: 0, transform: groupTransform, transformStyle: 'flat' }}>
							{LETTERS.map((id) => (
								<Letter key={id} id={id} f={f} s={pose.s} />
							))}
							{lineOut < 1 && (
								<img
									src={img('line')}
									style={{
										position: 'absolute',
										left: BOX.line.x - ORIGIN_SRC.x,
										top: BOX.line.y - ORIGIN_SRC.y,
										width: BOX.line.w,
										height: BOX.line.h,
										opacity: 1 - lineOut,
										transform: `scaleX(${1 - 0.35 * lineOut})`,
										filter: lineOut > 0 ? `blur(${5 * lineOut}px)` : undefined,
									}}
								/>
							)}
							<Glint f={f} />
						</div>
					</AbsoluteFill>
				</MotionBlur>
			)}

			<Audio src={staticFile('brand/audio/logo/tasan-intro-v2.wav')} />
		</AbsoluteFill>
	);
};
