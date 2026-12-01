import React from 'react';
import { AbsoluteFill, Audio, Easing, Img, OffthreadVideo, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { KLING_VIDEO_FILE } from '../TasanBrandIntro';
import { APPROVED_STYLEFRAME as AP, APPROVED_WATERMARK } from '../styleframes/approved';
import { TasanWatermark, WM_LETTER_CX, watermarkRect } from './TasanWatermarkStudy';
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
	hintergrund: z.enum(['hell', 'dunkel', 'natur', 'natur-video', 'transparenz']).describe('Vorschauhintergrund (nicht Teil des Designs; natur-video = bewegtes Laub)'),
	dauer: z.number().int().min(12).max(48).step(1).describe('Dauer der Transformation pro A (Frames)'),
	versatzA2: z.number().int().min(-8).max(8).step(1).describe('Zeitversatz des zweiten A gegenüber dem ersten (Frames)'),
	unschaerfe: z.number().min(0).max(1).step(0.05).describe('Unschärfe: Bewegungsunschärfe der Balken + weiche Maskenkante'),
	tiefe: z.number().min(0).max(1).step(0.05).describe('Optische Tiefe: Landung der A-Punkte + kleine Gegenbewegung des S'),
	originalTon: z.boolean().describe('Ton des Original-Intros als Timing-Referenz'),
	// phase ASA → TASAN (independent of the approved S → ASA values above)
	tnStart: z.number().int().min(50).max(90).step(1).describe('T/N: Start (Frame; Original-T/N ab ca. 66 = 2,2 s)'),
	tnDauer: z.number().int().min(10).max(40).step(1).describe('T/N: Dauer pro Buchstabe (Frames)'),
	tnVersatz: z.number().int().min(-8).max(8).step(1).describe('T/N: Zeitversatz des N gegenüber dem T (Frames)'),
	tnTiefe: z.number().min(0).max(1).step(0.05).describe('T/N: optische Tiefe (Fokuszug aus Unschärfe + Grösse) und weiche Maskenkante'),
	// phase "S entsteht" (0 – 1.1 s; independent of the approved phases)
	sImpuls: z.number().int().min(0).max(20).step(1).describe('S: Frame des ersten Impulses (Mittelbalken)'),
	sDauer: z.number().int().min(8).max(28).step(1).describe('S: Dauer der Entfaltung beider Hälften (Frames, endet bei Frame 31)'),
	sBewegung: z.number().min(0).max(1).step(0.05).describe('S: Bewegungsintensität des Impulses (horizontale Streckung)'),
	sTiefe: z.number().min(0).max(1).step(0.05).describe('S: optische Tiefe (Unschärfe des Impulses, weiche Kante der Entfaltung)'),
	// cinematic camera: one parent transform for the whole wordmark (letter animations untouched)
	kamera: z.boolean().describe('Cinematic Motion an/aus (aus = freigegebene Baseline)'),
	kAnnaeherung: z.number().min(0).max(1).step(0.05).describe('Kamera: Stärke des Push-in (1 = Start bei 0,92 der Grösse)'),
	kPerspektive: z.number().min(0).max(1).step(0.05).describe('Kamera: Stärke der Perspektivbewegung (1 = 2,5° Neigung zu Beginn)'),
	kAuslauf: z.number().int().min(60).max(149).step(1).describe('Kamera: Frame, an dem die Bewegung exakt auf 1,0 / 0° ausläuft'),
	// light choreography (independent layer, screen-blended; off = approved baseline)
	licht: z.boolean().describe('Lichtinszenierung an/aus (aus = freigegebene Baseline)'),
	lIntensitaet: z.number().min(0).max(1.5).step(0.05).describe('Licht: Intensität der Lichtpunkte während der Formation'),
	lFarbe: z.enum(['kühl', 'neutral', 'warm']).describe('Licht: Farbe (kühl = wie das Original-Intro)'),
	lAkzent: z.number().min(0).max(1.5).step(0.05).describe('Licht: Stärke des abschliessenden Lichtakzents'),
	lAkzentFrame: z.number().int().min(90).max(130).step(1).describe('Licht: Frame des Akzent-Höhepunkts (Ton-Akzent 3,600 s = Frame 108)'),
	lAuslauf: z.number().int().min(8).max(40).step(1).describe('Licht: Dauer des Auslaufens nach dem Akzent (Frames)'),
	// cinematic retreat to the approved watermark (off = approved animation unchanged)
	flug: z.boolean().describe('Flug zum Wasserzeichen an/aus'),
	flugStart: z.number().int().min(115).max(140).step(1).describe('Flug: Beginn (Frame; Logo ist ab 115 exakt der Styleframe)'),
	flugDauer: z.number().int().min(30).max(90).step(1).describe('Flug: Dauer bis zum ruhenden Wasserzeichen (Frames)'),
	ausholen: z.number().min(0).max(1).step(0.05).describe('Flug: Stärke der Ausholbewegung'),
	bahn: z.number().min(0).max(1.5).step(0.05).describe('Flug: Ausprägung der Bewegungsbahn (0 = gerade)'),
	flugTiefe: z.number().min(0).max(1).step(0.05).describe('Flug: räumliche Tiefe (Tiefenbogen, Neigung, Tiefenunschärfe)'),
	flugUnschaerfe: z.number().min(0).max(1).step(0.05).describe('Flug: geschwindigkeitsabhängige Bewegungsunschärfe'),
	// arrival + signature finish: the word gathers towards the S, then opens from the inside out (A first, then T/N)
	ankunft: z.boolean().describe('Ankunft + Signature Finish an/aus (aus = freigegebener Flug)'),
	ankSammeln: z.number().min(0).max(0.25).step(0.01).describe('Ankunft: wie weit sich das Wort zum S hin sammelt (Anteil des Buchstabenabstands)'),
	ankUeberschwingen: z.number().min(0).max(0.6).step(0.05).describe('Ankunft: Überschwingen beim Öffnen (Anteil des Sammelns)'),
	ankDauer: z.number().int().min(8).max(30).step(1).describe('Ankunft: Dauer pro Buchstabengruppe (Frames)'),
	ankVersatz: z.number().int().min(0).max(8).step(1).describe('Ankunft: Versatz T/N gegenüber den A (Frames)'),
	// sound additions for arrival + finish, derived from the original (scripts/brand/make-arrival-sound.py); original untouched
	tonErgaenzung: z.boolean().describe('Ton: Ergänzungen für Ankunft + Abschluss an/aus (aus = nur Originalton)'),
	tonLandung: z.number().min(0).max(1).step(0.05).describe('Ton: Lautstärke des Landeklangs (Echo des Original-Akzents, Einsatz auf der Ankunft f148,6)'),
	landeklang: z.enum(['A · Soft Cinematic Impact', 'B · Warm Tonal Accent', 'C · Soft Air & Settle', 'Referenz (Echo)']).describe('Ton: Variante des Landeklangs (scripts/brand/make-landing-variants.py)'),
	uebergabeStart: z.number().int().min(120).max(150).step(1).describe('Ton: Beginn des Ausblendens des Originaltons (Frame; Ankunft 148,6)'),
	uebergabeDauer: z.number().int().min(4).max(30).step(1).describe('Ton: Dauer der Übergabe Original → Landeklang (Frames)'),
	tonAbschluss: z.number().min(0).max(1).step(0.05).describe('Ton: Lautstärke des Abschlussklangs (tonaler Ausklang des Originals, f165,6 → still f191)'),
});
type Props = z.infer<typeof formationSchema>;
export const FORMATION_FRAMES = 225; // signature finish still from f191 + ~1 s hold
const T0 = 33; // 1.1 s

// ---------------------------------------------------------------- geometry (source px of the Kling frame)
const ORIGIN = { x: 445, y: 362 };
const BOX = {
	S: { x: 891, y: 362, w: 137, h: 132 },
	A1: { x: 654, y: 363, w: 159, h: 131 },
	A2: { x: 1102, y: 363, w: 159, h: 131 },
	dot: { x: 724, y: 445, w: 20, h: 21 },
	T: { x: 445, y: 362, w: 138, h: 131 },
	N: { x: 1336, y: 363, w: 134, h: 130 },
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

// ---------------------------------------------------------------- phase "S entsteht"
// Point symmetry: the middle bar (symmetry axis) appears first as a horizontal streak out of depth, then both halves
// unroll from its ends in opposite directions and end exactly at the outward-pointing terminals - where the approved
// S → ASA bars continue in the same direction.
const S_MID = { x0: 40, x1: 100, y: 64 }; // middle bar centre line in S-png px (arcs join at x 40 / 100)
// both halves start 16 px INSIDE the opaque middle bar, so their soft start edge never shows as a seam at the joint
const S_HALF_UP = 'M56 64 L40 64 A26 25 0 0 1 40 14 L128 14'; // left end → upper arc → top bar → top-right terminal
const S_HALF_DOWN = 'M84 64 L100 64 A23 26.5 0 0 1 100 117 L8 117'; // right end → lower arc → bottom bar → bottom-left terminal
const S_DONE = T0 - 2; // unrolling always ends here, so the approved phase starts from the complete S
const IMPULSE = 12; // frames of the first impulse
const IMP_EASE = Easing.bezier(0.16, 1, 0.3, 1); // sharp attack, long settle
const UNROLL_EASE = Easing.bezier(0.45, 0, 0.2, 1);

const SFormation: React.FC<{ f: number; impuls: number; dauer: number; bewegung: number; tiefe: number; scale: number }> = ({ f, impuls, dauer, bewegung, tiefe, scale }) => {
	const b = BOX.S;
	const k = clamp01((f - impuls) / IMPULSE);
	if (k <= 0) return null;
	const e = IMP_EASE(k);
	const armStart = Math.max(S_DONE - dauer, impuls + 4);
	const q = UNROLL_EASE(clamp01((f - armStart) / Math.max(1, S_DONE - armStart)));
	const streak = 1 + 3 * bewegung * (1 - e);
	const bx = 10 * tiefe * (1 - e);
	const by = 1.5 * tiefe * (1 - e);
	return (
		<svg style={{ position: 'absolute', left: b.x - ORIGIN.x, top: b.y - ORIGIN.y, width: b.w, height: b.h, overflow: 'visible', transform: `scale(${scale})` }} viewBox={`0 0 ${b.w} ${b.h}`}>
			<defs>
				<filter id="s-imp" x="-150%" y="-150%" width="400%" height="400%">
					<feGaussianBlur stdDeviation={`${Math.max(0.001, bx)} ${Math.max(0.001, by)}`} />
				</filter>
				<filter id="s-arm-f" x="-20%" y="-20%" width="140%" height="140%">
					<feGaussianBlur stdDeviation={Math.max(0.001, 2.5 * tiefe)} />
				</filter>
				<mask id="s-mid" maskUnits="userSpaceOnUse" x={-20} y={-20} width={b.w + 40} height={b.h + 40}>
					<rect x={S_MID.x0} y={S_MID.y - 12} width={S_MID.x1 - S_MID.x0} height={24} fill="#fff" />
				</mask>
				<mask id="s-arms" maskUnits="userSpaceOnUse" x={-20} y={-20} width={b.w + 40} height={b.h + 40}>
					{q > 0 && (
						<g filter={q >= 1 ? undefined : 'url(#s-arm-f)'}>
							<path d={S_HALF_UP} pathLength={1} fill="none" stroke="#fff" strokeWidth={30} strokeDasharray={`${q} 1`} />
							<path d={S_HALF_DOWN} pathLength={1} fill="none" stroke="#fff" strokeWidth={30} strokeDasharray={`${q} 1`} />
						</g>
					)}
				</mask>
			</defs>
			{/* first impulse: the middle bar as a horizontal streak out of depth, contracting into place */}
			<g opacity={interpolate(k, [0, 0.12], [0, 1], { extrapolateRight: 'clamp' })} filter={e < 0.999 ? 'url(#s-imp)' : undefined} transform={`translate(70 64) scale(${streak} 1) translate(-70 -64)`}>
				<image href={img('S')} width={b.w} height={b.h} mask="url(#s-mid)" />
			</g>
			{/* both halves unroll from the bar ends, point-symmetrically */}
			<image href={img('S')} width={b.w} height={b.h} mask="url(#s-arms)" />
		</svg>
	);
};

// ---------------------------------------------------------------- phase ASA → TASAN
// A part = region of the letter (png px) revealed by a plane moving from `from` along `dir` (unit) over `len` px.
type Part = { region: P[]; from: P; dir: P; len: number };
const rect = (x0: number, y0: number, x1: number, y1: number): P[] => [{ x: x0, y: y0 }, { x: x1, y: y0 }, { x: x1, y: y1 }, { x: x0, y: y1 }];
const DIAG = unit({ x: 23.5, y: 8 }, { x: 109.5, y: 122 });
const T_PARTS = {
	bar: { region: rect(-6, -6, 144, 24.5), from: { x: 140, y: 14 }, dir: { x: -1, y: 0 }, len: 146 }, // cap-line bar runs outward (leftwards)
	stem: { region: rect(48, 24.5, 90, 137), from: { x: 68, y: 18 }, dir: { x: 0, y: 1 }, len: 116 }, // drops like a plumb line
};
const N_PARTS = {
	// band along the diagonal stroke only (centre x ≈ 52 + 1.03·(y − 50), ±21 px): a full-height rectangle would let the
	// soft mask edge leak thin vertical slivers of the not-yet-revealed stems
	diag: { region: [{ x: -26.7, y: -6 }, { x: 15.3, y: -6 }, { x: 161.6, y: 136 }, { x: 119.6, y: 136 }], from: { x: 23.5 - DIAG.x * 18, y: 8 - DIAG.y * 18 }, dir: DIAG, len: 175 },
	left: { region: rect(-6, -6, 23.5, 136), from: { x: 13.5, y: -4 }, dir: { x: 0, y: 1 }, len: 138 }, // grows down from the diagonal's start
	right: { region: rect(109.5, -6, 140, 136), from: { x: 120, y: 134 }, dir: { x: 0, y: -1 }, len: 138 }, // grows up from the diagonal's end
};
const reveal = (pt: Part, r: number) => (r <= 0 ? [] : clip(pt.region, pt.from, pt.dir, Math.min(1, r) * pt.len));
const BAR_EASE = Easing.bezier(0.55, 0, 0.3, 1);
const DIAG_EASE = Easing.bezier(0.7, 0, 0.25, 1); // shoots through, brakes late
const STEM_EASE = Easing.bezier(0.2, 0, 0.1, 1); // fast start, long settle

/** a letter revealed part by part, coming out of depth (focus pull); plain image once complete */
const MaskedLetter: React.FC<{ id: 'T' | 'N'; parts: { pt: Part; r: number }[]; focus: number; depth: number }> = ({ id, parts, focus, depth }) => {
	const b = BOX[id];
	const pos = { position: 'absolute' as const, left: b.x - ORIGIN.x, top: b.y - ORIGIN.y, width: b.w, height: b.h };
	if (parts.every((p) => p.r >= 1) && focus >= 1) return <Img src={img(id)} style={pos} />;
	if (parts.every((p) => p.r <= 0)) return null;
	const mid = `m-${id}`;
	const e = 1 - focus;
	return (
		<svg
			style={{ ...pos, overflow: 'visible', transform: `scale(${1 + 0.07 * depth * e})`, transformOrigin: '50% 60%', filter: e > 0.001 ? `blur(${4 * depth * e}px)` : undefined }}
			viewBox={`0 0 ${b.w} ${b.h}`}
		>
			<defs>
				<filter id={`${mid}-f`} x="-20%" y="-20%" width="140%" height="140%">
					<feGaussianBlur stdDeviation={Math.max(0.001, 3 * depth)} />
				</filter>
				<mask id={mid} maskUnits="userSpaceOnUse" x={-20} y={-20} width={b.w + 40} height={b.h + 40}>
					<g filter={parts.every((p) => p.r >= 1) ? undefined : `url(#${mid}-f)`}>
						{parts.map((p, i) => {
							const poly = reveal(p.pt, p.r);
							return poly.length > 2 ? <polygon key={i} points={pts(poly)} fill="#fff" /> : null;
						})}
					</g>
				</mask>
			</defs>
			<image href={img(id)} width={b.w} height={b.h} mask={`url(#${mid})`} />
		</svg>
	);
};

// ---------------------------------------------------------------- light choreography
// Audio cues of the original sound (band-split spectral-flux onsets, 5 ms hop, measured 2026-12-01; f = frame @30):
//   f11 (0.36–0.38 s low+mid) · f17–18 (0.57/0.615 s strongest low) · f22.6 (0.755 s strongest mid) · f39.6 (1.32 s mid)
//   f44–73 low rumble · f96–106 low/mid build-up · f108.0 (3.600 s, high band only, strongest accent)
// Light rides the head of whatever stroke is being formed (the original's travelling light, now along the letters);
// it starts and ends at the centre of the S. Fixed cue frames, no audio-reactive analysis.
const LIGHT: Record<'kühl' | 'neutral' | 'warm', { core: string; glow: [number, number, number] }> = {
	kühl: { core: '255,255,255', glow: [150, 200, 255] },
	neutral: { core: '255,255,255', glow: [255, 248, 236] },
	warm: { core: '255,250,240', glow: [255, 205, 150] },
};
const CUE = { impulse: 11, accent: 108 };

/** S half centre lines (same geometry as S_HALF_UP / S_HALF_DOWN), sampled by arc length */
const halfSampler = (up: boolean) => {
	const pts: P[] = [];
	const line = (a: P, b: P) => {
		for (let i = 0; i < 24; i++) pts.push({ x: a.x + ((b.x - a.x) * i) / 24, y: a.y + ((b.y - a.y) * i) / 24 });
	};
	const arc = (c: P, rx: number, ry: number, a0: number, a1: number) => {
		for (let i = 0; i < 48; i++) {
			const a = a0 + ((a1 - a0) * i) / 48;
			pts.push({ x: c.x + rx * Math.cos(a), y: c.y + ry * Math.sin(a) });
		}
	};
	if (up) {
		line({ x: 56, y: 64 }, { x: 40, y: 64 });
		arc({ x: 40, y: 39 }, 26, 25, Math.PI / 2, 1.5 * Math.PI);
		line({ x: 40, y: 14 }, { x: 128, y: 14 });
		pts.push({ x: 128, y: 14 });
	} else {
		line({ x: 84, y: 64 }, { x: 100, y: 64 });
		arc({ x: 100, y: 90.5 }, 23, 26.5, -Math.PI / 2, Math.PI / 2);
		line({ x: 100, y: 117 }, { x: 8, y: 117 });
		pts.push({ x: 8, y: 117 });
	}
	const cum = [0];
	for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
	const total = cum[cum.length - 1];
	return (q: number): P => {
		const t = clamp01(q) * total;
		let i = cum.findIndex((c) => c >= t);
		if (i <= 0) i = 1;
		const k = (t - cum[i - 1]) / (cum[i] - cum[i - 1] || 1);
		return { x: BOX.S.x + pts[i - 1].x + (pts[i].x - pts[i - 1].x) * k, y: BOX.S.y + pts[i - 1].y + (pts[i].y - pts[i - 1].y) * k };
	};
};
const S_UP_AT = halfSampler(true);
const S_DOWN_AT = halfSampler(false);
const lerpP = (a: P, b: P, t: number): P => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
const inA = (id: 'A1' | 'A2', q: P): P => ({ x: BOX[id].x + q.x, y: BOX[id].y + q.y });
const bump = (t: number) => (t <= 0 || t >= 1 ? 0 : Math.pow(Math.sin(Math.PI * t), 0.5));

type LightProps = {
	f: number;
	intensity: number;
	color: keyof typeof LIGHT;
	accent: number;
	accentFrame: number;
	fade: number;
	// approved motion parameters, only read to know where the stroke heads are
	sImpuls: number;
	sDauer: number;
	dauer: number;
	versatzA2: number;
	tnStart: number;
	tnDauer: number;
	tnVersatz: number;
};

/** returns null when nothing is lit, so the approved picture stays untouched */
const LightLayer: React.FC<LightProps> = (lp) => {
	const { f, intensity, color, accent, accentFrame, fade } = lp;
	const L = LIGHT[color];
	const [gr, gg, gb] = L.glow;
	const glints: { x: number; y: number; a: number; r: number; sx?: number }[] = [];
	const add = (p: P, a: number, r = 72, sx = 1) => {
		if (a > 0.004) glints.push({ x: p.x, y: p.y, a, r, sx });
	};

	// 1 first impulse: flash at the centre of the S middle bar (cue f11), horizontal like the streak
	const sCentre = { x: BOX.S.x + 70, y: BOX.S.y + 64 };
	const flash = f < CUE.impulse ? interpolate(f, [lp.sImpuls, CUE.impulse], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.quad) }) : interpolate(f, [CUE.impulse, CUE.impulse + 12], [1, 0], { extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });
	add(sCentre, 1.0 * flash * intensity, 85, 2.8);

	// 2 S halves unrolling (cues f17–23): one light on each head, point-symmetric
	const armStart = Math.max(S_DONE - lp.sDauer, lp.sImpuls + 4);
	const q = UNROLL_EASE(clamp01((f - armStart) / Math.max(1, S_DONE - armStart)));
	const cueS = 0.75 + 0.25 * interpolate(f, [14, 18, 24, 28], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
	add(S_UP_AT(q), 0.85 * bump(q) * cueS * intensity);
	add(S_DOWN_AT(q), 0.85 * bump(q) * cueS * intensity);

	// 3 A strokes (cue f40): light on the pen heads
	const total1 = LEN1 + 2 * LEG;
	const total2 = LEN2 + TENT + LEG;
	const p1 = PEN(clamp01((f - T0) / lp.dauer)) * total1;
	const p2 = PEN(clamp01((f - T0 - lp.versatzA2) / lp.dauer)) * total2;
	const head1 = p1 < LEN1 ? { x: BAR1.x0 - p1, y: BAR1.y } : p1 < LEN1 + LEG ? inA('A1', lerpP(FOOT_R, APEX, (p1 - LEN1) / LEG)) : inA('A1', lerpP(APEX, FOOT_L, (p1 - LEN1 - LEG) / LEG));
	add(head1, 0.8 * bump(p1 / total1) * intensity);
	if (p2 < LEN2) add({ x: BAR2.x0 + p2, y: BAR2.y }, 0.8 * bump(p2 / total2) * intensity);
	else {
		add(inA('A2', lerpP(APEX, FOOT_L, clamp01((p2 - LEN2) / LEG))), 0.7 * bump(p2 / total2) * intensity);
		add(inA('A2', lerpP(APEX, FOOT_R, clamp01((p2 - LEN2 - TENT) / LEG))), 0.7 * bump((p2 - TENT) / (total2 - TENT)) * intensity);
	}

	// 4 T and N (build-up f96–106 towards the accent): T bar head and N diagonal head, rising
	const build = 1 + 0.6 * interpolate(f, [96, 106], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
	const uT = (f - lp.tnStart) / lp.tnDauer;
	const rBar = Math.min(1, (BAR_EASE(clamp01(uT)) * 182) / 140);
	add({ x: BOX.T.x + 140 - 146 * rBar, y: BOX.T.y + 14 }, 0.6 * bump(clamp01(uT) * 1.25) * build * intensity);
	const uN = (f - lp.tnStart - lp.tnVersatz) / lp.tnDauer;
	const rD = DIAG_EASE(clamp01(uN / 0.5));
	const dStart = N_PARTS.diag.from;
	add({ x: BOX.N.x + dStart.x + DIAG.x * 175 * rD, y: BOX.N.y + dStart.y + DIAG.y * 175 * rD }, 0.6 * bump(clamp01(uN / 0.6)) * build * intensity);

	// 5 accent (cue f108): sweep over the word, peak exactly at the S centre on the accent frame, soft fade
	const E =
		f <= accentFrame
			? interpolate(f, [accentFrame - 9, accentFrame], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.quad) })
			: interpolate(f, [accentFrame, accentFrame + fade], [1, 0], { extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });
	const A = E * accent;
	if (glints.length === 0 && A <= 0.004) return null;
	const xT = BOX.T.x + BOX.T.w / 2;
	const xN = BOX.N.x + BOX.N.w / 2;
	const sweepX = interpolate(f, [accentFrame - 10, accentFrame, accentFrame + 10], [xT, sCentre.x, xN], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.sin) });
	const PAD = 90;
	const wmW = WM.w;
	const wmH = WM.hLetters;
	const bandL = sweepX - ORIGIN.x + PAD;
	const halo = (opacity: number, blur: number, band: boolean) => (
		<div
			style={{
				position: 'absolute',
				left: -PAD,
				top: -PAD,
				width: wmW + 2 * PAD,
				height: wmH + 2 * PAD,
				opacity,
				...(band
					? {
							maskImage: `linear-gradient(90deg, transparent ${bandL - 260}px, #000 ${bandL - 60}px, #000 ${bandL + 60}px, transparent ${bandL + 260}px)`,
							WebkitMaskImage: `linear-gradient(90deg, transparent ${bandL - 260}px, #000 ${bandL - 60}px, #000 ${bandL + 60}px, transparent ${bandL + 260}px)`,
						}
					: {}),
			}}
		>
			<div style={{ position: 'absolute', left: 0, top: 0, width: wmW + 2 * PAD, height: wmH + 2 * PAD, filter: `blur(${blur}px)` }}>
				<div
					style={{
						position: 'absolute',
						left: PAD,
						top: PAD,
						width: wmW,
						height: wmH,
						background: `rgb(${gr},${gg},${gb})`,
						maskImage: `url(${staticFile('brand/wordmark-original/tasan-wordmark.png')})`,
						WebkitMaskImage: `url(${staticFile('brand/wordmark-original/tasan-wordmark.png')})`,
						maskSize: '100% 100%',
						WebkitMaskSize: '100% 100%',
					}}
				/>
			</div>
		</div>
	);

	return (
		<>
			{glints.map((g, i) => (
				<div
					key={i}
					style={{
						position: 'absolute',
						left: g.x - ORIGIN.x - g.r * (g.sx ?? 1),
						top: g.y - ORIGIN.y - g.r,
						width: 2 * g.r * (g.sx ?? 1),
						height: 2 * g.r,
						opacity: Math.min(1, g.a),
						background: `radial-gradient(ellipse 50% 50% at 50% 50%, rgba(${L.core},1) 0%, rgba(${L.core},0.95) 7%, rgba(${gr},${gg},${gb},0.62) 18%, rgba(${gr},${gg},${gb},0.24) 40%, rgba(${gr},${gg},${gb},0.07) 68%, rgba(${gr},${gg},${gb},0) 100%)`,
					}}
				/>
			))}
			{A > 0.004 && (
				<>
					{/* wide bloom behind the word, centred on the S */}
					<div
						style={{
							position: 'absolute',
							left: sCentre.x - ORIGIN.x - 850,
							top: sCentre.y - ORIGIN.y - 240,
							width: 1700,
							height: 480,
							opacity: Math.min(1, 0.9 * A),
							background: `radial-gradient(ellipse 50% 50% at 50% 50%, rgba(${gr},${gg},${gb},0.62) 0%, rgba(${gr},${gg},${gb},0.32) 25%, rgba(${gr},${gg},${gb},0.1) 55%, rgba(${gr},${gg},${gb},0.025) 80%, rgba(${gr},${gg},${gb},0) 100%)`,
						}}
					/>
					{/* light born from the letters: blurred letter halo, overall + a travelling band */}
					{halo(Math.min(1, 0.6 * A), 18, false)}
					{halo(Math.min(1, A), 9, true)}
					{halo(Math.min(1, 0.8 * A), 3, true)}
					{/* the accent itself: a glint in the centre of the S, where the light started */}
					<div
						style={{
							position: 'absolute',
							left: sCentre.x - ORIGIN.x - 280,
							top: sCentre.y - ORIGIN.y - 110,
							width: 560,
							height: 220,
							opacity: Math.min(1, Math.pow(A, 1.5)),
							background: `radial-gradient(ellipse 50% 50% at 50% 50%, rgba(${L.core},1) 0%, rgba(${L.core},0.7) 8%, rgba(${gr},${gg},${gb},0.35) 24%, rgba(${gr},${gg},${gb},0.08) 55%, rgba(${gr},${gg},${gb},0) 100%)`,
						}}
					/>
				</>
			)}
		</>
	);
};

// ---------------------------------------------------------------- cinematic retreat (flight to the approved watermark)
// Phases at the defaults (flugStart 115, flugDauer 54), φ = (f − start) / dauer:
//   preparation 115–122 (anticipation: down-right, slightly larger, slight tilt) · retreat 123–134 (scale leads, darkening dissolves)
//   fast flight 135–148 (curved path up and round to the left, directional blur, depth arc: dips deeper than the target)
//   approach 149–157 (decelerates, comes forward to target size, cross-fade to the watermark look) · landing 158–168
//   (perspective settles after the position = follow-through) · from 169 exactly <TasanWatermark {...APPROVED_WATERMARK}/>.
// Every channel has its own window and curve: scale, position, depth arc, tilt, blur, darkening, look.
type FlightCfg = { start: number; dur: number; aus: number; bahn: number; tiefe: number; blur: number };
const STROKE_SRC = 20; // letter stroke thickness in source px
const POS_EASE = Easing.bezier(0.42, 0, 0.2, 1); // gentle acceleration, peak speed spread over the fast flight, long glide in
const SC_EASE = Easing.bezier(0.5, 0, 0.18, 1);
const sin2 = (t: number) => Math.pow(Math.sin(Math.PI * clamp01(t)), 2);
const posProg = (phi: number) => POS_EASE(clamp01((phi - 0.2) / 0.6));
const VMAX = (() => {
	let m = 0;
	for (let i = 0; i <= 400; i++) {
		const p = i / 400;
		m = Math.max(m, (posProg(p + 0.0025) - posProg(p - 0.0025)) / 0.005);
	}
	return m;
})();
const posVel = (phi: number) => (posProg(phi + 0.0025) - posProg(phi - 0.0025)) / 0.005 / VMAX; // 0..1

const flightGeometry = (width: number, height: number, bahn: number) => {
	const L0 = AP.logoGroesse * width;
	const R = watermarkRect(width, height, APPROVED_WATERMARK);
	const C = { x: width / 2, y: height / 2 };
	const T = { x: R.left + R.width / 2, y: R.top + R.height / 2 };
	// curved path: first mostly upwards (away), then a sweep to the left, gliding into the target from the right
	const P = [C, { x: C.x - 0.04 * width * bahn, y: C.y - 0.26 * height * bahn }, { x: T.x + 0.2 * width * bahn, y: T.y + 0.035 * height * bahn }, T];
	const at = (t: number) => {
		const m = 1 - t;
		return { x: m * m * m * P[0].x + 3 * m * m * t * P[1].x + 3 * m * t * t * P[2].x + t * t * t * P[3].x, y: m * m * m * P[0].y + 3 * m * m * t * P[1].y + 3 * m * t * t * P[2].y + t * t * t * P[3].y };
	};
	// arc-length table: the timing curve controls the speed, the path only the shape
	const N = 200;
	const pts = Array.from({ length: N + 1 }, (_, i) => at(i / N));
	const cum = [0];
	for (let i = 1; i <= N; i++) cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
	const total = cum[N] || 1;
	const pathAt = (s: number): P => {
		const target = clamp01(s) * total;
		let i = cum.findIndex((c) => c >= target);
		if (i <= 0) i = 1;
		const k = (target - cum[i - 1]) / (cum[i] - cum[i - 1] || 1);
		return { x: pts[i - 1].x + (pts[i].x - pts[i - 1].x) * k, y: pts[i - 1].y + (pts[i].y - pts[i - 1].y) * k };
	};
	return { L0, R, C, T, pathAt };
};

const flightState = (f: number, cfg: FlightCfg, width: number, height: number) => {
	const g = flightGeometry(width, height, cfg.bahn);
	const centreAt = (ff: number) => {
		const phi = (ff - cfg.start) / cfg.dur;
		const A = sin2(phi / 0.24); // anticipation bump, peak ~φ 0.12
		const p = g.pathAt(posProg(phi));
		return { x: p.x + 0.004 * width * cfg.aus * A, y: p.y + 0.006 * height * cfg.aus * A, phi, A };
	};
	const c = centreAt(f);
	const phi = c.phi;
	const zArc = sin2((phi - 0.35) / 0.5); // deeper than the target around φ 0.6, then comes forward
	const logS = Math.log(1 + 0.025 * cfg.aus) * c.A + Math.log(g.R.width / g.L0) * SC_EASE(clamp01((phi - 0.14) / 0.66)) + Math.log(1 - 0.16 * cfg.tiefe) * zArc;
	const w = g.L0 * Math.exp(logS);
	const vl = posVel(phi - 0.05); // tilt follows the speed with a lag -> settles after arrival
	const rotY = 2.5 * cfg.aus * c.A - 8 * cfg.tiefe * vl;
	const rotX = -1.5 * cfg.aus * c.A + 5 * cfg.tiefe * vl;
	const a = centreAt(f - 0.5);
	const b = centreAt(f + 0.5);
	const k = width / 1920;
	const speed = Math.hypot(b.x - a.x, b.y - a.y);
	return {
		phi,
		cx: c.x,
		cy: c.y,
		w,
		rotX,
		rotY,
		g,
		angle: Math.atan2(b.y - a.y, b.x - a.x),
		// controlled blur: ~0.08 × px/frame, capped at 0.6 × the CURRENT stroke width so the shrinking logo stays readable
		sigma: cfg.blur * Math.min(0.08 * speed, 0.6 * STROKE_SRC * (w / WM.w)),
		defocus: 1.2 * k * cfg.tiefe * zArc,
		darkOp: 1 - Easing.inOut(Easing.sin)(clamp01((phi - 0.15) / 0.3)),
		wmMix: Easing.inOut(Easing.sin)(clamp01((phi - 0.63) / 0.15)),
	};
};
type FlightSt = ReturnType<typeof flightState>;
/** transform that maps the centred approved logo onto the current flight pose (for logo and light layer);
 *  none at the very first frame, so the hand-over from the static logo is pixel-identical (a 3D identity transform resamples) */
const flightLogoT = (st: FlightSt) =>
	st.phi <= 0
		? undefined
		: `translate(${(st.cx - st.g.C.x).toFixed(3)}px, ${(st.cy - st.g.C.y).toFixed(3)}px) perspective(1400px) rotateX(${st.rotX.toFixed(4)}deg) rotateY(${st.rotY.toFixed(4)}deg) scale(${(st.w / st.g.L0).toFixed(5)})`;

const FlightLogo: React.FC<{ st: FlightSt; width: number; height: number; letterDx?: number[] }> = ({ st, width, height, letterDx }) => {
	const { g } = st;
	const logoH = g.L0 * (WM.hLetters / WM.w);
	const wmT = `translate(${(st.cx - g.T.x).toFixed(3)}px, ${(st.cy - g.T.y).toFixed(3)}px) perspective(1400px) rotateX(${st.rotX.toFixed(4)}deg) rotateY(${st.rotY.toFixed(4)}deg) scale(${(st.w / g.R.width).toFixed(5)})`;
	const layers = (
		<>
			{/* the flying logo stays fully opaque underneath while the (bolder) watermark look fades in on top: no opacity dip */}
			{st.wmMix < 1 && (
				<AbsoluteFill style={{ transform: flightLogoT(st), transformOrigin: `${g.C.x}px ${g.C.y}px` }}>
					<Img src={staticFile('brand/wordmark-original/tasan-wordmark.png')} style={{ position: 'absolute', left: width / 2 - g.L0 / 2, top: height / 2 - logoH / 2, width: g.L0, height: logoH }} />
				</AbsoluteFill>
			)}
			{st.wmMix > 0 && (
				<AbsoluteFill style={{ transform: wmT, transformOrigin: `${g.T.x}px ${g.T.y}px`, opacity: st.wmMix }}>
					<TasanWatermark {...APPROVED_WATERMARK} letterDx={letterDx} />
				</AbsoluteFill>
			)}
		</>
	);
	const sx = Math.hypot(st.sigma, st.defocus);
	if (sx < 0.3) return layers;
	// directional motion blur (+ slight defocus): rotate into the motion direction, blur along x, rotate back
	const origin = `${st.cx}px ${st.cy}px`;
	return (
		<AbsoluteFill style={{ transformOrigin: origin, transform: `rotate(${st.angle}rad)` }}>
			<svg width={0} height={0} style={{ position: 'absolute' }}>
				<filter id="flight-mb" x="-50%" y="-50%" width="200%" height="200%" colorInterpolationFilters="sRGB">
					<feGaussianBlur stdDeviation={`${sx.toFixed(3)} ${Math.max(0.001, st.defocus).toFixed(3)}`} />
				</filter>
			</svg>
			<AbsoluteFill style={{ filter: 'url(#flight-mb)' }}>
				<AbsoluteFill style={{ transformOrigin: origin, transform: `rotate(${-st.angle}rad)` }}>{layers}</AbsoluteFill>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- arrival + signature finish
// From the arrival frame (position reached, φ 0.8): every letter is pulled towards the S (follow-through of the
// deceleration), then the word opens again from the inside out - A first, T/N `ankVersatz` later - with a controlled
// overshoot past the rest position and a soft settle. Echoes the build order S → ASA → TASAN at watermark size.
type ArrivalCfg = { on: boolean; gather: number; over: number; dur: number; offset: number };
const GATHER_EASE = Easing.out(Easing.cubic);
const OPEN_EASE = Easing.inOut(Easing.cubic);
const SETTLE_EASE = Easing.inOut(Easing.sin);
/** 0 → 1 (gathered) → −over → 0, over u ∈ [0, 1] */
const gatherCurve = (u: number, over: number) => {
	if (u <= 0 || u >= 1) return 0;
	if (u < 0.3) return GATHER_EASE(u / 0.3);
	if (u < 0.68) return 1 - (1 + over) * OPEN_EASE((u - 0.3) / 0.38);
	return -over * (1 - SETTLE_EASE((u - 0.68) / 0.32));
};
const arrivalTiming = (flugStart: number, flugDauer: number, a: ArrivalCfg) => {
	const A0 = flugStart + 0.8 * flugDauer; // position reached
	const end = A0 + a.offset + a.dur;
	return { A0, end, exactFrom: Math.ceil(end) + 4 };
};
/** per-letter offsets (source px) T, A1, S, A2, N — undefined when nothing moves */
const arrivalDx = (f: number, A0: number, a: ArrivalCfg): number[] | undefined => {
	if (!a.on || f <= A0) return undefined;
	const g1 = gatherCurve((f - A0) / a.dur, a.over);
	const g2 = gatherCurve((f - A0 - a.offset) / a.dur, a.over);
	const gs = [g2, g1, 0, g1, g2];
	if (gs.every((g) => Math.abs(g) < 1e-4)) return undefined;
	return WM_LETTER_CX.map((cx, i) => -a.gather * cx * gs[i]);
};

const LANDING_SOUND: Record<Props['landeklang'], string> = {
	'A · Soft Cinematic Impact': 'brand/audio/logo/tasan-landing-A.wav',
	'B · Warm Tonal Accent': 'brand/audio/logo/tasan-landing-B.wav',
	'C · Soft Air & Settle': 'brand/audio/logo/tasan-landing-C.wav',
	'Referenz (Echo)': 'brand/audio/logo/tasan-arrival-landing.wav',
};

// ---------------------------------------------------------------- main
export const TasanCinematicFormation: React.FC<Props> = ({ fassung, hintergrund, dauer, versatzA2, unschaerfe, tiefe, originalTon, tnStart, tnDauer, tnVersatz, tnTiefe, sImpuls, sDauer, sBewegung, sTiefe, kamera, kAnnaeherung, kPerspektive, kAuslauf, licht, lIntensitaet, lFarbe, lAkzent, lAkzentFrame, lAuslauf, flug, flugStart, flugDauer, ausholen, bahn, flugTiefe, flugUnschaerfe, ankunft, ankSammeln, ankUeberschwingen, ankDauer, ankVersatz, tonErgaenzung, tonLandung, landeklang, uebergabeStart, uebergabeDauer, tonAbschluss }) => {
	const f = useCurrentFrame();
	const { width, height } = useVideoConfig();
	const flightOn = flug && fassung === 'Motion Study' && f >= flugStart;
	const fst = flightOn ? flightState(f, { start: flugStart, dur: flugDauer, aus: ausholen, bahn, tiefe: flugTiefe, blur: flugUnschaerfe }, width, height) : null;
	const arr: ArrivalCfg = { on: ankunft, gather: ankSammeln, over: ankUeberschwingen, dur: ankDauer, offset: ankVersatz };
	const arrT = arrivalTiming(flugStart, flugDauer, arr);
	const letterDx = fst ? arrivalDx(f, arrT.A0, arr) : undefined;
	const flightDone = fst !== null && fst.phi >= 1;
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
				{(['T', 'N'] as const).map((id) => {
					const kk = Easing.out(Easing.cubic)(clamp01((f - tnStart - (id === 'N' ? tnVersatz : 0)) / tnDauer));
					const from = id === 'T' ? BOX.A1 : BOX.A2;
					const dx = from.x + from.w / 2 - (BOX[id].x + BOX[id].w / 2);
					return kk > 0 ? <Img key={id} src={img(id)} style={{ ...at(BOX[id]), opacity: kk, transform: `translateX(${dx * (1 - kk)}px)` }} /> : null;
				})}
			</>
		);
	} else {
		// one pen progress per A, in source px along its stroke
		const total1 = LEN1 + 2 * LEG;
		const total2 = LEN2 + TENT + LEG;
		const p1 = PEN(clamp01((f - T0) / dauer)) * total1;
		const p2 = PEN(clamp01((f - T0 - versatzA2) / dauer)) * total2;
		const uT = (f - tnStart) / tnDauer;
		const uN = (f - tnStart - tnVersatz) / tnDauer;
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
				{f < S_DONE || f < sImpuls + IMPULSE ? (
					<SFormation f={f} impuls={sImpuls} dauer={sDauer} bewegung={sBewegung} tiefe={sTiefe} scale={1 - 0.018 * tiefe * sImp} />
				) : (
					<Img src={img('S')} style={{ ...at(BOX.S), transform: `scale(${1 - 0.018 * tiefe * sImp})` }} />
				)}
				<MovingBar id="bar1" x0={BAR1.x0} x1={BAR1.x1} y={BAR1.y} head={Math.min(p1, LEN1)} tail={Math.min(tail1, LEN1)} blur={unschaerfe * 0.35 * v1} />
				<MovingBar id="bar2" x0={BAR2.x0} x1={BAR2.x1} y={BAR2.y} head={Math.min(p2, LEN2)} tail={Math.min(tail2, LEN2)} blur={unschaerfe * 0.35 * v2} />
				<MaskedA id="A1" legR={clamp01((p1 - LEN1) / LEG)} legL={clamp01((p1 - LEN1 - LEG) / LEG)} fromTopL fromTopR={false} feather={unschaerfe * 3} dotDone={dotLand1 >= 1} />
				<MaskedA id="A2" legL={clamp01((p2 - LEN2) / LEG)} legR={clamp01((p2 - LEN2 - TENT) / LEG)} fromTopL fromTopR feather={unschaerfe * 3} dotDone={dotLand2 >= 1} />
				<DotLanding box={BOX.dot} k={dotLand1} tiefe={tiefe} />
				<DotLanding box={DOT2} k={dotLand2} tiefe={tiefe} />
				{/* ASA → TASAN: T bar runs outward along the cap line, stem drops; N diagonal shoots through, stems grow in opposite directions */}
				<MaskedLetter
					id="T"
					parts={[
						{ pt: T_PARTS.bar, r: (BAR_EASE(clamp01(uT)) * 182) / 140 },
						{ pt: T_PARTS.stem, r: clamp01((BAR_EASE(clamp01(uT)) * 182 - 72) / 110) },
					]}
					focus={Easing.out(Easing.cubic)(clamp01((f - tnStart) / (tnDauer + 4)))}
					depth={tnTiefe}
				/>
				<MaskedLetter
					id="N"
					parts={[
						{ pt: N_PARTS.diag, r: DIAG_EASE(clamp01(uN / 0.5)) },
						{ pt: N_PARTS.left, r: STEM_EASE(clamp01((uN - 0.32) / 0.68)) },
						{ pt: N_PARTS.right, r: STEM_EASE(clamp01((uN - 0.32) / 0.68)) },
					]}
					focus={Easing.out(Easing.cubic)(clamp01((f - tnStart - tnVersatz) / (tnDauer + 4)))}
					depth={tnTiefe}
				/>
			</>
		);
	}

	return (
		<>
			<AbsoluteFill style={{ backgroundColor: '#000' }}>
				{/* preview background — not part of the design */}
				{hintergrund === 'transparenz' ? <Checkerboard /> : hintergrund === 'natur-video' ? <OffthreadVideo src={staticFile('_brandtest/busy.mp4')} muted style={{ width, height, objectFit: 'cover' }} /> : <Img src={staticFile(PLATE[hintergrund])} style={{ width, height, objectFit: 'cover' }} />}
				{/* approved darkening */}
				{(!fst || fst.darkOp > 0) && <AbsoluteFill style={{ background: `radial-gradient(ellipse ${rx}px ${ry}px at ${width / 2}px ${height / 2}px, ${falloffStops(AP.intensitaet, AP.weichheit)})`, opacity: fst && fst.darkOp < 1 ? fst.darkOp : undefined }} />}
				{/* cinematic retreat: replaces the (static, styleframe-exact) centre logo from flugStart on */}
				{fst &&
					(flightDone ? (
						ankunft && f < arrT.exactFrom ? (
							<>
								{/* finish: letters version underneath (opaque), the exact approved watermark fades in on top over 4 frames */}
								<TasanWatermark {...APPROVED_WATERMARK} letterDx={letterDx ?? [0, 0, 0, 0, 0]} uid="-arr" />
								{f > Math.ceil(arrT.end) && (
									<AbsoluteFill style={{ opacity: clamp01((f - Math.ceil(arrT.end)) / 4) }}>
										<TasanWatermark {...APPROVED_WATERMARK} />
									</AbsoluteFill>
								)}
							</>
						) : (
							<TasanWatermark {...APPROVED_WATERMARK} />
						)
					) : (
						<FlightLogo st={fst} width={width} height={height} letterDx={letterDx} />
					))}
				{/* virtual camera: continuous push-in + slight perspective settle, one curve from the first impulse to kAuslauf */}
				{!fst && (() => {
					const c = kamera ? Easing.bezier(0.3, 0, 0.12, 1)(clamp01(f / kAuslauf)) : 1;
					const rest = 1 - c;
					const camT = rest > 0 ? `perspective(1600px) rotateX(${(1.2 * kPerspektive * rest).toFixed(4)}deg) rotateY(${(-2.5 * kPerspektive * rest).toFixed(4)}deg) scale(${1 - 0.08 * kAnnaeherung * rest})` : undefined;
					return (
						<AbsoluteFill style={{ transform: camT, transformOrigin: `${width / 2}px ${height / 2}px` }}>
				{(() => {
					// switch to the approved styleframe rendering (same file, same sizing -> pixel-identical end state);
					// cross-faded over XF frames, because both renderings resample edges slightly differently (hard switch = visible tick)
					const XF = 8;
					const sw = Math.max(tnStart + Math.max(0, tnVersatz) + tnDauer + 4, T0 + Math.max(0, versatzA2) + dauer + 8);
					const k = fassung === 'Motion Study' ? clamp01((f - sw) / XF) : 0;
					const box = { position: 'absolute' as const, left: width / 2 - logoW / 2, top: height / 2 - logoH / 2 };
					return (
						<>
							{k < 1 && (
								<div style={{ ...box, width: WM.w, height: WM.hLetters, transform: `scale(${s})`, transformOrigin: '0 0', opacity: 1 - k }}>
									{content}
								</div>
							)}
							{k > 0 && <Img src={staticFile('brand/wordmark-original/tasan-wordmark.png')} style={{ ...box, width: logoW, height: logoH, opacity: k }} />}
						</>
					);
				})()}
						</AbsoluteFill>
					);
				})()}
				{/* light choreography: own layer, same camera transform as the wordmark, screen-blended onto picture + footage */}
				{licht && fassung === 'Motion Study' && (() => {
					const c = kamera ? Easing.bezier(0.3, 0, 0.12, 1)(clamp01(f / kAuslauf)) : 1;
					const rest = 1 - c;
					const camT = rest > 0 ? `perspective(1600px) rotateX(${(1.2 * kPerspektive * rest).toFixed(4)}deg) rotateY(${(-2.5 * kPerspektive * rest).toFixed(4)}deg) scale(${1 - 0.08 * kAnnaeherung * rest})` : undefined;
					const layer = LightLayer({ f, intensity: lIntensitaet, color: lFarbe, accent: lAkzent, accentFrame: lAkzentFrame, fade: lAuslauf, sImpuls, sDauer, dauer, versatzA2, tnStart, tnDauer, tnVersatz });
					if (!layer) return null;
					// the light travels with the logo once the flight has begun
					const flightT = fst && !flightDone ? flightLogoT(fst) : undefined;
					const lightT = flightT ? `${flightT}${camT ? ` ${camT}` : ''}` : camT;
					return (
						<AbsoluteFill style={{ transform: lightT, transformOrigin: `${width / 2}px ${height / 2}px`, mixBlendMode: 'plus-lighter' }}>
							<div style={{ position: 'absolute', left: width / 2 - logoW / 2, top: height / 2 - logoH / 2, width: WM.w, height: WM.hLetters, transform: `scale(${s})`, transformOrigin: '0 0' }}>
								{layer}
							</div>
						</AbsoluteFill>
					);
				})()}
				{/* with additions: the original fades out during the approach (hand-over to the landing sound) and never returns */}
				{originalTon && (
					<Audio
						src={staticFile(KLING_VIDEO_FILE)}
						volume={(af) =>
							tonErgaenzung && flug && ankunft && fassung === 'Motion Study'
								? interpolate(af, [uebergabeStart, uebergabeStart + uebergabeDauer], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.sin) })
								: 1
						}
					/>
				)}
				{/* stems are full composition length with sample-accurate placement (cue frames: see make-arrival-sound.py) */}
				{originalTon && tonErgaenzung && flug && ankunft && fassung === 'Motion Study' && (
					<>
						<Audio src={staticFile(LANDING_SOUND[landeklang])} volume={tonLandung} />
						{/* derived from the original's tail -> made the original seem to return; off by default */}
						{tonAbschluss > 0 && <Audio src={staticFile('brand/audio/logo/tasan-arrival-finish.wav')} volume={tonAbschluss} />}
					</>
				)}
			</AbsoluteFill>
		</>
	);
};
