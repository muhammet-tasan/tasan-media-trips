import React from 'react';
import { AbsoluteFill, Easing, useCurrentFrame } from 'remotion';
import { CAP, POLYS, pathD } from '../signature';
import { CENTER, E, G, H, TARGET, TL, W, flightP, lerp, logoState, pathPoint, speedAt, type Concept } from './choreo';

/**
 * TASAN graphic layers around the logo (2D, transparent). Shared by the motion studies and the final render.
 *
 * Design language "route & peak": everything is derived from the brand's own shapes — the A-peak (outline / frosted slab),
 * the route (thin line with waypoint ticks that grows out of the splitting A and later trails the flight) and the waypoint
 * ring (radiates from the start and from the landing spot). No particles, no sparkles: few elements, each with a job.
 *   back  = behind the logo (haze, peaks, route line, trail)     front = over the logo (landing rings, light streaks)
 */
const OUT = Easing.out(Easing.cubic);
const EXPO = Easing.out(Easing.exp);
const INK = '#EAF8FA';

const Defs: React.FC = () => (
	<defs>
		<radialGradient id="tm-haze" cx="50%" cy="50%" r="50%">
			<stop offset="0" stopColor="#d9f3f6" stopOpacity="0.55" />
			<stop offset="0.5" stopColor="#bfe4ea" stopOpacity="0.2" />
			<stop offset="1" stopColor="#bfe4ea" stopOpacity="0" />
		</radialGradient>
		<radialGradient id="tm-shade" cx="50%" cy="50%" r="50%">
			<stop offset="0" stopColor="#04222b" stopOpacity="0.42" />
			<stop offset="0.55" stopColor="#04222b" stopOpacity="0.2" />
			<stop offset="1" stopColor="#04222b" stopOpacity="0" />
		</radialGradient>
		<linearGradient id="tm-slab" x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stopColor="#ffffff" stopOpacity="0.8" />
			<stop offset="1" stopColor="#cfeaf0" stopOpacity="0.12" />
		</linearGradient>
		<linearGradient id="tm-streak" x1="0" y1="0" x2="1" y2="0">
			<stop offset="0" stopColor="#fff" stopOpacity="0" />
			<stop offset="0.5" stopColor="#fff" stopOpacity="1" />
			<stop offset="1" stopColor="#fff" stopOpacity="0" />
		</linearGradient>
	</defs>
);

/** Blur + dry-edge texture (noise-thresholded alpha): the "texture" of the language, used on outlines and frosted slabs. */
const Rough: React.FC<{ id: string; blur: number; seed: number; coverage?: number }> = ({ id, blur, seed, coverage = 1.0 }) => (
	<filter id={id} x="-30%" y="-30%" width="160%" height="160%" colorInterpolationFilters="sRGB">
		<feGaussianBlur in="SourceGraphic" stdDeviation={Math.max(0.01, blur)} result="b" />
		<feTurbulence type="fractalNoise" baseFrequency="0.012 0.02" numOctaves="3" seed={seed} result="n" />
		<feColorMatrix in="n" type="matrix" values={`0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  4.2 0 0 0 ${-1.55 + coverage}`} result="m" />
		<feComposite in="b" in2="m" operator="in" />
	</filter>
);

const Blur: React.FC<{ id: string; blur: number }> = ({ id, blur }) => (
	<filter id={id} x="-60%" y="-60%" width="220%" height="220%">
		<feGaussianBlur stdDeviation={Math.max(0.01, blur)} />
	</filter>
);

const A_PATH = pathD(POLYS.A.pts);
const aAt = (cx: number, cy: number, k: number) => `translate(${cx} ${cy}) scale(${k}) translate(-50 -50)`;

// ------------------------------------------------------------------------------------------------------- ROUTE
export const RouteLayer: React.FC<{ f: number; layer: 'back' | 'front' }> = ({ f, layer }) => {
	const st = logoState('route', f);
	if (layer === 'back') {
		const haze = E(f, 0, 18, OUT) * (1 - E(f, 86, 106));
		const exit = E(f, 80, 100, Easing.in(Easing.quad));
		const ghosts = [
			{ id: 'g1', cx: 520, cy: 470, k: 6.4, op: 0.75, drift: [-46, 30], blur: [16, 1.4], seed: 4 },
			{ id: 'g2', cx: 1430, cy: 640, k: 4.0, op: 0.6, drift: [40, -34], blur: [12, 0.9], seed: 9 },
		];
		// route baseline: grows out of the splitting A, ticks pop in one by one, withdraws before the flight
		const half = lerp(0, 400, E(f, 24, 56, OUT)) * (1 - E(f, 70, 86, Easing.in(Easing.cubic)));
		const ly = st.y + (CAP / 2 + 20) * G * st.s;
		const cx = st.x;
		const ticks = [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5].map((k) => ({ k, x: cx + k * 78 * st.s }));
		// flight trail
		const launch = TL.launch[0];
		const head = Math.max(0, flightP(f));
		const tail = Math.max(0, flightP(f - 17));
		const trailOp = f >= launch - 1 ? 1 - E(f, 114, 128) : 0;
		const N = 34;
		const trail: { a: { x: number; y: number }; b: { x: number; y: number }; o: number; w: number }[] = [];
		if (trailOp > 0.001 && head - tail > 0.002) {
			for (let i = 0; i < N; i++) {
				const t0 = i / N;
				const t1 = (i + 1) / N;
				trail.push({ a: pathPoint('route', lerp(tail, head, t0)), b: pathPoint('route', lerp(tail, head, t1)), o: lerp(0.18, 1, Math.pow(t1, 1.3)) * trailOp, w: lerp(2.4, 9, t1) });
			}
		}
		const ripple = E(f, TL.launch[0], TL.launch[0] + 20, EXPO);
		return (
			<AbsoluteFill>
				<svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
					<Defs />
					<Rough id="rt-g1" blur={ghosts[0].blur[0] * (1 - E(f, 4, 30, EXPO)) + ghosts[0].blur[1] + 10 * exit} seed={ghosts[0].seed} coverage={0.95} />
					<Rough id="rt-g2" blur={ghosts[1].blur[0] * (1 - E(f, 8, 34, EXPO)) + ghosts[1].blur[1] + 10 * exit} seed={ghosts[1].seed} coverage={0.9} />
					<ellipse cx={st.x} cy={st.y} rx={760 * st.s} ry={330 * st.s} fill="url(#tm-shade)" opacity={E(f, 0, 16, OUT) * (1 - E(f, 108, 124))} />
					<ellipse cx={CENTER.x} cy={CENTER.y} rx={640} ry={360} fill="url(#tm-haze)" opacity={haze * 0.8} />
					{ghosts.map((g, i) => {
						const t = E(f, 0, 100, Easing.linear);
						const x = g.cx + lerp(g.drift[0], g.drift[1], t) + exit * (i === 0 ? -120 : 140);
						const y = g.cy + lerp(14, -14, t) * (i === 0 ? 1 : -1);
						const op = g.op * E(f, 4 + i * 4, 28 + i * 4, OUT) * (1 - exit);
						return (
							<g key={g.id} filter={`url(#rt-${g.id})`} opacity={op}>
								<path d={A_PATH} transform={aAt(x + 3, y + 4, g.k * (1 + 0.12 * exit))} fill="none" stroke="#04222b" strokeOpacity={0.35} strokeWidth={5} vectorEffect="non-scaling-stroke" />
								<path d={A_PATH} transform={aAt(x, y, g.k * (1 + 0.12 * exit))} fill="none" stroke={INK} strokeWidth={3} vectorEffect="non-scaling-stroke" />
							</g>
						);
					})}
					{/* route baseline with waypoint ticks */}
					{half > 1 && (
						<g opacity={0.8}>
							<line x1={cx - half} x2={cx + half} y1={ly} y2={ly} stroke={INK} strokeWidth={2.6} strokeLinecap="round" />
							{ticks.map((t) => {
								const vis = 1 - E(Math.abs(t.x - cx), half - 30, half - 4, Easing.linear);
								const h = (t.k === 0 ? 20 : 12) * vis;
								return h > 0.5 ? <line key={t.k} x1={t.x} x2={t.x} y1={ly - h / 2} y2={ly + h / 2} stroke={INK} strokeWidth={2} strokeLinecap="round" /> : null;
							})}
							<circle cx={cx - half} cy={ly} r={3.6} fill={INK} />
							<circle cx={cx + half} cy={ly} r={3.6} fill={INK} />
						</g>
					)}
					{/* start ripple + trail */}
					{f >= TL.launch[0] && <circle cx={CENTER.x} cy={CENTER.y} r={lerp(24, 320, ripple)} fill="none" stroke={INK} strokeWidth={3} opacity={0.7 * (1 - ripple)} />}
					{trail.map((s, i) => (
						<g key={i}>
							<line x1={s.a.x} y1={s.a.y} x2={s.b.x} y2={s.b.y} stroke="#04222b" strokeWidth={s.w + 4} strokeLinecap="round" opacity={s.o * 0.3} />
							<line x1={s.a.x} y1={s.a.y} x2={s.b.x} y2={s.b.y} stroke={INK} strokeWidth={s.w} strokeLinecap="round" opacity={s.o} />
						</g>
					))}
				</svg>
			</AbsoluteFill>
		);
	}
	// front: landing rings + one calm light streak on the arrival
	const land = TL.land;
	const r1 = E(f, land, land + 26, EXPO);
	const r2 = E(f, land + 5, land + 28, EXPO);
	const wmH = CAP * G * 0.25;
	const glow = E(f, land - 1, land + 4, OUT) * (1 - E(f, land + 4, land + 24));
	const streak = E(f, land + 1, land + 14, EXPO);
	return (
		<AbsoluteFill>
			<svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
				<Defs />
				<Blur id="rt-glow" blur={6} />
				{f >= land - 1 && f < land + 30 && (
					<>
						<ellipse cx={TARGET.x} cy={TARGET.y} rx={230} ry={120} fill="url(#tm-haze)" opacity={glow * 0.9} />
						<circle cx={TARGET.x} cy={TARGET.y} r={lerp(wmH, 210, r1)} fill="none" stroke="#04222b" strokeWidth={lerp(8, 3, r1)} opacity={0.22 * Math.pow(1 - r1, 1.2)} />
						<circle cx={TARGET.x} cy={TARGET.y} r={lerp(wmH, 210, r1)} fill="none" stroke={INK} strokeWidth={lerp(4.5, 0.8, r1)} opacity={0.85 * Math.pow(1 - r1, 1.2)} />
						<circle cx={TARGET.x} cy={TARGET.y} r={lerp(wmH * 0.8, 130, r2)} fill="none" stroke={INK} strokeWidth={lerp(3, 0.6, r2)} opacity={0.5 * Math.pow(1 - r2, 1.2)} />
						<g opacity={0.65 * (1 - E(f, land + 8, land + 20))}>
							<rect x={TARGET.x - 40 - 360 * streak} y={TARGET.y - 7} width={80 + 720 * streak} height={14} fill="url(#tm-streak)" filter="url(#rt-glow)" opacity={0.4} />
							<rect x={TARGET.x - 40 - 360 * streak} y={TARGET.y - 1} width={80 + 720 * streak} height={2} fill="url(#tm-streak)" />
						</g>
					</>
				)}
			</svg>
		</AbsoluteFill>
	);
};

// ------------------------------------------------------------------------------------------------------- DEPTH
const SLABS = [
	{ id: 's1', cx: 420, cy: 590, k: 7.2, op: 0.95, drift: 110, kz: 0.35, blur: 20, seed: 3 },
	{ id: 's2', cx: 1510, cy: 470, k: 4.6, op: 1.0, drift: -140, kz: 0.65, blur: 10, seed: 7 },
	{ id: 's3', cx: 1130, cy: 760, k: 2.8, op: 1.0, drift: -70, kz: 1.0, blur: 4.5, seed: 12 },
];

export const DepthLayer: React.FC<{ f: number; layer: 'back' | 'front' }> = ({ f, layer }) => {
	const st = logoState('depth', f);
	const spd = speedAt('depth', f);
	if (layer === 'back') {
		const haze = E(f, 0, 20, OUT) * (1 - E(f, 88, 112));
		const exit = E(f, 98, 124);
		const focusPull = E(f, 50, 64, Easing.inOut(Easing.sin)) * (1 - E(f, 80, 92)); // the background softens while the wordmark completes (rack focus)
		const dx = (st.x - CENTER.x) * 0.0;
		return (
			<AbsoluteFill>
				<svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
					<Defs />
					{SLABS.map((s, i) => (
						<Rough key={s.id} id={`dp-${s.id}`} blur={s.blur * (1 + 0.5 * focusPull) + 12 * (1 - E(f, 2 + i * 3, 30 + i * 3, EXPO)) * s.kz + (spd / 70) * 9 * s.kz + 10 * exit} seed={s.seed} coverage={1.05} />
					))}
					<ellipse cx={st.x} cy={st.y} rx={760 * st.s} ry={330 * st.s} fill="url(#tm-shade)" opacity={E(f, 0, 16, OUT) * (1 - E(f, 108, 124))} />
					<ellipse cx={CENTER.x} cy={CENTER.y} rx={760} ry={420} fill="url(#tm-haze)" opacity={haze * 0.65} />
					{SLABS.map((s, i) => {
						const t = E(f, 0, 100, Easing.linear);
						const whipX = -(st.x - CENTER.x) * s.kz * 0.32;
						const whipY = -(st.y - CENTER.y) * s.kz * 0.2;
						const x = s.cx + s.drift * t + whipX + dx;
						const y = s.cy + 10 * Math.sin((f / 70) * Math.PI * 2 + i) + whipY;
						const op = s.op * E(f, 2 + i * 3, 26 + i * 3, OUT) * (1 - exit);
						return (
							<g key={s.id} filter={`url(#dp-${s.id})`} opacity={op}>
								<path d={A_PATH} transform={aAt(x, y, s.k * (1 + 0.08 * exit))} fill="url(#tm-slab)" />
							</g>
						);
					})}
				</svg>
			</AbsoluteFill>
		);
	}
	// front: anamorphic streak through the finished wordmark, soft landing flash
	const s1 = E(f, 50, 62, EXPO);
	const s1o = Math.sin(Math.PI * E(f, 50, 68, Easing.linear)) ** 1.5;
	const land = TL.land;
	const s2 = E(f, land, land + 14, EXPO);
	const s2o = Math.sin(Math.PI * E(f, land, land + 20, Easing.linear)) ** 1.4;
	const glow = E(f, land - 1, land + 4, OUT) * (1 - E(f, land + 4, land + 26));
	return (
		<AbsoluteFill>
			<svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
				<Defs />
				<Blur id="dp-glow" blur={7} />
				{s1o > 0.01 && (
					<g opacity={0.8 * s1o}>
						<rect x={CENTER.x - 780 * s1} y={st.y - 8} width={1560 * s1} height={16} fill="url(#tm-streak)" filter="url(#dp-glow)" opacity={0.5} />
						<rect x={CENTER.x - 780 * s1} y={st.y - 1.2} width={1560 * s1} height={2.4} fill="url(#tm-streak)" />
					</g>
				)}
				{f >= land - 1 && f < land + 30 && (
					<>
						<ellipse cx={TARGET.x} cy={TARGET.y} rx={300} ry={150} fill="url(#tm-haze)" opacity={glow} />
						<g opacity={0.7 * s2o}>
							<rect x={TARGET.x - 380 * s2} y={TARGET.y - 6} width={760 * s2} height={12} fill="url(#tm-streak)" filter="url(#dp-glow)" opacity={0.5} />
							<rect x={TARGET.x - 380 * s2} y={TARGET.y - 1} width={760 * s2} height={2} fill="url(#tm-streak)" />
						</g>
					</>
				)}
			</svg>
		</AbsoluteFill>
	);
};

export const ElementsLayer: React.FC<{ concept: Concept; layer: 'back' | 'front'; frameOverride?: number }> = ({ concept, layer, frameOverride }) => {
	const cur = useCurrentFrame();
	const f = frameOverride ?? cur;
	return concept === 'route' ? <RouteLayer f={f} layer={layer} /> : <DepthLayer f={f} layer={layer} />;
};
