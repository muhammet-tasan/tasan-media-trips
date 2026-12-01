import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { KLING_VIDEO_FILE } from '../TasanBrandIntro';
import { APPROVED_STYLEFRAME as AP } from '../styleframes/approved';
import { Checkerboard, PLATE, WM, falloffStops } from '../styleframes/TasanStyleframe';

/**
 * TASAN brand intro — phase 3 STORYBOARD (discrete key states, no motion).
 * Each key state is one <Sequence> that holds a still picture until the next state, so every state is
 * reachable from the Studio timeline. Timing is provisional and follows the original intro (Kling video,
 * its sound can be switched on as timing reference). The design is the approved styleframe (approved.ts),
 * not adjustable here on purpose.
 *   A · Original   = the original build (S drawn → A split out of S → underline + light dot → T/N out of the A → glint)
 *   B · Route      = one change: the A dot replaces underline, light dot and glint. It starts where the first A
 *                    will stand, draws the S as a road and arrives where the second A will stand; the A then split
 *                    out of the S as in the original and land on their points. Everything else as in A.
 */

export const storyboardSchema = z.object({
	fassung: z.enum(['A · Original', 'B · Route']).describe('Storyboard-Fassung: Baseline oder Weiterentwicklung'),
	hintergrund: z.enum(['hell', 'dunkel', 'natur', 'transparenz']).describe('Vorschauhintergrund (nicht Teil des Designs)'),
	notizen: z.boolean().describe('Notizen zum Schlüsselzustand einblenden'),
	originalTon: z.boolean().describe('Ton des Original-Intros als Timing-Referenz'),
});
type Props = z.infer<typeof storyboardSchema>;
export const STORYBOARD_FRAMES = 150;

// ---------------------------------------------------------------- source geometry (Kling pixels)
const ORIGIN = { x: 445, y: 362 }; // top-left of the letters-only wordmark file
type Box = { x: number; y: number; w: number; h: number };
const BOX: Record<'T' | 'A1' | 'S' | 'A2' | 'N' | 'line' | 'dot', Box> = {
	T: { x: 445, y: 362, w: 138, h: 131 },
	A1: { x: 654, y: 363, w: 159, h: 131 },
	S: { x: 891, y: 362, w: 137, h: 132 },
	A2: { x: 1102, y: 363, w: 159, h: 131 },
	N: { x: 1336, y: 363, w: 134, h: 130 },
	line: { x: 543, y: 588, w: 835, h: 11 },
	dot: { x: 724, y: 445, w: 20, h: 21 }, // the dot inside the first A
};
const A2_DOT: Box = { ...BOX.dot, x: BOX.dot.x + (BOX.A2.x - BOX.A1.x) };
const GLINT = { x: 958.5, y: 593 };

// S centre line in S-png pixels, written top-right -> bottom-left (as the original draws it)
const S_PATH = 'M128 14 L40 14 A26 25 0 0 0 40 64 L100 64 A23 26.5 0 0 1 100 117 L8 117';
const sPoints = (() => {
	const pts: [number, number][] = [];
	const line = (x0: number, y0: number, x1: number, y1: number) => {
		for (let i = 0; i < 40; i++) pts.push([x0 + ((x1 - x0) * i) / 40, y0 + ((y1 - y0) * i) / 40]);
	};
	const arc = (cx: number, cy: number, rx: number, ry: number, a0: number, a1: number) => {
		for (let i = 0; i < 60; i++) {
			const a = a0 + ((a1 - a0) * i) / 60;
			pts.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
		}
	};
	line(128, 14, 40, 14);
	arc(40, 39, 26, 25, -Math.PI / 2, -1.5 * Math.PI);
	line(40, 64, 100, 64);
	arc(100, 90.5, 23, 26.5, -Math.PI / 2, Math.PI / 2);
	line(100, 117, 8, 117);
	pts.push([8, 117]);
	const cum = [0];
	for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
	return { pts, cum, total: cum[cum.length - 1] };
})();
/** point on the S centre line at fraction t of its length (t = 0 top-right end, 1 bottom-left end) */
const sPointAt = (t: number) => {
	const target = Math.min(1, Math.max(0, t)) * sPoints.total;
	let i = sPoints.cum.findIndex((c) => c >= target);
	if (i <= 0) i = 1;
	const f = (target - sPoints.cum[i - 1]) / (sPoints.cum[i] - sPoints.cum[i - 1] || 1);
	const [x0, y0] = sPoints.pts[i - 1];
	const [x1, y1] = sPoints.pts[i];
	return { x: x0 + (x1 - x0) * f, y: y0 + (y1 - y0) * f };
};

// ---------------------------------------------------------------- key states
type Letter = 'T' | 'A1' | 'S' | 'A2' | 'N';
type State = {
	id: string;
	title: string;
	from: number; // frame @30 fps (provisional)
	letters: Letter[];
	/** S partly drawn: from the top-right end (dir 1) or from the bottom-left end (dir -1), fraction 0..1 */
	sDraw?: { frac: number; dir: 1 | -1 };
	line?: boolean; // original underline
	lineDot?: number; // light dot on the underline, 0 = left end .. 1 = right end
	glint?: boolean;
	dots?: ('A1' | 'A2' | 'travel')[]; // A-dot shapes shown on their own
	travelT?: number; // where the travelling dot sits on the S (fraction, measured from the bottom-left end)
	final?: boolean; // the approved styleframe, rendered with the same file as the styleframe
	focus: string;
	change: string;
	role: string;
};

const ALL: Letter[] = ['T', 'A1', 'S', 'A2', 'N'];
const STATES: Record<Props['fassung'], State[]> = {
	'A · Original': [
		{ id: 'A1', title: 'S entsteht', from: 17, letters: [], sDraw: { frac: 0.42, dir: 1 }, focus: 'Strichspitze des S', change: 'Das S wird von oben rechts wie mit einem Stift gezeichnet', role: 'Mitte der Marke zuerst' },
		{ id: 'A2', title: 'S allein', from: 29, letters: ['S'], focus: 'S', change: 'S vollständig, ruht ca. 0,3 s, dann wachsen die A hinter ihm hervor', role: 'S als Kern des Namens' },
		{ id: 'A3', title: 'ASA', from: 50, letters: ['A1', 'S', 'A2'], focus: 'die beiden A', change: 'A teilen sich aus dem S und gleiten nach außen', role: 'Symmetrie um das S' },
		{ id: 'A4', title: 'Linie + Lichtpunkt', from: 62, letters: ['A1', 'S', 'A2'], line: true, lineDot: 0, focus: 'Lichtpunkt links', change: 'Unterlinie zeichnet sich, Lichtpunkt läuft', role: 'Bühne für die Wortbreite' },
		{ id: 'A5', title: 'TASAN', from: 80, letters: ALL, line: true, lineDot: 0.95, focus: 'T und N außen', change: 'T und N wachsen hinter den A nach außen', role: 'Name vollständig' },
		{ id: 'A6', title: 'Glint', from: 111, letters: ALL, line: true, glint: true, focus: 'Licht unter der Mitte', change: 'Lichtpunkt in der Mitte blitzt auf (Ton-Akzent 3,59 s)', role: 'Abschluss-Akzent' },
		{ id: 'A7', title: 'Endzustand', from: 123, letters: ALL, final: true, focus: 'Wortmarke', change: 'Linie und Licht verschwinden', role: '= freigegebener Styleframe' },
	],
	'B · Route': [
		{ id: 'B1', title: 'Startpunkt', from: 14, letters: [], dots: ['A1'], focus: 'ein Punkt (Form des A-Punkts)', change: 'Ein Punkt erscheint dort, wo später das erste A steht', role: 'Start der Route' },
		{ id: 'B2', title: 'Unterwegs', from: 22, letters: [], dots: ['A1', 'travel'], sDraw: { frac: 0.45, dir: -1 }, travelT: 0.52 /* the dot runs a little ahead of the drawn road (on the stroke end it disappears) */, focus: 'wandernder Punkt', change: 'Ein zweiter Punkt zieht das S von unten links als Weg hinter sich her', role: 'Das S entsteht als Route' },
		{ id: 'B3', title: 'Ziel erreicht', from: 30, letters: ['S'], dots: ['A1', 'A2'], focus: 'Zielpunkt rechts', change: 'S vollständig, der Punkt landet dort, wo das zweite A steht', role: 'Gerüst „• S •“ = ASA' },
		{ id: 'B4', title: 'Gipfel', from: 50, letters: ['A1', 'S', 'A2'], focus: 'die beiden A', change: 'A teilen sich wie im Original aus dem S und landen auf ihren Punkten', role: 'Start und Ziel werden Gipfel' },
		{ id: 'B5', title: 'TASAN = Endzustand', from: 80, letters: ALL, final: true, focus: 'Wortmarke', change: 'T und N wachsen wie im Original hinter den A nach außen', role: '= freigegebener Styleframe; Ton-Akzent 3,59 s bleibt frei (später Start des Flugs?)' },
	],
};

// ---------------------------------------------------------------- picture of one state
/** Everything is placed in SOURCE pixels inside one container that is scaled as a whole - exactly like the
 *  single wordmark file in the styleframe. Scaling letters one by one resamples their edges differently. */
const StatePicture: React.FC<{ st: State }> = ({ st }) => {
	const { width, height } = useVideoConfig();
	const logoW = AP.logoGroesse * width;
	const s = logoW / WM.w; // source px -> screen px
	const logoH = WM.hLetters * s;
	const at = (b: Box) => ({ position: 'absolute' as const, left: b.x - ORIGIN.x, top: b.y - ORIGIN.y, width: b.w, height: b.h });
	const img = (name: string) => staticFile(`brand/wordmark-original/letters/${name}.png`);
	const travel = st.travelT !== undefined ? sPointAt(1 - st.travelT) : null;
	const glow = (x: number, y: number, r: number, a: number) => (
		<div style={{ position: 'absolute', left: x - ORIGIN.x - r, top: y - ORIGIN.y - r, width: 2 * r, height: 2 * r, background: `radial-gradient(circle ${r}px at 50% 50%, rgba(235,245,255,${a}) 0%, rgba(140,190,255,${a * 0.45}) 25%, rgba(90,150,255,${a * 0.12}) 60%, rgba(90,150,255,0) 100%)` }} />
	);

	// end state: rendered exactly like the approved styleframe (same file, same sizing) -> pixel-identical
	if (st.final) {
		return <Img src={staticFile('brand/wordmark-original/tasan-wordmark.png')} style={{ position: 'absolute', left: width / 2 - logoW / 2, top: height / 2 - logoH / 2, width: logoW, height: logoH }} />;
	}
	return (
		<div style={{ position: 'absolute', left: width / 2 - logoW / 2, top: height / 2 - logoH / 2, width: WM.w, height: WM.hLetters, transform: `scale(${s})`, transformOrigin: '0 0' }}>
			{st.letters.map((l) => <Img key={l} src={img(l)} style={at(BOX[l])} />)}
			{st.sDraw && (
				<svg style={{ ...at(BOX.S), overflow: 'visible' }} viewBox={`0 0 ${BOX.S.w} ${BOX.S.h}`}>
					<defs>
						<mask id={`smask-${st.id}`} maskUnits="userSpaceOnUse" x={-20} y={-20} width={BOX.S.w + 40} height={BOX.S.h + 40}>
							<path d={S_PATH} pathLength={1} fill="none" stroke="#fff" strokeWidth={30} strokeDasharray={`${st.sDraw.frac} 1`} strokeDashoffset={st.sDraw.dir === 1 ? 0 : -(1 - st.sDraw.frac)} />
						</mask>
					</defs>
					<image href={img('S')} width={BOX.S.w} height={BOX.S.h} mask={`url(#smask-${st.id})`} />
				</svg>
			)}
			{st.dots?.includes('A1') && <Img src={img('dot')} style={at(BOX.dot)} />}
			{st.dots?.includes('A2') && <Img src={img('dot')} style={at(A2_DOT)} />}
			{travel && <Img src={img('dot')} style={at({ ...BOX.dot, x: BOX.S.x + travel.x - BOX.dot.w / 2, y: BOX.S.y + travel.y - BOX.dot.h / 2 })} />}
			{st.line && <Img src={img('line')} style={at(BOX.line)} />}
			{st.lineDot !== undefined && glow(BOX.line.x + st.lineDot * BOX.line.w, BOX.line.y + BOX.line.h / 2, 35, 0.9)}
			{st.glint && (
				<>
					{glow(GLINT.x, GLINT.y, 260, 0.85)}
					<div style={{ position: 'absolute', left: GLINT.x - ORIGIN.x - 650, top: GLINT.y - ORIGIN.y - 12, width: 1300, height: 24, background: 'radial-gradient(ellipse 50% 50% at 50% 50%, rgba(230,240,255,0.95) 0%, rgba(150,195,255,0.35) 35%, rgba(150,195,255,0) 100%)' }} />
				</>
			)}
		</div>
	);
};

const Notes: React.FC<{ st: State; index: number; count: number }> = ({ st, index, count }) => {
	const { width } = useVideoConfig();
	const k = width / 1920;
	const row = (label: string, text: string) => (
		<div style={{ display: 'flex', gap: 10 * k }}>
			<span style={{ width: 110 * k, flexShrink: 0, color: 'rgba(255,255,255,0.55)' }}>{label}</span>
			<span>{text}</span>
		</div>
	);
	return (
		<div style={{ position: 'absolute', left: 28 * k, top: 26 * k, width: 640 * k, padding: `${14 * k}px ${18 * k}px`, borderRadius: 10 * k, background: 'rgba(0,0,0,0.55)', color: '#fff', fontFamily: 'sans-serif', fontSize: 19 * k, lineHeight: 1.45 }}>
			<div style={{ fontSize: 24 * k, fontWeight: 700, marginBottom: 6 * k }}>
				{st.id} · {st.title} <span style={{ fontWeight: 400, color: 'rgba(255,255,255,0.6)' }}>({index + 1}/{count})</span>
			</div>
			{row('Zeit', `${(st.from / 30).toFixed(2)} s · Frame ${st.from} (vorläufig)`)}
			{row('Fokus', st.focus)}
			{row('Neu', st.change)}
			{row('Beitrag', st.role)}
		</div>
	);
};

export const TasanStoryboard: React.FC<Props> = ({ fassung, hintergrund, notizen, originalTon }) => {
	const { width, height } = useVideoConfig();
	const states = STATES[fassung];
	const darkW = AP.logoGroesse * width;
	const rx = AP.ausdehnung * darkW * 0.62;
	const ry = AP.ausdehnung * darkW * 0.3;
	return (
		<AbsoluteFill style={{ backgroundColor: '#000' }}>
			{/* preview background — not part of the design */}
			{hintergrund === 'transparenz' ? <Checkerboard /> : <Img src={staticFile(PLATE[hintergrund])} style={{ width, height, objectFit: 'cover' }} />}
			{/* approved darkening (same function and values as the styleframe) */}
			<AbsoluteFill style={{ background: `radial-gradient(ellipse ${rx}px ${ry}px at ${width / 2}px ${height / 2}px, ${falloffStops(AP.intensitaet, AP.weichheit)})` }} />
			{/* before the first key state: only the (approved) darkening */}
			<Sequence name="0 · Bühne" from={0} durationInFrames={states[0].from}>
				<AbsoluteFill />
			</Sequence>
			{states.map((st, i) => {
				const to = i + 1 < states.length ? states[i + 1].from : STORYBOARD_FRAMES;
				return (
					<Sequence key={st.id} name={`${st.id} · ${st.title}`} from={st.from} durationInFrames={to - st.from}>
						<StatePicture st={st} />
						{notizen && <Notes st={st} index={i} count={states.length} />}
					</Sequence>
				);
			})}
			{originalTon && <Audio src={staticFile(KLING_VIDEO_FILE)} />}
		</AbsoluteFill>
	);
};
