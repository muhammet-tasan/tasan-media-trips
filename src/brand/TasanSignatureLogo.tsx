import React, { useId } from 'react';
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { CAP, DOT, POLYS, SLOTS, WORD_W, pathD, type Letter } from './signature';
import { CLAMP } from '../components/shared';

/**
 * TASAN "Signatur" logo — split-A choreography with layered SVG glass (alpha-safe, exports as transparent ProRes/PNG).
 *
 * Choreography (30 fps, local frames):
 *   0-12   one single A forms in the middle of the frame
 *   14-34  the A splits into two identical A's that glide apart; S forms in the gap (20-34)
 *   26-43  T and N slide out of the A's, slightly staggered
 *   40-60  complete logo is presented: a light sweep crosses the glass, short accent at frame 42
 *   56-90  swooping flight into the corner on a curved path (own curves for position / scale / bank), subtle overshoot
 *   >= 90  completely static: the last frame IS the watermark
 * The sonic logo (scripts/brand/make-sonic-logo-v3.py) is locked to SIG — keep both in sync.
 *
 * Material (closed bodies, no contour tubes): milky tint gradient, light crescent on the lit edges, shaded crescent on the far side,
 * faint caustic along the lower inner edge, hairline inner edge, broad moving sheen, soft shadow. The light direction rotates
 * slowly while the logo builds and flies and is fixed from the end of the flight on.
 * Three.js/R3F was evaluated for this mark and rejected (see docs/LEARNINGS.md): without footage behind it there is nothing to refract.
 */
export const SIG_DURATION = 96;
export const SIG_LAST_FRAME = SIG_DURATION - 1;
export const SIG = {
	aIn: [0, 12],
	split: [14, 34],
	sIn: [20, 34],
	tIn: [26, 40],
	nIn: [29, 43],
	accent: 42,
	sweep: [40, 60],
	flight: [56, 90],
} as const;

export type SigCorner = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
type Props = { corner?: SigCorner; frameOverride?: number; wordFraction?: number };

const E = (f: number, a: number, b: number, easing: (t: number) => number = Easing.inOut(Easing.cubic)) => interpolate(f, [a, b], [0, 1], { ...CLAMP, easing });
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const PAD = 40;
const VB_W = WORD_W + 2 * PAD;
const VB_H = CAP + 2 * PAD;

type Inst = { id: string; letter: Letter; cx: number; op: number; sc: number; dot: boolean };

export const TasanSignatureLogo: React.FC<Props> = ({ corner = 'top-left', frameOverride, wordFraction = 0.4 }) => {
	const current = useCurrentFrame();
	const f = frameOverride ?? current;
	const { width: W, height: H } = useVideoConfig();
	const uid = useId().replace(/:/g, '');
	const id = (s: string) => `${uid}-${s}`;

	// ---- screen geometry -------------------------------------------------------------------------------------------
	const u = (W * wordFraction) / WORD_W; // px per unit at full size
	const bw = VB_W * u;
	const bh = VB_H * u;
	const C = { x: W / 2, y: H / 2 };
	const uEnd = (W * 0.1) / WORD_W;
	const sEnd = uEnd / u;
	const mg = W * 0.035;
	const wmW = WORD_W * uEnd;
	const wmH = CAP * uEnd;
	const T = {
		x: (corner.endsWith('left') ? mg + wmW / 2 : W - mg - wmW / 2) - C.x,
		y: (corner.startsWith('top') ? mg + wmH / 2 : H - mg - wmH / 2) - C.y,
	};

	// ---- flight: curved path, own curves for position and scale, subtle overshoot -------------------------------------
	const pP = E(f, SIG.flight[0], SIG.flight[1], Easing.bezier(0.5, 0, 0.16, 1.07));
	const pS = E(f, SIG.flight[0], SIG.flight[1], Easing.bezier(0.42, 0, 0.2, 1.04));
	const ctrl = { x: T.x * 0.9, y: T.y * -0.1 }; // swings out to the left (and a touch down), then rises into the corner
	const bez = (t: number) => ({
		x: 2 * (1 - t) * t * ctrl.x + t * t * T.x,
		y: 2 * (1 - t) * t * ctrl.y + t * t * T.y,
	});
	const pos = bez(pP);
	const s = lerp(1, sEnd, pS);
	const fl = E(f, SIG.flight[0], SIG.flight[1], Easing.inOut(Easing.sin));
	const bank = Math.sin(fl * Math.PI) * -3.2; // degrees, 0 at both ends

	// ---- letters ---------------------------------------------------------------------------------------------------------
	const slot = (sid: string) => SLOTS.find((q) => q.id === sid)!;
	const cx = (sid: string) => slot(sid).x + POLYS[slot(sid).letter].w / 2; // unit space, word origin at 0
	const mid = WORD_W / 2;
	const aIn = E(f, SIG.aIn[0], SIG.aIn[1], Easing.out(Easing.cubic));
	const split = E(f, SIG.split[0], SIG.split[1], Easing.bezier(0.55, 0, 0.1, 1));
	const sP = E(f, SIG.sIn[0], SIG.sIn[1], Easing.out(Easing.cubic));
	const tP = E(f, SIG.tIn[0], SIG.tIn[1], Easing.bezier(0.3, 0, 0.1, 1));
	const nP = E(f, SIG.nIn[0], SIG.nIn[1], Easing.bezier(0.3, 0, 0.1, 1));
	const fade = (a: number) => E(f, a, a + 8, Easing.out(Easing.quad));
	const insts: Inst[] = [
		{ id: 'A1', letter: 'A', cx: lerp(mid, cx('A1'), split), op: aIn, sc: lerp(0.9, 1, aIn), dot: true },
		{ id: 'A2', letter: 'A', cx: lerp(mid, cx('A2'), split), op: aIn * E(f, SIG.split[0], SIG.split[0] + 5, Easing.out(Easing.quad)), sc: lerp(0.9, 1, aIn), dot: true },
		{ id: 'S', letter: 'S', cx: cx('S'), op: sP, sc: lerp(0.8, 1, sP), dot: false },
		{ id: 'T', letter: 'T', cx: lerp(cx('T') + 26, cx('T'), tP), op: fade(SIG.tIn[0]), sc: lerp(0.92, 1, tP), dot: false },
		{ id: 'N', letter: 'N', cx: lerp(cx('N') - 26, cx('N'), nP), op: fade(SIG.nIn[0]), sc: lerp(0.92, 1, nP), dot: false },
	];

	// ---- light -----------------------------------------------------------------------------------------------------------
	const ang = (lerp(300, 232, E(f, 0, SIG.flight[1], Easing.out(Easing.cubic))) * Math.PI) / 180;
	const L = { x: Math.cos(ang), y: Math.sin(ang) };
	const unitPx = u * s;
	const k = Math.max(1.7, 2.4 / unitPx); // crescent offset in units (>= ~2.4 screen px)
	const hair = Math.max(0.6, 1.0 / unitPx);
	const sweep = E(f, SIG.sweep[0], SIG.sweep[1], Easing.inOut(Easing.sin));
	const sweepX = lerp(-60, WORD_W + 40, sweep);
	const accent = Math.max(0, 1 - Math.abs(f - SIG.accent) / 6);
	const scrim = 0.16 * E(f, 4, 16) * (1 - E(f, SIG.flight[0], SIG.flight[0] + 14));
	const shadowSoft = lerp(14, 4.5, pS);

	const LetterShapes: React.FC<{ fill: string; dx?: number; dy?: number; dots?: boolean }> = ({ fill, dx = 0, dy = 0, dots = true }) => (
		<g transform={`translate(${dx} ${dy})`}>
			{insts.map((q) => {
				const { pts, w } = POLYS[q.letter];
				return (
					<g key={q.id} opacity={q.op} transform={`translate(${PAD + q.cx} ${PAD + CAP / 2}) scale(${q.sc}) translate(${-w / 2} ${-CAP / 2})`}>
						<path d={pathD(pts)} fill={fill} />
						{dots && q.dot && <circle cx={DOT.dx} cy={DOT.dy} r={DOT.r} fill={fill} />}
					</g>
				);
			})}
		</g>
	);
	const box = { maskUnits: 'userSpaceOnUse' as const, x: -200, y: -200, width: VB_W + 400, height: VB_H + 400 };
	const Layer: React.FC<{ fill: string; opacity?: number }> = ({ fill, opacity }) => <rect x={-200} y={-200} width={VB_W + 400} height={VB_H + 400} fill={fill} opacity={opacity} />;

	return (
		<div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
			{scrim > 0.001 && (
				<div style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse 34% 20% at 50% 50%, rgba(0,0,0,${scrim}) 0%, rgba(0,0,0,${scrim * 0.5}) 50%, rgba(0,0,0,0) 100%)` }} />
			)}
			<div
				style={{
					position: 'absolute',
					inset: 0,
					transformOrigin: `${C.x}px ${C.y}px`,
					transform: `translate(${pos.x}px, ${pos.y}px) rotate(${bank}deg) scale(${s})`,
					opacity: lerp(1, 0.95, pS),
				}}
			>
				<svg
					width={bw}
					height={bh}
					viewBox={`0 0 ${VB_W} ${VB_H}`}
					style={{
						position: 'absolute',
						left: C.x - bw / 2,
						top: C.y - bh / 2,
						overflow: 'visible',
						filter: `drop-shadow(0 0 ${Math.max(0.7, 1.2 / s)}px rgba(0,0,0,0.5)) drop-shadow(0 ${shadowSoft * 0.4}px ${shadowSoft}px rgba(0,0,0,0.38))`,
					}}
				>
					<defs>
						<linearGradient id={id('tint')} x1="0" y1="0" x2="0" y2="1">
							<stop offset="0" stopColor="#ffffff" stopOpacity="0.6" />
							<stop offset="0.5" stopColor="#e4f0f6" stopOpacity="0.32" />
							<stop offset="1" stopColor="#0b1a24" stopOpacity="0.5" />
						</linearGradient>
						<linearGradient id={id('sw')} x1="0" y1="0" x2="1" y2="0">
							<stop offset="0" stopColor="#fff" stopOpacity="0" />
							<stop offset="0.5" stopColor="#fff" stopOpacity="0.55" />
							<stop offset="1" stopColor="#fff" stopOpacity="0" />
						</linearGradient>
						<linearGradient id={id('edge')} x1={0.5 + L.x * 0.5} y1={0.5 + L.y * 0.5} x2={0.5 - L.x * 0.5} y2={0.5 - L.y * 0.5}>
							<stop offset="0" stopColor="#fff" stopOpacity="1" />
							<stop offset="0.55" stopColor="#fff" stopOpacity="0.4" />
							<stop offset="1" stopColor="#d9eef8" stopOpacity="0.55" />
						</linearGradient>
						<filter id={id('erode')} x="-5%" y="-5%" width="110%" height="110%">
							<feMorphology operator="erode" radius={hair} />
						</filter>
						<filter id={id('soft')} x="-5%" y="-5%" width="110%" height="110%">
							<feGaussianBlur stdDeviation={Math.max(0.35, 0.65 / unitPx)} />
						</filter>
						<mask id={id('body')} {...box}>
							<LetterShapes fill="#fff" />
						</mask>
						<mask id={id('hi')} {...box}>
							<LetterShapes fill="#fff" />
							<LetterShapes fill="#000" dx={-L.x * k} dy={-L.y * k} />
						</mask>
						<mask id={id('shade')} {...box}>
							<LetterShapes fill="#fff" />
							<LetterShapes fill="#000" dx={L.x * k * 1.4} dy={L.y * k * 1.4} />
						</mask>
						<mask id={id('caus')} {...box}>
							<LetterShapes fill="#fff" />
							<LetterShapes fill="#000" dy={-k * 1.4} />
						</mask>
						<mask id={id('ring')} {...box}>
							<LetterShapes fill="#fff" />
							<g filter={`url(#${id('erode')})`}>
								<LetterShapes fill="#000" />
							</g>
						</mask>
					</defs>

					<g mask={`url(#${id('body')})`}>
						<Layer fill={`url(#${id('tint')})`} />
					</g>
					<g mask={`url(#${id('shade')})`} filter={`url(#${id('soft')})`}>
						<Layer fill="#06121a" opacity={0.42} />
					</g>
					<g mask={`url(#${id('caus')})`} filter={`url(#${id('soft')})`}>
						<Layer fill="#c9ecff" opacity={0.38} />
					</g>
					{sweep > 0.001 && sweep < 0.999 && (
						<g mask={`url(#${id('body')})`}>
							<g transform={`translate(${PAD + sweepX} 0) skewX(-16)`}>
								<rect x={0} y={-100} width={70} height={VB_H + 200} fill={`url(#${id('sw')})`} />
							</g>
						</g>
					)}
					{accent > 0.01 && (
						<g mask={`url(#${id('body')})`}>
							<Layer fill="#fff" opacity={0.3 * accent} />
						</g>
					)}
					<g mask={`url(#${id('ring')})`}>
						<Layer fill={`url(#${id('edge')})`} opacity={0.75} />
					</g>
					<g mask={`url(#${id('hi')})`} filter={`url(#${id('soft')})`}>
						<Layer fill="#fff" opacity={0.85} />
					</g>
				</svg>
			</div>
		</div>
	);
};

/** Static watermark = the animation's last frame (1-frame composition, PNG with alpha). */
export const TasanSignatureWatermark: React.FC<Props> = (props) => <TasanSignatureLogo {...props} frameOverride={SIG_LAST_FRAME} />;
