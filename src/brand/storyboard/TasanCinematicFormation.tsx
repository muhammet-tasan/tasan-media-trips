import React from 'react';
import { AbsoluteFill, Audio, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { KLING_VIDEO_FILE } from '../TasanBrandIntro';
import { APPROVED_STYLEFRAME as AP } from '../styleframes/approved';
import { Checkerboard, PLATE, WM, falloffStops } from '../styleframes/TasanStyleframe';

/**
 * TASAN brand intro — MOTION STUDY "Cinematic Formation", step 1: S → ASA only (isolated quality checkpoint).
 * Idea: the S is point-symmetric; its two terminals point outward (bottom bar to the left, top bar to the right).
 * The A grow out of exactly these terminals as ONE continuous stroke each:
 *   A1  bottom bar runs left along the baseline → climbs the right leg → runs down the left leg
 *   A2  top bar runs right along the cap line to the apex → opens into both legs (staggered, like a tent)
 *   dots land last, out of depth (larger + soft → in place, sharp).
 * The letters are the ORIGINAL pixels (extracted rasters); legs are revealed by directional masks, the moving
 * bar segments are flat shapes of the S stroke thickness. Fully revealed A are drawn as plain images again,
 * so the resting state is the original artwork. Timing in frames @30 fps, transformation starts at 1.1 s.
 */

export const formationSchema = z.object({
	fassung: z.enum(['Motion Study', 'Einfach (Storyboard)']).describe('Motion Study oder bisherige einfache Transformation zum Vergleich'),
	hintergrund: z.enum(['hell', 'dunkel', 'natur', 'transparenz']).describe('Vorschauhintergrund (nicht Teil des Designs)'),
	dauer: z.number().int().min(12).max(48).step(1).describe('Dauer der Transformation pro A (Frames)'),
	versatzA2: z.number().int().min(-8).max(8).step(1).describe('Zeitversatz des zweiten A gegenüber dem ersten (Frames)'),
	unschaerfe: z.number().min(0).max(1).step(0.05).describe('Unschärfe: Bewegungsunschärfe der Balken + weiche Maskenkante'),
	tiefe: z.number().min(0).max(1).step(0.05).describe('Optische Tiefe: Landung der A-Punkte + kleine Gegenbewegung des S'),
	originalTon: z.boolean().describe('Ton des Original-Intros als Timing-Referenz'),
});
type Props = z.infer<typeof formationSchema>;
export const FORMATION_FRAMES = 90;
const T0 = 33; // 1.1 s

// ---------------------------------------------------------------- geometry (source px of the Kling frame)
const ORIGIN = { x: 445, y: 362 };
const BOX = {
	S: { x: 891, y: 362, w: 137, h: 132 },
	A1: { x: 654, y: 363, w: 159, h: 131 },
	A2: { x: 1102, y: 363, w: 159, h: 131 },
	dot: { x: 724, y: 445, w: 20, h: 21 },
};
const DOT2 = { ...BOX.dot, x: BOX.dot.x + (BOX.A2.x - BOX.A1.x) };
// inside an A png: apex, foot centres (measured from the alpha rows)
const APEX = { x: 79.5, y: 4 };
const FOOT_R = { x: 142, y: 127 };
const FOOT_L = { x: 17, y: 127 };
const LEG = Math.hypot(FOOT_R.x - APEX.x, FOOT_R.y - APEX.y); // ~138
const BAR = 19.5; // stroke thickness of the S bars
// moving bars: from the S terminals to the A
const JOIN = 18; // bars start well inside the S terminal: the blurred tail end stays hidden under the opaque S stroke
const BAR1 = { x0: BOX.S.x + 8 + JOIN, x1: BOX.A1.x + FOOT_R.x, y: BOX.S.y + 117.5 }; // bottom bar → A1 right foot (leftwards)
const BAR2 = { x0: BOX.S.x + 128 - JOIN, x1: BOX.A2.x + APEX.x, y: BOX.S.y + 14 }; // top bar → A2 apex (rightwards)
const LEN1 = Math.abs(BAR1.x1 - BAR1.x0);
const LEN2 = Math.abs(BAR2.x1 - BAR2.x0);
const TENT = 0.25 * LEG; // A2: right leg starts when the left one is a quarter down

type P = { x: number; y: number };
/** convex polygon ∩ half-plane {q : (q-o)·n <= c} (Sutherland–Hodgman, one edge) */
const clip = (poly: P[], o: P, n: P, c: number): P[] => {
	const f = (q: P) => (q.x - o.x) * n.x + (q.y - o.y) * n.y - c;
	const out: P[] = [];
	for (let i = 0; i < poly.length; i++) {
		const a = poly[i];
		const b = poly[(i + 1) % poly.length];
		const fa = f(a);
		const fb = f(b);
		if (fa <= 0) out.push(a);
		if (fa * fb < 0) {
			const t = fa / (fa - fb);
			out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
		}
	}
	return out;
};
const unit = (a: P, b: P) => {
	const l = Math.hypot(b.x - a.x, b.y - a.y);
	return { x: (b.x - a.x) / l, y: (b.y - a.y) / l };
};
const HALF_L: P[] = [{ x: -10, y: -10 }, { x: 80, y: -10 }, { x: 80, y: 140 }, { x: -10, y: 140 }];
const HALF_R: P[] = [{ x: 80, y: -10 }, { x: 170, y: -10 }, { x: 170, y: 140 }, { x: 80, y: 140 }];
/** revealed part of one leg: `from` = end where the reveal starts, r = 0..1 */
const legPoly = (half: P[], from: P, to: P, r: number): P[] => {
	if (r <= 0) return [];
	const d = unit(from, to);
	const start = { x: from.x - d.x * 10, y: from.y - d.y * 10 }; // include the leg's end cap
	return clip(half, start, d, r * (LEG + 20));
};
const pts = (p: P[]) => p.map((q) => `${q.x.toFixed(2)},${q.y.toFixed(2)}`).join(' ');
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const PEN = Easing.bezier(0.62, 0, 0.24, 1); // accelerates out of the S, decelerates into the last leg

// ---------------------------------------------------------------- pieces
const img = (name: string) => staticFile(`brand/wordmark-original/letters/${name}.png`);

/** an A built from masked halves; plain image once complete */
const MaskedA: React.FC<{ id: 'A1' | 'A2'; legL: number; legR: number; fromTopL: boolean; fromTopR: boolean; feather: number; dotDone: boolean }> = ({ id, legL, legR, fromTopL, fromTopR, feather, dotDone }) => {
	const b = BOX[id];
	const pos = { position: 'absolute' as const, left: b.x - ORIGIN.x, top: b.y - ORIGIN.y, width: b.w, height: b.h };
	// resting state = the original letter image (its own dot included); until the dot has landed it is masked out
	if (legL >= 1 && legR >= 1 && dotDone) return <Img src={img(id)} style={pos} />;
	const pl = fromTopL ? legPoly(HALF_L, APEX, FOOT_L, legL) : legPoly(HALF_L, FOOT_L, APEX, legL);
	const pr = fromTopR ? legPoly(HALF_R, APEX, FOOT_R, legR) : legPoly(HALF_R, FOOT_R, APEX, legR);
	const mid = `m-${id}`;
	return (
		<svg style={{ ...pos, overflow: 'visible' }} viewBox={`0 0 ${b.w} ${b.h}`}>
			<defs>
				<filter id={`${mid}-f`} x="-20%" y="-20%" width="140%" height="140%">
					<feGaussianBlur stdDeviation={Math.max(0.001, feather)} />
				</filter>
				<mask id={mid} maskUnits="userSpaceOnUse" x={-20} y={-20} width={b.w + 40} height={b.h + 40}>
					<g filter={legL >= 1 && legR >= 1 ? undefined : `url(#${mid}-f)`}>
						{pl.length > 2 && <polygon points={pts(pl)} fill="#fff" />}
						{pr.length > 2 && <polygon points={pts(pr)} fill="#fff" />}
					</g>
					<rect x={60} y={78} width={40} height={28} fill="#000" />
				</mask>
			</defs>
			<image href={img(id)} width={b.w} height={b.h} mask={`url(#${mid})`} />
		</svg>
	);
};

/** a moving segment of the S bar (head runs ahead, tail follows and retracts) */
const MovingBar: React.FC<{ id: string; x0: number; x1: number; y: number; head: number; tail: number; blur: number }> = ({ id, x0, x1, y, head, tail, blur }) => {
	if (head - tail <= 0.01) return null;
	const dir = Math.sign(x1 - x0);
	const a = x0 + dir * tail;
	const b = x0 + dir * head;
	const left = Math.min(a, b) - ORIGIN.x;
	const w = Math.abs(b - a);
	return (
		<svg style={{ position: 'absolute', left: left - 40, top: y - ORIGIN.y - BAR / 2 - 10, width: w + 80, height: BAR + 20, overflow: 'visible' }}>
			<defs>
				<filter id={`${id}-mb`} x="-50%" y="-50%" width="200%" height="200%">
					<feGaussianBlur stdDeviation={`${Math.max(0.001, blur)} 0`} />
				</filter>
			</defs>
			<rect x={40} y={10} width={w} height={BAR} fill="#f6f8fa" filter={`url(#${id}-mb)`} />
		</svg>
	);
};

const DotLanding: React.FC<{ box: typeof BOX.dot; k: number; tiefe: number }> = ({ box, k, tiefe }) => {
	if (k <= 0 || k >= 1) return null; // landed: the dot is part of the A image again
	const e = Easing.out(Easing.cubic)(k);
	return (
		<Img
			src={img('dot')}
			style={{
				position: 'absolute',
				left: box.x - ORIGIN.x,
				top: box.y - ORIGIN.y,
				width: box.w,
				height: box.h,
				opacity: interpolate(k, [0, 0.45], [0, 1], { extrapolateRight: 'clamp' }),
				transform: k >= 1 ? undefined : `scale(${1 + 1.8 * tiefe * (1 - e)})`,
				filter: k >= 1 ? undefined : `blur(${4 * tiefe * (1 - e)}px)`,
			}}
		/>
	);
};

// ---------------------------------------------------------------- main
export const TasanCinematicFormation: React.FC<Props> = ({ fassung, hintergrund, dauer, versatzA2, unschaerfe, tiefe, originalTon }) => {
	const f = useCurrentFrame();
	const { width, height } = useVideoConfig();
	const logoW = AP.logoGroesse * width;
	const s = logoW / WM.w;
	const logoH = WM.hLetters * s;
	const rx = AP.ausdehnung * logoW * 0.62;
	const ry = AP.ausdehnung * logoW * 0.3;
	const at = (b: { x: number; y: number; w: number; h: number }) => ({ position: 'absolute' as const, left: b.x - ORIGIN.x, top: b.y - ORIGIN.y, width: b.w, height: b.h });

	let content: React.ReactNode;
	if (fassung === 'Einfach (Storyboard)') {
		// the previous transformation: finished A slide out from behind the S
		const k = Easing.out(Easing.cubic)(clamp01((f - T0) / dauer));
		const sx = BOX.S.x + BOX.S.w / 2;
		content = (
			<>
				{(['A1', 'A2'] as const).map((id) => {
					const cx = BOX[id].x + BOX[id].w / 2;
					return <Img key={id} src={img(id)} style={{ ...at(BOX[id]), opacity: k, transform: `translateX(${(sx - cx) * (1 - k)}px)` }} />;
				})}
				<Img src={img('S')} style={at(BOX.S)} />
			</>
		);
	} else {
		// one pen progress per A, in source px along its stroke
		const total1 = LEN1 + 2 * LEG;
		const total2 = LEN2 + TENT + LEG;
		const p1 = PEN(clamp01((f - T0) / dauer)) * total1;
		const p2 = PEN(clamp01((f - T0 - versatzA2) / dauer)) * total2;
		const tail1 = Math.max(0, p1 - 0.55 * LEN1);
		const tail2 = Math.max(0, p2 - 0.55 * LEN2);
		// bar speed (px/frame, source) for the directional blur
		const v1 = (PEN(clamp01((f + 0.5 - T0) / dauer)) - PEN(clamp01((f - 0.5 - T0) / dauer))) * total1;
		const v2 = (PEN(clamp01((f + 0.5 - T0 - versatzA2) / dauer)) - PEN(clamp01((f - 0.5 - T0 - versatzA2) / dauer))) * total2;
		// the S gives a tiny counter-impulse as its bars are pulled out
		const sImp = interpolate(f, [T0 - 4, T0 + 2, T0 + 10], [0, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.sin) });
		const dotLand1 = clamp01((f - (T0 + dauer * 0.82)) / 8);
		const dotLand2 = clamp01((f - (T0 + versatzA2 + dauer * 0.82)) / 8);
		content = (
			<>
				<Img src={img('S')} style={{ ...at(BOX.S), transform: `scale(${1 - 0.018 * tiefe * sImp})` }} />
				<MovingBar id="bar1" x0={BAR1.x0} x1={BAR1.x1} y={BAR1.y} head={Math.min(p1, LEN1)} tail={Math.min(tail1, LEN1)} blur={unschaerfe * 0.35 * v1} />
				<MovingBar id="bar2" x0={BAR2.x0} x1={BAR2.x1} y={BAR2.y} head={Math.min(p2, LEN2)} tail={Math.min(tail2, LEN2)} blur={unschaerfe * 0.35 * v2} />
				<MaskedA id="A1" legR={clamp01((p1 - LEN1) / LEG)} legL={clamp01((p1 - LEN1 - LEG) / LEG)} fromTopL fromTopR={false} feather={unschaerfe * 3} dotDone={dotLand1 >= 1} />
				<MaskedA id="A2" legL={clamp01((p2 - LEN2) / LEG)} legR={clamp01((p2 - LEN2 - TENT) / LEG)} fromTopL fromTopR feather={unschaerfe * 3} dotDone={dotLand2 >= 1} />
				<DotLanding box={BOX.dot} k={dotLand1} tiefe={tiefe} />
				<DotLanding box={DOT2} k={dotLand2} tiefe={tiefe} />
			</>
		);
	}

	return (
		<AbsoluteFill style={{ backgroundColor: '#000' }}>
			{/* preview background — not part of the design */}
			{hintergrund === 'transparenz' ? <Checkerboard /> : <Img src={staticFile(PLATE[hintergrund])} style={{ width, height, objectFit: 'cover' }} />}
			{/* approved darkening */}
			<AbsoluteFill style={{ background: `radial-gradient(ellipse ${rx}px ${ry}px at ${width / 2}px ${height / 2}px, ${falloffStops(AP.intensitaet, AP.weichheit)})` }} />
			<div style={{ position: 'absolute', left: width / 2 - logoW / 2, top: height / 2 - logoH / 2, width: WM.w, height: WM.hLetters, transform: `scale(${s})`, transformOrigin: '0 0' }}>
				{content}
			</div>
			{originalTon && <Audio src={staticFile(KLING_VIDEO_FILE)} />}
		</AbsoluteFill>
	);
};
