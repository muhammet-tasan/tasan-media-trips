import React, { useId } from 'react';
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { CLAMP } from '../components/shared';

/**
 * TASAN logo — animated wordmark that appears OVER the running video, shrinks and settles as a
 * corner watermark. Replaces (once approved) the separate TasanBrandIntro; that file stays untouched.
 *
 * - Wordmark only: five monoline glyphs drawn here as SVG paths (T, A, S, A, N; the A has no crossbar
 *   but a dot — the one carry-over from the old logo). Monoline = one stroke width drives the glass
 *   "tube" look, the draw-on of `etch`, and keeps the mark readable at watermark size.
 * - Glass look is built alpha-safe: translucent body gradient + bright edge rim + a specular sweep +
 *   a soft shadow. It reads on bright and dark footage without needing a backdrop.
 * - `backdrop` (optional): pass the SAME footage element that plays underneath and the glass becomes
 *   real — magnified / frosted footage is shown inside the letters (and inside the lens). Only possible
 *   when the footage is part of the composition (preview or burned-in render), never in a transparent export.
 * - Timeline (30 fps, 66 frames = 2.2 s): reveal 0-30, hold to 36, move+shrink 36-64, rest. The final frame
 *   IS the watermark (`TasanWatermark` freezes it), so animation and watermark match pixel for pixel.
 */

export type TasanLogoVariant = 'frost' | 'etch' | 'lens';
export type TasanLogoCorner = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';

export const TASAN_LOGO_DURATION = 66;
export const TASAN_LOGO_LAST_FRAME = TASAN_LOGO_DURATION - 1;
const MOVE_START = 36;
const MOVE_END = 64;

// Glyph grid: cap height 100, widths per letter, monoline paths.
const GLYPHS: { d: string; w: number; dot?: [number, number] }[] = [
	{ d: 'M0 0H60M30 0V100', w: 60 },
	{ d: 'M0 100L32 0L64 100', w: 64, dot: [32, 80] },
	{ d: 'M54 18C50 8 41 0 30 0C16 0 6 8 6 20C6 33 17 40 30 46C43 52 56 59 56 74C56 90 45 100 30 100C17 100 7 92 4 80', w: 58 },
	{ d: 'M0 100L32 0L64 100', w: 64, dot: [32, 80] },
	{ d: 'M0 100V0L60 100V0', w: 60 },
];
const PAD = 24;
// Weight and tracking give each concept its own mark: frost = heavy glass tubes, etch = fine, widely tracked, lens = medium.
const DIMS = { frost: { stroke: 19, gap: 50 }, etch: { stroke: 8, gap: 76 }, lens: { stroke: 15, gap: 42 } } as const;
const dims = (v: TasanLogoVariant) => {
	const { stroke, gap } = DIMS[v];
	const total = GLYPHS.reduce((a, g) => a + g.w, 0) + gap * (GLYPHS.length - 1);
	return { STROKE: stroke, GAP: gap, TOTAL: total, VB_W: total + PAD * 2, VB_H: 100 + PAD * 2 };
};
const FRAME_W_FRACTION = 0.44; // wordmark width at full size, relative to frame width
const WATERMARK_W_FRACTION = 0.11; // final width relative to frame width
const MARGIN_FRACTION = 0.035;
const WATERMARK_OPACITY = 0.9;

const ease = (f: number, a: number, b: number, easing: (t: number) => number = Easing.inOut(Easing.cubic)) =>
	interpolate(f, [a, b], [0, 1], { ...CLAMP, easing });
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

type Props = {
	variant?: TasanLogoVariant;
	corner?: TasanLogoCorner;
	/** The same footage element that plays underneath (full frame). Enables real glass; omit for transparent export. */
	backdrop?: React.ReactNode;
	/** Opacity of the soft dark scrim behind the big logo (readability on bright footage). 0 = none. */
	scrim?: number;
	/** Render this animation frame instead of the current one (used by TasanWatermark). */
	frameOverride?: number;
};

export const TasanLogo: React.FC<Props> = ({ variant = 'frost', corner = 'top-left', backdrop, scrim = 0.22, frameOverride }) => {
	const current = useCurrentFrame();
	const f = frameOverride ?? current;
	const { width: W, height: H } = useVideoConfig();
	const { STROKE, GAP, TOTAL, VB_W, VB_H } = dims(variant);
	const uid = useId().replace(/:/g, '');
	const id = (s: string) => `${uid}-${s}`;

	// --- geometry ---------------------------------------------------------------------------------------
	const bw = W * FRAME_W_FRACTION;
	const bh = (bw * VB_H) / VB_W;
	const u = bw / VB_W; // px per svg unit at full size
	const C = { x: W / 2, y: H / 2 };
	const sEnd = (W * WATERMARK_W_FRACTION) / bw;
	const m = W * MARGIN_FRACTION;
	const wmW = bw * sEnd;
	const wmH = bh * sEnd;
	const target = {
		x: corner.endsWith('left') ? m + wmW / 2 : W - m - wmW / 2,
		y: corner.startsWith('top') ? m + wmH / 2 : H - m - wmH / 2,
	};
	const mv = ease(f, MOVE_START, MOVE_END, Easing.bezier(0.6, 0, 0.2, 1));
	const s = lerp(1, sEnd, mv);
	const d = { x: (target.x - C.x) * mv, y: (target.y - C.y) * mv };
	const x0 = C.x - bw / 2;
	const y0 = C.y - bh / 2;
	const Cs = { x: C.x + d.x, y: C.y + d.y };
	const opacity = lerp(1, WATERMARK_OPACITY, mv);

	// --- per-variant state -------------------------------------------------------------------------------
	const xs: number[] = [];
	let acc = 0;
	const spread = variant === 'frost' ? 1 + 0.55 * (1 - ease(f, 0, 30, Easing.out(Easing.cubic))) : 1;
	GLYPHS.forEach((g) => {
		xs.push(acc);
		acc += g.w + GAP * spread;
	});
	const shift = (TOTAL - (acc - GAP * spread)) / 2; // keep the word centred while the tracking contracts

	const letter = (i: number) => {
		if (variant === 'frost') {
			const p = ease(f, i * 3, i * 3 + 15, Easing.out(Easing.cubic));
			return { draw: 1, op: p, blur: (1 - p) * 9 };
		}
		if (variant === 'etch') {
			const p = ease(f, i * 2.5, i * 2.5 + 17, Easing.inOut(Easing.quad));
			return { draw: p, op: p > 0.001 ? 1 : 0, blur: 0 };
		}
		return { draw: 1, op: 1, blur: 0 };
	};
	const thick = variant === 'etch' ? ease(f, 20, 34, Easing.inOut(Easing.cubic)) : 1;
	const sw = variant === 'etch' ? lerp(2.6, STROKE, thick) : STROKE;
	const bodyOp = variant === 'etch' ? thick : 1;

	// lens: a glass lens travels across the word and reveals it
	const lensT = ease(f, 2, 31, Easing.inOut(Easing.sin));
	const lensX = lerp(-55, TOTAL + 55, lensT);
	const lensR = 64;
	const lensOp = variant === 'lens' ? 1 - ease(f, 27, 35, Easing.inOut(Easing.cubic)) : 0;
	const lensScale = lerp(1, 0.55, 1 - lensOp);

	// edge rim thickness stays ~1.8 px on screen regardless of current scale
	const e = Math.max(0.9, 1.8 / (u * s));
	const sweepT = variant === 'etch' ? ease(f, 26, 46, Easing.inOut(Easing.sin)) : ease(f, 16, 40, Easing.inOut(Easing.sin));
	const sweepX = lerp(-90, TOTAL + 40, sweepT);
	const sweepOp = variant === 'lens' ? 0 : 1;
	const scrimA = scrim * ease(f, 3, 15) * (1 - ease(f, MOVE_START + 2, MOVE_START + 16));

	// --- helpers ---------------------------------------------------------------------------------------------
	const Glyphs: React.FC<{ color: string; width: number; blurId?: boolean }> = ({ color, width, blurId }) => (
		<>
			{GLYPHS.map((g, i) => {
				const st = letter(i);
				return (
					<g
						key={i}
						transform={`translate(${xs[i] + shift + PAD} ${PAD})`}
						opacity={st.op}
						filter={blurId && st.blur > 0.05 ? `url(#${id(`b${i}`)})` : undefined}
					>
						<path
							d={g.d}
							fill="none"
							stroke={color}
							strokeWidth={width}
							strokeLinecap="round"
							strokeLinejoin="round"
							pathLength={100}
							strokeDasharray={`${st.draw * 100} 101`}
							opacity={st.draw > 0.001 ? 1 : 0}
						/>
						{g.dot && <circle cx={g.dot[0]} cy={g.dot[1]} r={width * 0.34} fill={color} opacity={st.draw > 0.85 ? 1 : 0} />}
					</g>
				);
			})}
		</>
	);

	const revealMask = variant === 'lens' ? `url(#${id('rv')})` : undefined;
	const inner = Math.max(0, sw - 2 * e);

	// matrix mapping screen px -> svg units, so the backdrop stays registered with the footage underneath
	const A = 1 / (u * s);
	const bx = ((-C.x - d.x) / s + C.x - x0) / u - PAD;
	const by = ((-C.y - d.y) / s + C.y - y0) / u - PAD;
	const FX = -PAD - 120;
	const FY = -PAD - 40;
	const FW = VB_W + 240;
	const FH = VB_H + 80;
	const Refract: React.FC<{ mask: string; mag: number; filter?: string }> = ({ mask, mag, filter }) =>
		backdrop ? (
			<foreignObject x={FX} y={FY} width={FW} height={FH} mask={`url(#${mask})`}>
				<div
					style={{
						position: 'absolute',
						left: 0,
						top: 0,
						width: W,
						height: H,
						transformOrigin: '0 0',
						transform: `translate(${bx - FX}px, ${by - FY}px) scale(${A})`,
					}}
				>
					<div style={{ position: 'absolute', inset: 0, transformOrigin: `${Cs.x}px ${Cs.y}px`, transform: `scale(${mag})`, filter }}>{backdrop}</div>
				</div>
			</foreignObject>
		) : null;

	return (
		<div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
			{scrimA > 0.001 && (
				<div
					style={{
						position: 'absolute',
						inset: 0,
						background: `radial-gradient(ellipse 34% 26% at 50% 50%, rgba(0,0,0,${scrimA}) 0%, rgba(0,0,0,${scrimA * 0.55}) 45%, rgba(0,0,0,0) 100%)`,
					}}
				/>
			)}
			<div
				style={{
					position: 'absolute',
					inset: 0,
					transformOrigin: `${C.x}px ${C.y}px`,
					transform: `translate(${d.x}px, ${d.y}px) scale(${s})`,
					opacity,
				}}
			>
				<svg
					width={bw}
					height={bh}
					viewBox={`${-PAD} ${-PAD} ${VB_W} ${VB_H}`}
					style={{ position: 'absolute', left: x0, top: y0, overflow: 'visible', filter: 'drop-shadow(0 1.5px 4px rgba(0,0,0,0.5))' }}
				>
					<defs>
						{GLYPHS.map((_, i) => (
							<filter key={i} id={id(`b${i}`)} x="-30%" y="-30%" width="160%" height="160%">
								<feGaussianBlur stdDeviation={letter(i).blur} />
							</filter>
						))}
						<linearGradient id={id('body')} x1="0" y1="0" x2="0" y2="1">
							<stop offset="0" stopColor="#fff" stopOpacity="0.62" />
							<stop offset="0.55" stopColor="#fff" stopOpacity="0.22" />
							<stop offset="1" stopColor="#0c1a24" stopOpacity="0.52" />
						</linearGradient>
						<linearGradient id={id('edge')} x1="0" y1="0" x2="1" y2="1">
							<stop offset="0" stopColor="#fff" stopOpacity="1" />
							<stop offset="0.5" stopColor="#eaf6fb" stopOpacity="0.5" />
							<stop offset="1" stopColor="#fff" stopOpacity="0.85" />
						</linearGradient>
						<linearGradient id={id('sw')} x1="0" y1="0" x2="1" y2="0">
							<stop offset="0" stopColor="#fff" stopOpacity="0" />
							<stop offset="0.5" stopColor="#fff" stopOpacity="0.85" />
							<stop offset="1" stopColor="#fff" stopOpacity="0" />
						</linearGradient>
						<linearGradient id={id('rvg')} gradientUnits="userSpaceOnUse" x1={lensX - 14} y1="0" x2={lensX + 26} y2="0">
							<stop offset="0" stopColor="#fff" />
							<stop offset="1" stopColor="#000" />
						</linearGradient>
						<linearGradient id={id('rim')} x1="0" y1="0" x2="1" y2="1">
							<stop offset="0" stopColor="#fff" stopOpacity="0.95" />
							<stop offset="0.5" stopColor="#fff" stopOpacity="0.18" />
							<stop offset="1" stopColor="#fff" stopOpacity="0.7" />
						</linearGradient>
						<radialGradient id={id('lensFill')} cx="0.5" cy="0.5" r="0.5">
							<stop offset="0" stopColor="#fff" stopOpacity="0.02" />
							<stop offset="0.8" stopColor="#fff" stopOpacity="0.08" />
							<stop offset="1" stopColor="#fff" stopOpacity="0.2" />
						</radialGradient>
						<mask id={id('rv')} maskUnits="userSpaceOnUse" x={-300} y={-300} width={TOTAL + 600} height={700}>
							<rect x={-300} y={-300} width={TOTAL + 600} height={700} fill={`url(#${id('rvg')})`} />
						</mask>
						<mask id={id('bodyM')} maskUnits="userSpaceOnUse" x={-300} y={-300} width={TOTAL + 600} height={700}>
							<g mask={revealMask} opacity={bodyOp}>
								<Glyphs color="#fff" width={sw} blurId />
							</g>
						</mask>
						<mask id={id('edgeM')} maskUnits="userSpaceOnUse" x={-300} y={-300} width={TOTAL + 600} height={700}>
							<g mask={revealMask}>
								<Glyphs color="#fff" width={sw} blurId />
								{inner > 0.2 && <Glyphs color="#000" width={inner} blurId />}
							</g>
						</mask>
						<mask id={id('lensM')} maskUnits="userSpaceOnUse" x={-300} y={-300} width={TOTAL + 600} height={700}>
							<circle cx={lensX} cy={50} r={lensR * lensScale} fill="#fff" opacity={lensOp} />
						</mask>
						<clipPath id={id('clip')}>
							<rect x={-PAD} y={-PAD} width={VB_W} height={VB_H} />
						</clipPath>
					</defs>

					{/* glass body: real footage inside (if available), then tinted gradient */}
					{variant === 'frost' ? (
						<Refract mask={id('bodyM')} mag={1.0} filter="blur(14px) brightness(1.18) saturate(1.25)" />
					) : (
						<Refract mask={id('bodyM')} mag={1.07} filter="brightness(1.1) saturate(1.2)" />
					)}
					<g mask={`url(#${id('bodyM')})`}>
						<rect x={-300} y={-100} width={TOTAL + 600} height={300} fill={`url(#${id('body')})`} />
					</g>
					{/* specular sweep, clipped to the letters */}
					{sweepOp > 0 && sweepT > 0.001 && sweepT < 0.999 && (
						<g mask={`url(#${id('bodyM')})`}>
							<g transform={`translate(${sweepX} 0) skewX(-18)`}>
								<rect x={0} y={-PAD - 10} width={90} height={VB_H + 20} fill={`url(#${id('sw')})`} opacity={0.9} />
							</g>
						</g>
					)}
					{/* glass rim */}
					<g mask={`url(#${id('edgeM')})`}>
						<rect x={-300} y={-100} width={TOTAL + 600} height={300} fill={`url(#${id('edge')})`} />
					</g>

					{/* lens */}
					{lensOp > 0.002 && (
						<g>
							<Refract mask={id('lensM')} mag={1.22} filter="brightness(1.12) saturate(1.2)" />
							<circle cx={lensX} cy={50} r={lensR * lensScale} fill={`url(#${id('lensFill')})`} opacity={lensOp} />
							<circle cx={lensX} cy={50} r={lensR * lensScale} fill="none" stroke={`url(#${id('rim')})`} strokeWidth={e * 1.6} opacity={lensOp} />
							<path
								d={`M${lensX - lensR * lensScale * 0.66} ${50 - lensR * lensScale * 0.42} A ${lensR * lensScale * 0.8} ${lensR * lensScale * 0.8} 0 0 1 ${lensX - lensR * lensScale * 0.1} ${50 - lensR * lensScale * 0.8}`}
								fill="none"
								stroke="#fff"
								strokeOpacity={0.75 * lensOp}
								strokeWidth={e * 2.2}
								strokeLinecap="round"
							/>
						</g>
					)}
				</svg>
			</div>
		</div>
	);
};

/** The settled corner watermark = the animation's last frame (1-frame composition, export as PNG with alpha). */
export const TasanWatermark: React.FC<Props> = (props) => <TasanLogo {...props} frameOverride={TASAN_LOGO_LAST_FRAME} />;
