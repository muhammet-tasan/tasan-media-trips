import React from 'react';
import { AbsoluteFill, Easing, OffthreadVideo, interpolate, spring, staticFile, useCurrentFrame } from 'remotion';
import { CAP, DOT, POLYS, SLOTS, WORD_W, pathD, type Letter } from '../signature';

/**
 * Three 2D motion studies for the TASAN Signatur wordmark (Studio preview only, no render needed).
 * Techniques taken from the references: spring-driven path draw with the progress capped at 95 % (spring-loaded),
 * blur reveal with a 1.08 -> 1 "lens" scale and split reveal (RenderComp templates), staged beats (remotionui logo-reveal).
 * Shared: subtle breathing of the finished mark, anticipation, arc flight driven by springs, lagging second spring for
 * secondary rotation (leans into the move, counter-swings on landing), then an exactly static watermark.
 *   A "Linienzug"  outlines draw on, fill floods in, route line + waypoint dot fills the A dots
 *   B "Fokus"      blur reveal + split reveal, light lines open and become brackets, light sweep
 *   C "Kinetik"    letters fly in on individual organic arcs, staggered springs, dots drop in
 */
type Id = 'T' | 'A1' | 'S' | 'A2' | 'N';
type LS = { dx?: number; dy?: number; rot?: number; sc?: number; op?: number; blur?: number; draw?: number; fill?: number; clipL?: number; clipR?: number };

const FPS = 30;
const W = 1920;
const H = 1080;
const HERO = (W * 0.4) / WORD_W; // px per unit
const END_S = 0.25; // watermark = 10 % frame width
const MARGIN = W * 0.035;
const C = { x: W / 2, y: H / 2 };
const T = { x: MARGIN + (WORD_W * HERO * END_S) / 2, y: MARGIN + (CAP * HERO * END_S) / 2 };
const CL = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const iv = (f: number, a: number, b: number, e: (t: number) => number = Easing.inOut(Easing.cubic)) => interpolate(f, [a, b], [0, 1], { ...CL, easing: e });
const spr = (f: number, start: number, damping: number, stiffness: number, mass = 1) => spring({ frame: f - start, fps: FPS, config: { damping, stiffness, mass } });
/** spring-loaded trick: a heavy, overdamped spring, capped at 95 % so the move finishes decisively instead of creeping. */
const drawSpring = (f: number, start: number) => interpolate(spring({ frame: f - start, fps: FPS, config: { mass: 6, damping: 200 } }), [0, 0.95], [0, 1], CL);
const slot = (id: Id) => SLOTS.find((s) => s.id === id)!;
const cx = (id: Id) => slot(id).x + POLYS[slot(id).letter].w / 2; // letter centre in wordmark units (0..WORD_W)
const IDS: Id[] = ['T', 'A1', 'S', 'A2', 'N'];

// ------------------------------------------------------------------ shared flight / breathing / landing
type Fl = { x: number; y: number; s: number; rot: number; speed: number };
const bez = (p: number, c1: { x: number; y: number }, c2: { x: number; y: number }) => {
	const q = 1 - p;
	return { x: q ** 3 * C.x + 3 * q * q * p * c1.x + 3 * q * p * p * c2.x + p ** 3 * T.x, y: q ** 3 * C.y + 3 * q * q * p * c1.y + 3 * q * p * p * c2.y + p ** 3 * T.y };
};
const flightAt = (f: number, cfg: { settleFrom: number; start: number; c1: { x: number; y: number }; c2: { x: number; y: number }; stiff?: number }): Fl => {
	const { start } = cfg;
	const t = f - start;
	const done = t > 70; // after this the watermark is exactly static
	// breathing: slow push-in + float, faded out as the flight takes over
	const live = iv(f, cfg.settleFrom, cfg.settleFrom + 14) * (1 - iv(f, start - 4, start + 6));
	const push = 1 + 0.035 * iv(f, cfg.settleFrom, start, Easing.inOut(Easing.sin));
	const floatY = 5 * Math.sin(((f - cfg.settleFrom) / 44) * Math.PI * 2) * live;
	const sway = 0.8 * Math.sin(((f - cfg.settleFrom) / 60) * Math.PI * 2) * live; // deg
	// anticipation: dip back against the flight direction + slight squash
	const antic = interpolate(f, [start - 12, start - 1, start + 5], [0, 1, 0], { ...CL, easing: Easing.inOut(Easing.sin) });
	const stiff = cfg.stiff ?? 78;
	const p = done ? 1 : spr(f, start, 15, stiff); // ~3 % overshoot along the arc
	const pl = done ? 1 : spr(f, start + 2, 11, stiff * 0.7); // lagging spring -> secondary motion
	const ps = done ? 1 : spr(f, start + 1, 12, stiff * 0.9); // scale settles slightly after the position
	const pt = bez(p, cfg.c1, cfg.c2);
	const tx = cfg.c1.x - C.x;
	const ty = cfg.c1.y - C.y;
	const tl = Math.hypot(tx, ty) || 1;
	const pb = 26 * antic;
	const s = lerp(push, END_S, ps) * (1 - 0.045 * antic);
	const rot = done ? 0 : (pl - p) * 26 - 2.2 * antic + sway;
	const p2 = done ? 1 : spr(f + 1, start, 15, stiff);
	const pt2 = bez(p2, cfg.c1, cfg.c2);
	return { x: pt.x - (tx / tl) * pb, y: pt.y - (ty / tl) * pb + floatY, s, rot, speed: Math.hypot(pt2.x - pt.x, pt2.y - pt.y) };
};

// ------------------------------------------------------------------ wordmark renderer (SVG in wordmark units)
const PAD = 60;
const Mark: React.FC<{ ls: Record<Id, LS>; uid: string; children?: React.ReactNode; under?: React.ReactNode; strokeW?: number; noDots?: boolean }> = ({ ls, uid, children, under, strokeW = 1.6, noDots = false }) => (
	<svg width={(WORD_W + 2 * PAD) * HERO} height={(CAP + 2 * PAD) * HERO} viewBox={`${-PAD} ${-PAD} ${WORD_W + 2 * PAD} ${CAP + 2 * PAD}`} style={{ overflow: 'visible', position: 'absolute', left: -((WORD_W + 2 * PAD) * HERO) / 2, top: -((CAP + 2 * PAD) * HERO) / 2 }}>
		<defs>
			<linearGradient id={`${uid}-fill`} x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stopColor="#ffffff" />
				<stop offset="1" stopColor="#dcefF3" />
			</linearGradient>
			<filter id={`${uid}-shadow`} x="-20%" y="-40%" width="140%" height="180%">
				<feDropShadow dx="0" dy="1.2" stdDeviation="2.2" floodColor="#02161c" floodOpacity="0.45" />
			</filter>
			{IDS.map((id) => (
				<filter key={id} id={`${uid}-b-${id}`} x="-80%" y="-80%" width="260%" height="260%">
					<feGaussianBlur stdDeviation={Math.max(0.001, ls[id].blur ?? 0)} />
				</filter>
			))}
			{IDS.map((id) => {
				const w = POLYS[slot(id).letter].w;
				const l = ls[id].clipL ?? 0;
				const r = ls[id].clipR ?? 1;
				return (
					<clipPath key={id} id={`${uid}-c-${id}`}>
						<rect x={-10 + l * (w + 20)} y={-20} width={Math.max(0, (r - l) * (w + 20))} height={CAP + 40} />
					</clipPath>
				);
			})}
		</defs>
		{under}
		<g filter={`url(#${uid}-shadow)`}>
			{IDS.map((id) => {
				const s = ls[id];
				const letter: Letter = slot(id).letter;
				const { pts, w } = POLYS[letter];
				const op = s.op ?? 1;
				if (op <= 0.001) return null;
				const draw = s.draw ?? 1;
				const fill = s.fill ?? 1;
				return (
					<g key={id} opacity={op} filter={(s.blur ?? 0) > 0.05 ? `url(#${uid}-b-${id})` : undefined} transform={`translate(${cx(id) + (s.dx ?? 0)} ${CAP / 2 + (s.dy ?? 0)}) rotate(${s.rot ?? 0}) scale(${s.sc ?? 1}) translate(${-w / 2} ${-CAP / 2})`}>
						<g clipPath={s.clipL !== undefined || s.clipR !== undefined ? `url(#${uid}-c-${id})` : undefined}>
							<path d={pathD(pts)} fill={`url(#${uid}-fill)`} fillOpacity={fill} stroke="#ffffff" strokeWidth={strokeW} strokeLinejoin="round" pathLength={1} strokeDasharray={draw < 1 ? '1 1' : undefined} strokeDashoffset={draw < 1 ? 1 - draw : undefined} strokeOpacity={draw < 1 ? 1 : 0.9 * (1 - fill) + 0.35} />
							{letter === 'A' && !noDots && <circle cx={DOT.dx} cy={DOT.dy} r={DOT.r} fill="#fff" />}
						</g>
					</g>
				);
			})}
		</g>
		{children}
	</svg>
);

const Stage: React.FC<{ fl: Fl; children: React.ReactNode; opacity?: number }> = ({ fl, children, opacity = 1 }) => (
	<div style={{ position: 'absolute', left: fl.x, top: fl.y, transform: `rotate(${fl.rot}deg) scale(${fl.s})`, opacity }}>{children}</div>
);

/** Cheap motion trail while fast: 3 earlier states at falling opacity (preview-friendly stand-in for real motion blur). */
const WithTrail: React.FC<{ f: number; render: (f: number, uid: string) => React.ReactNode; flAt: (f: number) => Fl }> = ({ f, render, flAt }) => {
	const fl = flAt(f);
	const fast = fl.speed > 6;
	return (
		<>
			{fast &&
				[3, 2, 1].map((k) => (
					<Stage key={k} fl={flAt(f - k * 0.33)} opacity={0.16 + 0.06 * (3 - k)}>
						{render(f - k * 0.33, `tr${k}`)}
					</Stage>
				))}
			<Stage fl={fl}>{render(f, 'main')}</Stage>
		</>
	);
};

const Landing: React.FC<{ f: number; land: number }> = ({ f, land }) => {
	const r = iv(f, land, land + 22, Easing.out(Easing.exp));
	if (f < land || f > land + 24) return null;
	return (
		<svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
			<circle cx={T.x} cy={T.y} r={lerp(20, 150, r)} fill="none" stroke="#fff" strokeWidth={lerp(3, 0.6, r)} opacity={0.7 * (1 - r)} />
		</svg>
	);
};

const Plate: React.FC<{ plate: string }> = ({ plate }) => <OffthreadVideo src={staticFile(`_brandtest/${plate}.mp4`)} muted style={{ width: W, height: H, objectFit: 'cover' }} />;

// ------------------------------------------------------------------ A  "Linienzug"
const A_FLIGHT = { settleFrom: 70, start: 100, c1: { x: C.x - 160, y: C.y + 200 }, c2: { x: T.x + 60, y: T.y + 380 } };
const lettersA = (f: number): Record<Id, LS> => {
	const a = drawSpring(f, 2);
	const aFill = iv(f, 20, 32, Easing.out(Easing.quad));
	const split = spr(f, 30, 13, 90); // split reveal with a touch of overshoot
	const start = { T: 38, S: 34, N: 42 } as const;
	const one = (id: 'T' | 'S' | 'N', from: number): LS => {
		const d = drawSpring(f, start[id]);
		return { draw: d, fill: iv(f, start[id] + 12, start[id] + 24, Easing.out(Easing.quad)), op: iv(f, start[id], start[id] + 3), dy: lerp(from, 0, spr(f, start[id], 16, 110)) };
	};
	return {
		A1: { draw: a, fill: aFill, dx: lerp(cx('S') - cx('A1'), 0, split) },
		A2: { draw: a, fill: aFill, dx: lerp(cx('S') - cx('A2'), 0, split), op: iv(f, 30, 32) },
		S: one('S', 18),
		T: one('T', -14),
		N: one('N', 14),
	};
};
const StudyAInner: React.FC<{ f: number; uid: string }> = ({ f, uid }) => {
	const ls = lettersA(f);
	// route line under the mark: draws left -> right, waypoint dot travels on it and hops into the two A dots
	const route = drawSpring(f, 44);
	const fade = 1 - iv(f, 92, 104);
	const ry = CAP + 26;
	const path = `M ${-20} ${ry} C ${WORD_W * 0.3} ${ry + 14}, ${WORD_W * 0.6} ${ry - 14}, ${WORD_W + 20} ${ry}`;
	const dotIn = (t0: number) => spr(f, t0, 9, 160);
	const hop = (id: 'A1' | 'A2', t0: number) => {
		const k = iv(f, t0 - 8, t0, Easing.out(Easing.quad));
		const x = cx(id) - 50 + DOT.dx + ls[id].dx!;
		return { x, y: lerp(ry, DOT.dy, k) - 26 * Math.sin(Math.PI * k), k };
	};
	return (
		<Mark ls={ls} uid={uid} noDots under={<path d={path} fill="none" stroke="#EAF8FA" strokeWidth={1.4} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - route} opacity={0.85 * fade} />}>
			{(['A1', 'A2'] as const).map((id, i) => {
				const t0 = 62 + i * 5;
				const h = hop(id, t0);
				const s = f < t0 ? 0.8 : lerp(0.8, 1, dotIn(t0));
				return f > t0 - 9 ? <circle key={id} cx={h.x} cy={h.y} r={DOT.r * s} fill="#fff" /> : null;
			})}
			{f > 44 && f < 62 && <circle cx={lerp(-20, WORD_W + 20, route)} cy={ry} r={3.2} fill="#fff" opacity={fade} />}
		</Mark>
	);
};
export const StudyLinienzug: React.FC<{ plate?: string }> = ({ plate = 'busy' }) => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill>
			<Plate plate={plate} />
			<WithTrail f={f} flAt={(x) => flightAt(x, A_FLIGHT)} render={(x, uid) => <StudyAInner f={x} uid={uid} />} />
			<Landing f={f} land={A_FLIGHT.start + 16} />
		</AbsoluteFill>
	);
};

// ------------------------------------------------------------------ B  "Fokus"
const B_FLIGHT = { settleFrom: 64, start: 96, c1: { x: C.x + 60, y: C.y - 260 }, c2: { x: T.x + 420, y: T.y - 20 }, stiff: 70 };
const lettersB = (f: number): Record<Id, LS> => {
	const lens = iv(f, 0, 26, Easing.out(Easing.cubic)); // blur reveal
	const split = spr(f, 26, 12, 85);
	const wipe = (t0: number) => iv(f, t0, t0 + 14, Easing.out(Easing.cubic));
	const blurIn = (t0: number) => lerp(9, 0, iv(f, t0, t0 + 16, Easing.out(Easing.exp)));
	const centre = cx('S');
	return {
		A1: { dx: lerp(centre - cx('A1'), 0, split), blur: lerp(14, 0, lens), sc: lerp(1.08, 1, lens), op: lens },
		A2: { dx: lerp(centre - cx('A2'), 0, split), blur: lerp(14, 0, lens), sc: lerp(1.08, 1, lens), op: lens * iv(f, 26, 28) },
		S: { blur: blurIn(32), op: iv(f, 32, 40), sc: lerp(0.9, 1, iv(f, 32, 46, Easing.out(Easing.back(1.4)))) },
		T: { clipL: 1 - wipe(36), clipR: 1, blur: blurIn(36) * 0.5, dx: lerp(10, 0, wipe(36)) }, // revealed outwards from behind the first A
		N: { clipL: 0, clipR: wipe(39), blur: blurIn(39) * 0.5, dx: lerp(-10, 0, wipe(39)) },
	};
};
const StudyBInner: React.FC<{ f: number; uid: string }> = ({ f, uid }) => {
	const ls = lettersB(f);
	const open = spr(f, 26, 14, 70); // light lines open with the split ...
	const close = iv(f, 52, 70, Easing.inOut(Easing.cubic)); // ... and settle into brackets at the wordmark edges
	const fade = 1 - iv(f, 90, 100);
	const len = lerp(lerp(0, WORD_W * 0.9, open), 26, close);
	const y1 = -16;
	const y2 = CAP + 16;
	const lx = lerp(cx('S'), -18, close);
	const rx = lerp(cx('S'), WORD_W + 18, close);
	const sweep = iv(f, 58, 82, Easing.inOut(Easing.sin));
	const bloom = Math.sin(Math.PI * iv(f, 0, 34)) * 0.6;
	return (
		<Mark
			ls={ls}
			uid={uid}
			under={
				<>
					<ellipse cx={cx('S')} cy={CAP / 2} rx={170} ry={90} fill="#fff" opacity={bloom * 0.35} filter={`url(#${uid}-b-S)`} />
					<g stroke="#EAF8FA" strokeWidth={1.4} opacity={0.85 * fade} strokeLinecap="round">
						<line x1={lx - len / 2 * (1 - close)} x2={lx + len / 2 * (1 - close) + (close > 0 ? 0 : 0)} y1={y1} y2={y1} />
						<line x1={rx - len / 2 * (1 - close)} x2={rx + len / 2 * (1 - close)} y1={y2} y2={y2} />
						{close > 0.02 && (
							<>
								<polyline points={`${lx + 20 * close},${y1} ${lx},${y1} ${lx},${y1 + 26 * close}`} fill="none" />
								<polyline points={`${rx - 20 * close},${y2} ${rx},${y2} ${rx},${y2 - 26 * close}`} fill="none" />
							</>
						)}
					</g>
				</>
			}
		>
			{sweep > 0 && sweep < 1 && (
				<rect x={lerp(-80, WORD_W + 40, sweep)} y={-10} width={36} height={CAP + 20} fill="#fff" opacity={0.28 * Math.sin(Math.PI * sweep)} transform={`skewX(-18)`} style={{ mixBlendMode: 'screen' }} />
			)}
		</Mark>
	);
};
export const StudyFokus: React.FC<{ plate?: string }> = ({ plate = 'busy' }) => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill>
			<Plate plate={plate} />
			<WithTrail f={f} flAt={(x) => flightAt(x, B_FLIGHT)} render={(x, uid) => <StudyBInner f={x} uid={uid} />} />
			<Landing f={f} land={B_FLIGHT.start + 18} />
		</AbsoluteFill>
	);
};

// ------------------------------------------------------------------ C  "Kinetik"
const C_FLIGHT = { settleFrom: 72, start: 102, c1: { x: C.x - 300, y: C.y + 120 }, c2: { x: T.x - 40, y: T.y + 300 }, stiff: 85 };
const ARCS: Record<Id, { from: [number, number]; bend: number; t0: number; rot: number }> = {
	A1: { from: [0, 0], bend: 0, t0: 0, rot: 0 },
	A2: { from: [0, 0], bend: -70, t0: 20, rot: 18 }, // peels off the first A along an arc
	S: { from: [40, -190], bend: 80, t0: 28, rot: -30 },
	T: { from: [-260, 110], bend: -90, t0: 34, rot: -24 },
	N: { from: [260, -120], bend: 90, t0: 38, rot: 26 },
};
const lettersC = (f: number): Record<Id, LS> => {
	const out = {} as Record<Id, LS>;
	for (const id of IDS) {
		const a = ARCS[id];
		if (id === 'A1') {
			const k = spr(f, 0, 14, 90);
			out[id] = { dx: lerp(cx('S') - cx('A1'), 0, spr(f, 20, 13, 80)), sc: lerp(0.6, 1, k), op: iv(f, 0, 6), blur: lerp(8, 0, iv(f, 0, 14)) };
			continue;
		}
		const k = spr(f, a.t0, 13, 95); // per-letter spring, staggered
		const kl = spr(f, a.t0 + 2, 10, 70);
		const start = id === 'A2' ? [cx('S') - cx('A2'), 0] : a.from;
		const q = 1 - k;
		// quadratic arc from the start offset to 0 with a sideways bend -> organic path
		const mx = start[0] / 2 + a.bend * 0.4;
		const my = start[1] / 2 - Math.abs(a.bend);
		const dx = q * q * start[0] + 2 * q * k * mx;
		const dy = q * q * start[1] + 2 * q * k * my;
		const sp = Math.abs(spr(f + 1, a.t0, 13, 95) - k);
		out[id] = { dx, dy, rot: a.rot * (1 - kl) + (kl - k) * 30, op: iv(f, a.t0, a.t0 + 4), blur: Math.min(5, sp * 60), sc: lerp(0.85, 1, k) };
	}
	return out;
};
const StudyCInner: React.FC<{ f: number; uid: string }> = ({ f, uid }) => {
	const ls = lettersC(f);
	// faint motion paths behind each incoming letter (drawn, then erased behind it)
	const paths = (['S', 'T', 'N', 'A2'] as Id[]).map((id) => {
		const a = ARCS[id];
		const start = id === 'A2' ? [cx('S') - cx('A2'), 0] : a.from;
		const mx = start[0] / 2 + a.bend * 0.4;
		const my = start[1] / 2 - Math.abs(a.bend);
		const x0 = cx(id);
		const head = iv(f, a.t0, a.t0 + 14, Easing.out(Easing.cubic));
		const tail = iv(f, a.t0 + 4, a.t0 + 22, Easing.inOut(Easing.cubic));
		return (
			<path key={id} d={`M ${x0 + start[0]} ${CAP / 2 + start[1]} Q ${x0 + mx} ${CAP / 2 + my} ${x0} ${CAP / 2}`} fill="none" stroke="#EAF8FA" strokeWidth={1.2} pathLength={1} strokeDasharray={`${Math.max(0, head - tail)} 1`} strokeDashoffset={-tail} opacity={0.75} strokeLinecap="round" />
		);
	});
	const dots = (['A1', 'A2'] as const).map((id, i) => {
		const t0 = 52 + i * 4;
		const k = spr(f, t0, 8, 140); // drop with a small bounce
		if (f < t0) return null;
		const x = cx(id) - 50 + DOT.dx + (ls[id].dx ?? 0);
		return <circle key={id} cx={x} cy={lerp(-60, DOT.dy, k)} r={DOT.r * lerp(0.6, 1, Math.min(1, k))} fill="#fff" opacity={iv(f, t0, t0 + 3)} />;
	});
	return (
		<Mark ls={ls} uid={uid} noDots under={<g opacity={1 - iv(f, 60, 70)}>{paths}</g>}>
			{dots}
		</Mark>
	);
};
export const StudyKinetik: React.FC<{ plate?: string }> = ({ plate = 'busy' }) => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill>
			<Plate plate={plate} />
			<WithTrail f={f} flAt={(x) => flightAt(x, C_FLIGHT)} render={(x, uid) => <StudyCInner f={x} uid={uid} />} />
			<Landing f={f} land={C_FLIGHT.start + 15} />
		</AbsoluteFill>
	);
};

export const STUDY_FRAMES = 180;
