import React, { useId } from 'react';
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { CLAMP } from '../components/shared';

/**
 * TASAN logo — Frost V2 (iteration of `TasanLogo` variant `frost`, which stays untouched as the V1 reference).
 *
 * What changed vs. V1 (all alpha-safe, so the transparent CapCut export carries the full look):
 * - Compact wordmark: narrower letters, ~40 % less tracking, optical kerning (T-A pair tightened), ~25 % narrower overall.
 * - Spatial glass from stacked mask layers: body gradient, lit-side crescent highlight, shaded far-side crescent,
 *   bright caustic along the lower inner edge, directional rim light, faint chromatic fringe on the rim, glass-bead dots.
 *   The light source ROTATES slowly while the logo builds and travels, so reflections slide over the letters (dynamic light);
 *   it is fixed from the end of the move on, so the animation's last frame is the static watermark.
 * - Letters form by a bottom-up wipe with blur-in, tiny scale/drift and stagger, followed by a diagonal specular sweep and a thin
 *   horizontal anamorphic streak (a nod to the light line of the old logo).
 * - Optical sizing: while shrinking, strokes get heavier and tracking opens so the watermark stays legible.
 * - Move: scale leads, position follows with a different curve per axis (gentle arc), long soft landing.
 * - `backdrop` (same footage element as underneath) turns the glass into real glass (magnified, slightly blurred footage inside
 *   the letters); the transparent export simply omits it.
 *
 * Timeline (30 fps, 76 frames = 2.53 s): letters form 2-32, sweep 24-46, hold, move 40-70, static from 70.
 * The sonic logo (scripts/brand/make-sonic-logo.py) is locked to these constants — keep both in sync.
 */

export const TASAN_V2_DURATION = 76;
export const TASAN_V2_LAST_FRAME = TASAN_V2_DURATION - 1;
export const V2_LETTER_START = 2;
export const V2_LETTER_STAGGER = 3;
export const V2_LETTER_DUR = 18;
export const V2_SWEEP_START = 24;
export const V2_SWEEP_END = 46;
export const V2_MOVE_START = 40;
export const V2_MOVE_END = 70;

export type TasanV2Corner = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';

const GLYPHS: { d: string; w: number; dot?: [number, number] }[] = [
	{ d: 'M0 0H56M28 0V100', w: 56 },
	{ d: 'M0 100L30 0L60 100', w: 60, dot: [30, 79] },
	{ d: 'M46 18C42 8 35 0 25 0C13 0 5 8 5 20C5 33 14 40 25 46C37 52 48 59 48 74C48 90 38 100 25 100C14 100 6 92 3 80', w: 50 },
	{ d: 'M0 100L30 0L60 100', w: 60, dot: [30, 79] },
	{ d: 'M0 100V0L54 100V0', w: 54 },
];
// kerning added after letter i (T-A is an open pair, A-S / S-A / A-N are near-neutral)
const KERN = [-12, -2, -2, -2, 0];
const PAD = 26;
const GAP_BIG = 30;
const GAP_WM = 37;
const STROKE_BIG = 16;
const STROKE_WM = 20;
const WORD_FRACTION = 0.36; // word width at full size relative to frame width
const WM_FRACTION = 0.1; // word width as watermark
const MARGIN = 0.035;
const WM_OPACITY = 0.94;

const total = (gap: number) => GLYPHS.reduce((a, g, i) => a + g.w + KERN[i] + (i < GLYPHS.length - 1 ? gap : 0), 0);
const TOTAL_BIG = total(GAP_BIG);
const TOTAL_WM = total(GAP_WM);
const VB_W = TOTAL_WM + 2 * PAD + 8;
const VB_H = 100 + 2 * PAD;

const E = (f: number, a: number, b: number, easing: (t: number) => number = Easing.inOut(Easing.cubic)) =>
	interpolate(f, [a, b], [0, 1], { ...CLAMP, easing });
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

type Props = {
	corner?: TasanV2Corner;
	/** The same footage element that plays underneath (full frame) -> real glass. Omit for the transparent export. */
	backdrop?: React.ReactNode;
	/** Soft dark scrim behind the big logo (readability on bright footage). */
	scrim?: number;
	/** Render this animation frame instead of the current one (TasanWatermarkV2). */
	frameOverride?: number;
};

export const TasanLogoFrostV2: React.FC<Props> = ({ corner = 'top-left', backdrop, scrim = 0.2, frameOverride }) => {
	const current = useCurrentFrame();
	const f = frameOverride ?? current;
	const { width: W, height: H } = useVideoConfig();
	const uid = useId().replace(/:/g, '');
	const id = (s: string) => `${uid}-${s}`;

	// ---- screen geometry -------------------------------------------------------------------------------------------
	const u = (W * WORD_FRACTION) / TOTAL_BIG; // px per unit at full size
	const bw = VB_W * u;
	const bh = VB_H * u;
	const C = { x: W / 2, y: H / 2 };
	const sEnd = (W * WM_FRACTION) / (TOTAL_WM * u);
	const mg = W * MARGIN;
	const wmWordW = (TOTAL_WM + STROKE_WM) * u * sEnd;
	const wmWordH = (100 + STROKE_WM) * u * sEnd;
	const target = {
		x: corner.endsWith('left') ? mg + wmWordW / 2 : W - mg - wmWordW / 2,
		y: corner.startsWith('top') ? mg + wmWordH / 2 : H - mg - wmWordH / 2,
	};
	const mS = E(f, V2_MOVE_START, V2_MOVE_END, Easing.bezier(0.45, 0, 0.3, 1)); // scale leads
	const mX = E(f, V2_MOVE_START + 2, V2_MOVE_END, Easing.bezier(0.5, 0, 0.26, 1)); // x follows
	const mY = E(f, V2_MOVE_START + 3, V2_MOVE_END, Easing.bezier(0.55, 0, 0.3, 1)); // y lags slightly -> soft arc
	const mO = E(f, V2_MOVE_START, V2_MOVE_END, Easing.inOut(Easing.quad)); // optical sizing / opacity
	const s = lerp(1, sEnd, mS);
	const d = { x: (target.x - C.x) * mX, y: (target.y - C.y) * mY };
	const x0 = C.x - bw / 2;
	const y0 = C.y - bh / 2;
	const Cs = { x: C.x + d.x, y: C.y + d.y };
	const opacity = lerp(1, WM_OPACITY, mO);

	// ---- optical sizing --------------------------------------------------------------------------------------------
	const gap = lerp(GAP_BIG, GAP_WM, mO);
	const SW = lerp(STROKE_BIG, STROKE_WM, mO);
	const xs: number[] = [];
	let acc = 0;
	GLYPHS.forEach((g, i) => {
		xs.push(acc);
		acc += g.w + KERN[i] + gap;
	});
	const wordW = acc - gap;
	const shift = (VB_W - 2 * PAD) / 2 - wordW / 2; // centred in the fixed viewBox

	// ---- per-letter state -----------------------------------------------------------------------------------------
	const letter = (i: number) => {
		const a = V2_LETTER_START + V2_LETTER_STAGGER * i;
		const p = E(f, a, a + V2_LETTER_DUR, Easing.out(Easing.cubic));
		const w = E(f, a, a + V2_LETTER_DUR, Easing.inOut(Easing.sin));
		return { p, w, op: E(f, a, a + V2_LETTER_DUR * 0.55, Easing.out(Easing.quad)), blur: (1 - p) * 7, sc: lerp(0.9, 1, p), drift: (1 - p) * 11 };
	};

	// ---- light: direction toward the light source; rotates during the build + move, fixed afterwards --------------------
	const ang = (lerp(305, 225, E(f, 0, V2_MOVE_END, Easing.out(Easing.cubic)) ) * Math.PI) / 180;
	const L = { x: Math.cos(ang), y: Math.sin(ang) };
	const unitPx = u * s;
	const k = Math.max(2.4, 2.1 / unitPx); // crescent offset in units (>= ~2 px on screen)
	const e = Math.max(1.0, 1.9 / unitPx); // rim width in units (>= ~1.9 px on screen)
	const Wi = Math.max(1, SW - 2 * e * 1.15); // inner body used for crescents (stays inside the rim)

	const sweepT = E(f, V2_SWEEP_START, V2_SWEEP_END, Easing.inOut(Easing.sin));
	const sweepX = lerp(-70, wordW + 30, sweepT);
	const streak = E(f, 22, 32, Easing.out(Easing.cubic)) * (1 - E(f, 32, 48, Easing.inOut(Easing.cubic)));
	const scrimA = scrim * E(f, 3, 16) * (1 - E(f, V2_MOVE_START + 2, V2_MOVE_START + 18));
	const beadGlow = E(f, 26, 34, Easing.out(Easing.cubic)) * (1 - E(f, 34, 52, Easing.inOut(Easing.cubic)));

	// ---- stroke renderer ---------------------------------------------------------------------------------------------
	const Glyphs: React.FC<{ color: string; width: number; dx?: number; dy?: number; dots?: boolean }> = ({ color, width, dx = 0, dy = 0, dots }) => (
		<g transform={`translate(${dx} ${dy})`}>
			{GLYPHS.map((g, i) => {
				const st = letter(i);
				const cx = g.w / 2;
				return (
					<g
						key={i}
						transform={`translate(${xs[i] + shift + PAD} ${PAD + st.drift}) translate(${cx} 50) scale(${st.sc}) translate(${-cx} -50)`}
						opacity={st.op}
						filter={st.blur > 0.05 ? `url(#${id(`b${i}`)})` : undefined}
						mask={st.w < 0.999 ? `url(#${id(`w${i}`)})` : undefined}
					>
						<path d={g.d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />
						{dots && g.dot && <circle cx={g.dot[0]} cy={g.dot[1]} r={width * 0.3} fill={color} />}
					</g>
				);
			})}
		</g>
	);
	// crescent = A minus A shifted by v: remains on the side opposite to v
	const Crescent: React.FC<{ width: number; vx: number; vy: number }> = ({ width, vx, vy }) => (
		<>
			<Glyphs color="#fff" width={width} />
			<Glyphs color="#000" width={width} dx={vx} dy={vy} />
		</>
	);
	const maskBox = { maskUnits: 'userSpaceOnUse' as const, x: -300, y: -300, width: VB_W + 600, height: 700 };

	// ---- real-glass backdrop (screen -> svg unit mapping keeps the footage registered) --------------------------------
	const A = 1 / unitPx;
	const bx = ((-C.x - d.x) / s + C.x - x0) / u;
	const by = ((-C.y - d.y) / s + C.y - y0) / u;
	const FX = -PAD - 120;
	const FY = -PAD - 40;
	const Refract = backdrop ? (
		<foreignObject x={FX} y={FY} width={VB_W + 240} height={VB_H + 80} mask={`url(#${id('body')})`}>
			<div style={{ position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: '0 0', transform: `translate(${bx - FX}px, ${by - FY}px) scale(${A})` }}>
				<div style={{ position: 'absolute', inset: 0, transformOrigin: `${Cs.x}px ${Cs.y}px`, transform: 'scale(1.05)', filter: 'blur(3px) brightness(1.1) saturate(1.25)' }}>{backdrop}</div>
			</div>
		</foreignObject>
	) : null;

	const gx = (a: number) => 0.5 + L.x * 0.5 * a;
	const gy = (a: number) => 0.5 + L.y * 0.5 * a;
	const hair = 1.3 / s;
	const soft = lerp(6, 14, mS);

	return (
		<div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
			{scrimA > 0.001 && (
				<div style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse 30% 24% at 50% 50%, rgba(0,0,0,${scrimA}) 0%, rgba(0,0,0,${scrimA * 0.55}) 45%, rgba(0,0,0,0) 100%)` }} />
			)}
			<div style={{ position: 'absolute', inset: 0, transformOrigin: `${C.x}px ${C.y}px`, transform: `translate(${d.x}px, ${d.y}px) scale(${s})`, opacity }}>
				<svg
					width={bw}
					height={bh}
					viewBox={`0 0 ${VB_W} ${VB_H}`}
					style={{ position: 'absolute', left: x0, top: y0, overflow: 'visible', filter: `drop-shadow(0 0 ${hair}px rgba(0,0,0,0.55)) drop-shadow(0 ${soft * 0.35}px ${soft}px rgba(0,0,0,0.38))` }}
				>
					<defs>
						{GLYPHS.map((_, i) => (
							<React.Fragment key={i}>
								<filter id={id(`b${i}`)} x="-40%" y="-40%" width="180%" height="180%">
									<feGaussianBlur stdDeviation={letter(i).blur} />
								</filter>
								<linearGradient id={id(`wg${i}`)} gradientUnits="userSpaceOnUse" x1="0" y1={lerp(112, -14, letter(i).w)} x2="0" y2={lerp(112, -14, letter(i).w) + 26}>
									<stop offset="0" stopColor="#000" />
									<stop offset="1" stopColor="#fff" />
								</linearGradient>
								<mask id={id(`w${i}`)} maskUnits="userSpaceOnUse" x={-80} y={-80} width={260} height={260}>
									<rect x={-80} y={-80} width={260} height={260} fill={`url(#${id(`wg${i}`)})`} />
								</mask>
							</React.Fragment>
						))}
						<linearGradient id={id('bodyG')} x1="0" y1="0" x2="0" y2="1">
							<stop offset="0" stopColor="#fff" stopOpacity="0.62" />
							<stop offset="0.5" stopColor="#e4f3fa" stopOpacity="0.26" />
							<stop offset="1" stopColor="#0a1822" stopOpacity="0.5" />
						</linearGradient>
						<linearGradient id={id('rimG')} x1={gx(1)} y1={gy(1)} x2={gx(-1)} y2={gy(-1)}>
							<stop offset="0" stopColor="#fff" stopOpacity="1" />
							<stop offset="0.5" stopColor="#f2fbff" stopOpacity="0.62" />
							<stop offset="1" stopColor="#d6f0fb" stopOpacity="0.46" />
						</linearGradient>
						<linearGradient id={id('swG')} x1="0" y1="0" x2="1" y2="0">
							<stop offset="0" stopColor="#fff" stopOpacity="0" />
							<stop offset="0.5" stopColor="#fff" stopOpacity="0.9" />
							<stop offset="1" stopColor="#fff" stopOpacity="0" />
						</linearGradient>
						<linearGradient id={id('stG')} x1="0" y1="0" x2="1" y2="0">
							<stop offset="0" stopColor="#cfefff" stopOpacity="0" />
							<stop offset="0.5" stopColor="#ffffff" stopOpacity="1" />
							<stop offset="1" stopColor="#cfefff" stopOpacity="0" />
						</linearGradient>
						<radialGradient id={id('bead')} cx={0.5 - L.x * 0.22} cy={0.5 - L.y * 0.22} r="0.7">
							<stop offset="0" stopColor="#fff" stopOpacity="0.95" />
							<stop offset="0.55" stopColor="#dff3fb" stopOpacity="0.45" />
							<stop offset="1" stopColor="#0a1822" stopOpacity="0.55" />
						</radialGradient>
						<filter id={id('soft')} x="-10%" y="-10%" width="120%" height="120%">
							<feGaussianBlur stdDeviation={Math.max(0.35, 0.7 / unitPx)} />
						</filter>
						<filter id={id('glow')} x="-30%" y="-300%" width="160%" height="700%">
							<feGaussianBlur stdDeviation="5" />
						</filter>

						<mask id={id('body')} {...maskBox}><Glyphs color="#fff" width={SW} dots /></mask>
						<mask id={id('ring')} {...maskBox}>
							<Glyphs color="#fff" width={SW} />
							<Glyphs color="#000" width={Math.max(0, SW - 2 * e)} />
						</mask>
						<mask id={id('hi')} {...maskBox}><Crescent width={Wi} vx={-L.x * k} vy={-L.y * k} /></mask>
						<mask id={id('shade')} {...maskBox}><Crescent width={Wi} vx={L.x * k * 1.3} vy={L.y * k * 1.3} /></mask>
						<mask id={id('caus')} {...maskBox}><Crescent width={Wi * 0.9} vx={0} vy={-k * 0.9} /></mask>
					</defs>

					{Refract}
					{/* body */}
					<g mask={`url(#${id('body')})`}>
						<rect x={-300} y={-60} width={VB_W + 600} height={240} fill={`url(#${id('bodyG')})`} />
					</g>
					{/* far-side inner shade (depth) */}
					<g mask={`url(#${id('shade')})`} filter={`url(#${id('soft')})`}>
						<rect x={-300} y={-60} width={VB_W + 600} height={240} fill="#06121a" opacity={0.5} />
					</g>
					{/* caustic along the lower inner edge */}
					<g mask={`url(#${id('caus')})`} filter={`url(#${id('soft')})`}>
						<rect x={-300} y={-60} width={VB_W + 600} height={240} fill="#c4ecff" opacity={0.5} />
					</g>
					{/* specular sweep inside the glass */}
					{sweepT > 0.001 && sweepT < 0.999 && (
						<g mask={`url(#${id('body')})`}>
							<g transform={`translate(${sweepX + shift + PAD} 0) skewX(-18)`}>
								<rect x={0} y={-PAD - 10} width={80} height={VB_H + 20} fill={`url(#${id('swG')})`} opacity={0.85} />
							</g>
						</g>
					)}
					{/* lit-side crescent highlight */}
					<g mask={`url(#${id('hi')})`} filter={`url(#${id('soft')})`}>
						<rect x={-300} y={-60} width={VB_W + 600} height={240} fill="#fff" opacity={0.85} />
					</g>
					{/* faint chromatic fringe on the rim */}
					<g transform={`translate(${0.5 / unitPx * 1.4} 0)`} opacity={0.3}>
						<g mask={`url(#${id('ring')})`}><rect x={-300} y={-60} width={VB_W + 600} height={240} fill="#7fe3ff" /></g>
					</g>
					<g transform={`translate(${-0.5 / unitPx * 1.4} 0)`} opacity={0.22}>
						<g mask={`url(#${id('ring')})`}><rect x={-300} y={-60} width={VB_W + 600} height={240} fill="#ff9bd2" /></g>
					</g>
					{/* directional rim light */}
					<g mask={`url(#${id('ring')})`}>
						<rect x={-300} y={-60} width={VB_W + 600} height={240} fill={`url(#${id('rimG')})`} />
					</g>
					{/* glass beads (the dots of the A) */}
					{GLYPHS.map((g, i) => {
						if (!g.dot) return null;
						const st = letter(i);
						const r = SW * 0.3 * (1 + 0.22 * beadGlow);
						return (
							<g key={i} transform={`translate(${xs[i] + shift + PAD} ${PAD + st.drift})`} opacity={st.p > 0.85 ? 1 : 0}>
								<circle cx={g.dot[0]} cy={g.dot[1]} r={r * 2.6} fill="#dff6ff" opacity={0.28 * beadGlow} filter={`url(#${id('glow')})`} />
								<circle cx={g.dot[0]} cy={g.dot[1]} r={r} fill={`url(#${id('bead')})`} />
								<circle cx={g.dot[0]} cy={g.dot[1]} r={r} fill="none" stroke="#fff" strokeOpacity={0.9} strokeWidth={e * 0.8} />
							</g>
						);
					})}
					{/* anamorphic streak through the bead line */}
					{streak > 0.01 && (
						<g opacity={streak}>
							<ellipse cx={VB_W / 2} cy={PAD + 79} rx={wordW * 0.58} ry={9} fill={`url(#${id('stG')})`} opacity={0.26} filter={`url(#${id('glow')})`} />
							<rect x={VB_W / 2 - wordW * 0.55} y={PAD + 79 - 0.6} width={wordW * 1.1} height={1.2} fill={`url(#${id('stG')})`} opacity={0.5} />
						</g>
					)}
				</svg>
			</div>
		</div>
	);
};

/** The settled corner watermark = the animation's last frame (1-frame composition, export as PNG with alpha). */
export const TasanWatermarkV2: React.FC<Props> = (props) => <TasanLogoFrostV2 {...props} frameOverride={TASAN_V2_LAST_FRAME} />;
