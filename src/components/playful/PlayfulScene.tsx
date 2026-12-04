// Config-driven renderer for short playful overlays (TASAN Playful Documentary Style, PRODUCTION_STANDARDS §12).
// One effect = a list of typed elements (phrase, dots, notes, drop, scent, speed, sparkles, bird, bareprints, pin,
// wobble, hearts, face, bubbles, icons, burst, clap, spin) with positions in px on a 1920x1080 canvas and timing in frames at 30 fps. New effects are written as JSON
// config (e.g. src/<slug>/overlays/effects.json), not as new code. `track` = piecewise-linear [frame, dx, dy] offsets
// so an element follows a camera pan or a moving animal. Transparent background; footage is never part of it.
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { PLAYFUL_FONT, PlayfulPhrase } from './PlayfulPhrase';
import { SteppingDots } from './SteppingDots';
import { BareFootPrint, Bubble, Egg, Face, FaceMood, FlyingStork, Hand, Heart, MusicNote, Sparkle, WaterDrop } from './shapes';
import { CURVE, PLAYFUL, extrudeShadow, prog } from './tokens';

type XY = [number, number];
export type Track = [number, number, number][];
type Base = { track?: Track; note?: string };
export type PlayfulElement =
	| (Base & { type: 'phrase'; words: [string, number][]; accent?: [string, number]; exitFrom: number; x: number; y: number; size?: number; rotate?: number; tone?: 'ivory' | 'deep'; wobble?: { from: number; to: number; amp: number; cycles: number } })
	| (Base & { type: 'dots'; path: [XY, XY, XY, XY]; startAt: number; exitFrom: number; count?: number; radius?: number })
	| (Base & { type: 'notes'; items: ([number, number, number] | [number, number, number, number, number])[]; exitFrom: number; size?: number; accentLast?: boolean; ping?: boolean })
	| (Base & { type: 'drop'; x: number; y0: number; y1: number; at: number; hang?: number; fall?: number; size?: number; ring?: number; flat?: number; splash?: boolean })
	| (Base & { type: 'scent'; x: number; y: number; at: number; exitFrom: number; count?: number; length?: number; angle?: number; spread?: number; wave?: number })
	| (Base & { type: 'speed'; x: number; y: number; at: number; exitFrom: number; count?: number; length?: number; gap?: number; angle?: number; thick?: number })
	| (Base & { type: 'sparkles'; items: [number, number, number, number][]; exitFrom: number })
	| (Base & { type: 'bird'; path: [XY, XY, XY, XY]; at: number; dur: number; size?: number; scaleEnd?: number; flapFrames?: number; trail?: boolean })
	| (Base & { type: 'bareprints'; items: [number, number, number, number, number, number][]; exitFrom: number; ouch?: number; tone?: 'green' | 'ivory' })
	| (Base & { type: 'pin'; x: number; y: number; to: XY; at: number; exitFrom: number; color?: string })
	| (Base & { type: 'wobble'; x: number; y: number; w: number; at: number; exitFrom: number; h?: number; wEnd?: number })
	| (Base & { type: 'hearts'; items: [number, number, number, number][]; exitFrom: number; rise?: number; sway?: number; accent?: number })
	| (Base & { type: 'face'; x: number; y: number; size?: number; at: number; exitFrom: number; mood: FaceMood; moodTo?: FaceMood; switchAt?: number; shake?: [number, number, number]; bob?: number; tilt?: number })
	| (Base & { type: 'bubbles'; items: [number, number, number, number, number, number][]; sway?: number })
	| (Base & { type: 'icons'; items: [Glyph, number, number, number, number, number?][]; exitFrom: number; wiggle?: number })
	| (Base & { type: 'burst'; items: [number, number, number, number, number?][]; color?: 'ivory' | 'orange' })
	| (Base & { type: 'clap'; x: number; y: number; size?: number; at: number; exitFrom: number; beats: number[] })
	| (Base & { type: 'spin'; x: number; y: number; rx: number; ry: number; at: number; exitFrom: number; speed?: number; arcs?: number });
type Glyph = 'question' | 'exclaim' | 'egg' | 'eggGhost';

export type PlayfulEffect = { id: string; duration: number; track?: Track; elements: PlayfulElement[] };

const C = PLAYFUL.color;
const LIFT = `drop-shadow(0 3px 0 ${C.deep}) drop-shadow(0 6px 8px rgba(20,35,30,0.30))`;
const out = (f: number, from: number, dur = 8) => 1 - CURVE.exit(prog(f, from, from + dur));
const abs = (x: number, y: number, extra?: React.CSSProperties): React.CSSProperties => ({ position: 'absolute', left: Math.round(x), top: Math.round(y), ...extra });
const cubic = (t: number, [a, b, c, d]: [XY, XY, XY, XY]): XY => {
	const u = 1 - t;
	const k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
	return [k[0] * a[0] + k[1] * b[0] + k[2] * c[0] + k[3] * d[0], k[0] * a[1] + k[1] * b[1] + k[2] * c[1] + k[3] * d[1]];
};
export const trackAt = (track: Track | undefined, f: number): XY => {
	if (!track || track.length === 0) return [0, 0];
	if (f <= track[0][0]) return [track[0][1], track[0][2]];
	for (let i = 1; i < track.length; i++) {
		const [f1, x1, y1] = track[i];
		const [f0, x0, y0] = track[i - 1];
		if (f <= f1) {
			const t = (f - f0) / (f1 - f0 || 1);
			return [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t];
		}
	}
	const last = track[track.length - 1];
	return [last[1], last[2]];
};

const Element: React.FC<{ el: PlayfulElement; f: number }> = ({ el, f }) => {
	switch (el.type) {
		case 'phrase': {
			const w = el.wobble;
			const wob = w ? w.amp * Math.sin(2 * Math.PI * w.cycles * prog(f, w.from, w.to)) * (1 - prog(f, w.from, w.to)) : 0;
			return (
				<PlayfulPhrase
					frame={f}
					words={el.words.map(([text, at]) => ({ text, at }))}
					accent={el.accent ? { text: el.accent[0], at: el.accent[1] } : undefined}
					exitFrom={el.exitFrom}
					size={el.size}
					tone={el.tone}
					style={abs(el.x, el.y, { transform: `rotate(${(el.rotate ?? -2) + wob}deg)`, transformOrigin: w ? '50% 100%' : '0% 100%' })}
				/>
			);
		}
		case 'dots': {
			const [a, b, c, d] = el.path.map(([x, y]) => ({ x, y }));
			return <SteppingDots frame={f} path={{ a, b, c, d }} startAt={el.startAt} exitFrom={el.exitFrom} count={el.count} radius={el.radius} />;
		}
		case 'notes': {
			const size = el.size ?? 66;
			return (
				<>
					{el.items.map(([x0, y0, at, dx = 0, dy = 0], i) => {
						if (f < at) return null;
						// optional travel: the note pops out of the source (e.g. one frog) and floats to source + (dx, dy)
						const travel = CURVE.enter(prog(f, at, at + 12));
						const x = x0 + dx * travel;
						const y = y0 + dy * travel;
						const s = CURVE.settle(prog(f, at, at + 9));
						const o = out(f, el.exitFrom + i * 2, 9);
						const rise = 14 * CURVE.enter(prog(f, at, at + 14)) + 26 * prog(f, el.exitFrom + i * 2, el.exitFrom + i * 2 + 9);
						const accent = el.accentLast && i === el.items.length - 1;
						const tp = prog(f, at, at + 10);
						const ping =
							el.ping && tp < 1 ? (
								<svg key={`p${i}`} width={1} height={1} style={abs(x0, y0, { overflow: 'visible', filter: `drop-shadow(0 2px 0 ${C.deep})` })}>
									<circle cx={0} cy={0} r={8 + 26 * CURVE.enter(tp)} fill="none" stroke={C.ivory} strokeWidth={3.5 - 2 * tp} opacity={1 - tp} />
								</svg>
							) : null;
						return (
							<React.Fragment key={i}>
							{ping}
							<div style={abs(x - size * 0.33, y - size - rise, { transform: `rotate(${7 * Math.sin((f - at) / 5 + i)}deg) scale(${0.4 + 0.6 * s})`, transformOrigin: '30% 85%' })}>
								<MusicNote size={size} color={accent ? C.orange : C.ivory} opacity={Math.min(1, prog(f, at, at + 3) * 1.3) * o} />
							</div>
							</React.Fragment>
						);
					})}
				</>
			);
		}
		case 'drop': {
			const size = el.size ?? 46;
			const hang = el.hang ?? 8;
			const fall = el.fall ?? 10;
			const tHit = el.at + hang + fall;
			const parts: React.ReactNode[] = [];
			if (f >= el.at && f < tHit) {
				const grow = CURVE.enter(prog(f, el.at, el.at + 6));
				const tf = prog(f, el.at + hang, tHit);
				const y = el.y0 + (el.y1 - el.y0) * tf * tf;
				const stretch = f < el.at + hang ? 1 + 0.08 * Math.sin((f - el.at) / 1.6) : 1.2;
				parts.push(
					<div key="d" style={abs(el.x - (size * 30) / 92, y - size, { transform: `scale(${grow})`, transformOrigin: '50% 0%' })}>
						<WaterDrop size={size} stretch={stretch} />
					</div>,
				);
			}
			[0, 5].forEach((delay, k) => {
				const t = prog(f, tHit + delay, tHit + delay + 16);
				if (t <= 0 || t >= 1) return;
				const ring = el.ring ?? 72;
				const flat = el.flat ?? 0.32;
				const rx = 18 + (ring - k * ring * 0.22) * CURVE.enter(t);
				const ry = rx * flat;
				parts.push(
					<svg key={`r${k}`} width={rx * 2 + 8} height={ry * 2 + 8} style={abs(el.x - rx - 4, el.y1 - ry - 4, { overflow: 'visible', filter: `drop-shadow(0 2px 0 ${C.deep})` })}>
						<ellipse cx={rx + 4} cy={ry + 4} rx={rx} ry={ry} fill="none" stroke={C.ivory} strokeWidth={4 - 1.5 * t} opacity={(1 - t) * 0.95} />
					</svg>,
				);
			});
			(el.splash === false ? [] : [-34, 4, 38]).forEach((dx, k) => {
				const t = prog(f, tHit, tHit + 11);
				if (t <= 0 || t >= 1) return;
				const x = el.x + dx * t;
				const y = el.y1 - (k === 1 ? 52 : 34) * 4 * t * (1 - t) - 6;
				parts.push(<div key={`p${k}`} style={abs(x - 5, y - 5, { width: 10 - 3 * t, height: 10 - 3 * t, borderRadius: '50%', background: C.mist, boxShadow: `0 2px 0 ${C.deep}`, opacity: 1 - t * t })} />);
			});
			return <>{parts}</>;
		}
		case 'scent': {
			const n = el.count ?? 3;
			const L = el.length ?? 230;
			const amp = 9;
			const wave = el.wave ?? 90;
			return (
				<>
					{Array.from({ length: n }).map((_, i) => {
						const at = el.at + i * 4;
						if (f < at) return null;
						const draw = CURVE.sweep(prog(f, at, at + 20));
						const erase = CURVE.sweep(prog(f, el.exitFrom + i * 2, el.exitFrom + i * 2 + 14));
						const len = L * (i === 1 ? 1 : 0.82);
						const phase = (f - at) * 0.22 + i * 1.7;
						const pts = Array.from({ length: 24 }).map((__, k) => {
							const s = (k / 23) * len;
							return `${(Math.sin((s / wave) * 2 * Math.PI - phase) * amp * Math.min(1, s / 40)).toFixed(1)},${(-s).toFixed(1)}`;
						});
						const ox = el.x + (i - (n - 1) / 2) * (el.spread ?? 34);
						const lift = 26 * prog(f, at, el.exitFrom + 14);
						return (
							<svg key={i} width={60} height={len + 20} viewBox={`-30 ${-len - 10} 60 ${len + 20}`} style={abs(ox - 30, el.y - len - 10 - lift, { overflow: 'visible', transform: `rotate(${(el.angle ?? 0) + (i - 1) * 7}deg)`, transformOrigin: '50% 100%', filter: LIFT })}>
								<polyline points={pts.join(' ')} pathLength={1} fill="none" stroke={C.ivory} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${Math.max(0.0001, draw - erase)} 2`} strokeDashoffset={-erase} />
							</svg>
						);
					})}
				</>
			);
		}
		case 'speed': {
			const n = el.count ?? 3;
			const L = el.length ?? 140;
			const gap = el.gap ?? 26;
			const shape = [0.85, 1, 0.62];
			const shift = [14, 0, 26];
			return (
				<div style={abs(el.x, el.y, { transform: `rotate(${el.angle ?? 0}deg)`, transformOrigin: '0% 50%' })}>
					{Array.from({ length: n }).map((_, i) => {
						const grow = CURVE.enter(prog(f, el.at + i * 2, el.at + i * 2 + 7));
						const shrink = CURVE.exit(prog(f, el.exitFrom + i * 2, el.exitFrom + i * 2 + 7));
						if (grow <= 0 || shrink >= 1) return null;
						const len = L * shape[i % 3];
						const x0 = shift[i % 3] + len * shrink;
						const w = Math.max(1, len * (grow - shrink));
						const th = el.thick ?? 12;
						return (
							<svg key={i} width={w} height={th} viewBox={`0 0 ${w} ${th}`} style={abs(x0, (i - (n - 1) / 2) * gap - th / 2, { overflow: 'visible', filter: LIFT })}>
								<polygon points={`0,0 ${w},${th / 2 - 0.8} ${w},${th / 2 + 0.8} 0,${th}`} fill={C.ivory} />
							</svg>
						);
					})}
				</div>
			);
		}
		case 'sparkles':
			return (
				<>
					{el.items.map(([x, y, at, size], i) => {
						if (f < at) return null;
						const s = CURVE.settle(prog(f, at, at + 9)) * (1 + 0.14 * Math.sin((f - at) / 2.6)) * out(f, el.exitFrom + i * 2, 7);
						return (
							<div key={i} style={abs(x - size / 2, y - size / 2, { transform: `scale(${s}) rotate(${22 * prog(f, at, at + 30)}deg)` })}>
								<Sparkle size={size} />
							</div>
						);
					})}
				</>
			);
		case 'bird': {
			const size = el.size ?? 170;
			const t = Math.pow(prog(f, el.at, el.at + el.dur), 1.45);
			if (f < el.at || t >= 1) return null;
			const [x, y] = cubic(t, el.path);
			const [x2, y2] = cubic(Math.min(1, t + 0.02), el.path);
			const heading = (Math.atan2(y2 - y, x2 - x) * 180) / Math.PI;
			const tilt = Math.max(-14, Math.min(14, heading > 0 ? heading - 180 : heading + 180));
			const scale = (0.55 + 0.45 * CURVE.enter(prog(f, el.at, el.at + 6))) * (1 + ((el.scaleEnd ?? 0.6) - 1) * t);
			const flap = Math.cos((2 * Math.PI * (f - el.at)) / (el.flapFrames ?? 9));
			const o = Math.min(1, prog(f, el.at, el.at + 4) * 1.4) * out(f, el.at + el.dur - 5, 5);
			const trail = el.trail
				? [0.16, 0.3, 0.44, 0.58].map((tt, i) => {
						const at = el.at + el.dur * Math.pow(tt, 1 / 1.45);
						if (f < at) return null;
						const [dx, dy] = cubic(tt, el.path);
						const r = (8.5 - i * 1.2) * CURVE.settle(prog(f, at, at + 8)) * out(f, at + 12, 8);
						return <div key={i} style={abs(dx - r, dy + 18 - r, { width: r * 2, height: r * 2, borderRadius: '50%', background: C.orange, boxShadow: '0 2px 2px rgba(20,35,30,0.30)' })} />;
					})
				: null;
			return (
				<>
					{trail}
					<div style={abs(x - size / 2, y - size * 0.4, { transform: `rotate(${tilt}deg) scale(${scale})`, transformOrigin: '50% 50%' })}>
						<FlyingStork size={size} flap={flap} opacity={o} />
					</div>
				</>
			);
		}
		case 'bareprints':
			return (
				<>
					{el.items.map(([x, y, rot, right, at, width], i) => {
						if (f < at) return null;
						const t = CURVE.enter(prog(f, at, at + 7));
						const o = Math.min(1, prog(f, at, at + 3) * 1.2) * out(f, el.exitFrom + i * 2, 7) * 0.95;
						const h = (width * 100) / 40;
						const ouch =
							el.ouch === i
								? [-50, -10, 30].map((deg, k) => {
										const s = CURVE.settle(prog(f, at + 2 + k, at + 10 + k)) * out(f, el.exitFrom, 7);
										return (
											<div key={k} style={abs(x - 3, y - h * 0.62, { width: 6, height: 22 * s, borderRadius: 3, background: C.orange, boxShadow: `0 2px 0 ${C.deep}`, transform: `rotate(${rot + deg}deg) translateY(${-h * 0.42}px)`, transformOrigin: `50% ${h * 0.62}px` })} />
										);
									})
								: null;
						return (
							<React.Fragment key={i}>
								<div style={abs(x - width / 2, y - h / 2, { transform: `scaleY(0.86) rotate(${rot}deg) scale(${1.1 - 0.1 * t})`, transformOrigin: '50% 50%' })}>
									<BareFootPrint width={width} right={right === 1} opacity={o} tone={el.tone} />
								</div>
								{ouch}
							</React.Fragment>
						);
					})}
				</>
			);
		case 'pin': {
			const color = el.color ?? C.deep;
			const r = 11 * CURVE.settle(prog(f, el.at, el.at + 8)) * out(f, el.exitFrom + 4, 6);
			const draw = CURVE.sweep(prog(f, el.at + 3, el.at + 12));
			const erase = CURVE.sweep(prog(f, el.exitFrom, el.exitFrom + 8));
			const [tx, ty] = el.to;
			return (
				<>
					<svg width={1920} height={1080} style={abs(0, 0, { overflow: 'visible', filter: `drop-shadow(0 0 3px ${C.ivory})` })}>
						<line x1={el.x} y1={el.y} x2={tx} y2={ty} pathLength={1} stroke={color} strokeWidth={4} strokeLinecap="round" strokeDasharray={`${Math.max(0.0001, draw - erase)} 2`} strokeDashoffset={-erase} />
					</svg>
					<div style={abs(el.x - r, el.y - r, { width: r * 2, height: r * 2, borderRadius: '50%', background: C.orange, boxShadow: `0 0 0 3px ${C.ivory}, 0 2px 3px rgba(20,35,30,0.35)` })} />
				</>
			);
		}
		case 'wobble': {
			// wEnd: half-width at exitFrom (perspective: the object grows/shrinks while the camera moves); h scales along
			const w = el.wEnd ? el.w + (el.wEnd - el.w) * prog(f, el.at, el.exitFrom) : el.w;
			const h = (el.h ?? 56) * (w / el.w);
			const o = Math.min(1, prog(f, el.at, el.at + 4) * 1.3) * out(f, el.exitFrom, 7);
			const jig = Math.sin(((f - el.at) / 5) * Math.PI);
			return (
				<>
					{[-1, 1].map((side) =>
						[0, 1].map((k) => {
							const x = el.x + side * (w + k * 16 + 5 * jig * side);
							const hh = h * (1 - k * 0.3);
							return (
								<svg key={`${side}${k}`} width={24} height={hh} viewBox={`0 0 24 ${hh}`} style={abs(x - 12, el.y - hh / 2, { overflow: 'visible', opacity: o, filter: LIFT, transform: side < 0 ? 'scaleX(-1)' : undefined })}>
									<path d={`M6 2 Q20 ${hh / 2} 6 ${hh - 2}`} fill="none" stroke={C.ivory} strokeWidth={5} strokeLinecap="round" />
								</svg>
							);
						}),
					)}
				</>
			);
		}
		case 'hearts': {
			// items [x, y, at, size]: each heart pops (settle) at its source, rises softly with a gentle sway and fades out
			const rise = el.rise ?? 150;
			const sway = el.sway ?? 10;
			const accent = el.accent ?? 1;
			return (
				<>
					{el.items.map(([x, y, at, size], i) => {
						if (f < at) return null;
						const s = CURVE.settle(prog(f, at, at + 10));
						const up = rise * CURVE.sweep(prog(f, at, el.exitFrom + 10 + i * 3));
						const dx = sway * Math.sin((f - at) / 7 + i * 1.3);
						const o = Math.min(1, prog(f, at, at + 4) * 1.3) * out(f, el.exitFrom + i * 3, 10);
						return (
							<div key={i} style={abs(x - size / 2 + dx, y - size * 0.45 - up, { transform: `scale(${0.3 + 0.7 * s}) rotate(${4 * Math.sin((f - at) / 9 + i)}deg)` })}>
								<Heart size={size} color={i === accent ? C.orange : C.ivory} opacity={o} />
							</div>
						);
					})}
				</>
			);
		}
		case 'face': {
			// reaction face next to the subject: pops in (settle), optional mood switch with a quick squash, shudder, bob
			const size = el.size ?? 150;
			if (f < el.at) return null;
			const mood = el.moodTo && el.switchAt !== undefined && f >= el.switchAt ? el.moodTo : el.mood;
			const squash = el.switchAt !== undefined && f >= el.switchAt ? 1 - 0.14 * Math.sin(Math.PI * prog(f, el.switchAt, el.switchAt + 6)) : 1;
			const s = CURVE.settle(prog(f, el.at, el.at + 10)) * out(f, el.exitFrom, 8);
			const [sf, st, amp] = el.shake ?? [0, 0, 0];
			const shake = f >= sf && f <= st ? amp * Math.sin((f - sf) * 2.6) * (1 - prog(f, sf, st) * 0.6) : 0;
			const bob = (el.bob ?? 6) * Math.sin((f - el.at) / 6);
			return (
				<div style={abs(el.x - size / 2 + shake, el.y - size / 2 + bob, { transform: `rotate(${(el.tilt ?? 0) + shake * 0.5}deg) scale(${s * (2 - squash)}, ${s * squash})`, transformOrigin: '50% 90%' })}>
					<Face size={size} mood={mood} t={f - el.at} />
				</div>
			);
		}
		case 'bubbles': {
			// items [x, y, at, size, rise, life]: a bubble appears small, rises `rise` px with a sway and pops after `life` frames
			const sway = el.sway ?? 9;
			return (
				<>
					{el.items.map(([x, y, at, size, rise, life], i) => {
						if (f < at) return null;
						const tPop = at + life;
						const t = prog(f, at, tPop);
						const bx = x + sway * Math.sin((f - at) / 4 + i * 1.7) * t;
						const by = y - rise * CURVE.sweep(t);
						if (f < tPop) {
							const g = 0.35 + 0.65 * CURVE.enter(prog(f, at, at + 8));
							return (
								<div key={i} style={abs(bx - size / 2, by - size / 2, { transform: `scale(${g * (1 + 0.06 * Math.sin((f - at) / 1.7))}, ${g})` })}>
									<Bubble size={size} />
								</div>
							);
						}
						const p = prog(f, tPop, tPop + 9);
						if (p >= 1) return null;
						const r = size * (0.5 + 0.7 * CURVE.enter(p));
						return (
							<React.Fragment key={i}>
								<svg width={1} height={1} style={abs(bx, by, { overflow: 'visible', filter: `drop-shadow(0 1.5px 0 ${C.deep})` })}>
									<circle r={r} fill="none" stroke={C.ivory} strokeWidth={3 * (1 - p) + 0.5} opacity={1 - p} strokeDasharray={`${r * 0.5} ${r * 0.55}`} />
								</svg>
								{[-60, 0, 60, 180].map((deg, k) => {
									const a = ((deg - 90) * Math.PI) / 180;
									const d = r * 0.9 + size * 0.5 * p;
									return <div key={k} style={abs(bx + Math.cos(a) * d - 3, by + Math.sin(a) * d - 3, { width: 6, height: 6, borderRadius: '50%', background: C.ivory, opacity: 1 - p, boxShadow: `0 1px 0 ${C.deep}` })} />;
								})}
							</React.Fragment>
						);
					})}
				</>
			);
		}
		case 'icons': {
			// items [glyph, x, y, at, size, vanish?]: pop in (settle), gentle wiggle; `vanish` = frame where it goes "poof"
			const wig = el.wiggle ?? 8;
			return (
				<>
					{el.items.map(([g, x, y, at, size, vanish], i) => {
						if (f < at) return null;
						const s = CURVE.settle(prog(f, at, at + 9));
						const gone = vanish !== undefined && vanish !== null ? prog(f, vanish, vanish + 5) : 0;
						const o = Math.min(1, prog(f, at, at + 3) * 1.4) * out(f, el.exitFrom + i * 2, 7) * (1 - gone);
						if (o <= 0) return null;
						const rot = wig * Math.sin((f - at) / 4.5 + i * 1.9);
						const scale = (0.3 + 0.7 * s) * (1 + 0.45 * gone);
						const body =
							g === 'egg' || g === 'eggGhost' ? (
								<Egg size={size} ghost={g === 'eggGhost'} opacity={o} />
							) : (
								<div style={{ fontFamily: PLAYFUL_FONT, fontWeight: 700, fontSize: size, lineHeight: 1, color: i % 3 === 1 ? C.orange : C.ivory, textShadow: extrudeShadow(), opacity: o }}>{g === 'question' ? '?' : '!'}</div>
							);
						return (
							<div key={i} style={abs(x - size * 0.3, y - size * 0.5, { transform: `rotate(${rot}deg) scale(${scale})`, transformOrigin: '50% 90%' })}>
								{body}
							</div>
						);
					})}
				</>
			);
		}
		case 'burst': {
			// items [x, y, at, size, angle?]: three short impact/chew strokes fanning out from a point, gone after 9 frames (stroke ~ size/9)
			const col = el.color === 'orange' ? C.orange : C.ivory;
			return (
				<>
					{el.items.map(([x, y, at, size, angle = 0], i) => {
						const p = prog(f, at, at + 9);
						if (f < at || p >= 1) return null;
						return (
							<svg key={i} width={1} height={1} style={abs(x, y, { overflow: 'visible', transform: `rotate(${angle}deg)`, filter: LIFT })}>
								{[-38, 0, 38].map((deg, k) => {
									const a = ((deg - 90) * Math.PI) / 180;
									const r0 = size * (0.3 + 0.45 * CURVE.enter(p));
									const r1 = r0 + size * 0.6 * (1 - 0.6 * p);
									return <line key={k} x1={Math.cos(a) * r0} y1={Math.sin(a) * r0} x2={Math.cos(a) * r1} y2={Math.sin(a) * r1} stroke={col} strokeWidth={Math.max(5, size / 9) * (1 - 0.4 * p)} strokeLinecap="round" opacity={1 - p * p} />;
								})}
							</svg>
						);
					})}
				</>
			);
		}
		case 'clap': {
			// two hands that meet on every beat (frames), small impact strokes above each clap
			const size = el.size ?? 110;
			if (f < el.at) return null;
			const s = CURVE.settle(prog(f, el.at, el.at + 9)) * out(f, el.exitFrom, 7);
			const near = el.beats.reduce((m, b) => Math.min(m, Math.abs(f - b)), 99);
			const gap = size * (0.08 + 0.32 * Math.min(1, near / 3));
			const hit = el.beats.find((b) => f >= b && f < b + 7);
			return (
				<div style={abs(el.x, el.y, { transform: `scale(${s})`, transformOrigin: '0 0' })}>
					{[-1, 1].map((side) => (
						<div key={side} style={abs(side < 0 ? -gap - size * 0.74 : gap, -size / 2, { transform: `${side < 0 ? 'scaleX(-1) ' : ''}rotate(${side * (8 + 10 * Math.min(1, near / 3))}deg)`, transformOrigin: '50% 100%' })}>
							<Hand size={size} />
						</div>
					))}
					{hit !== undefined ? (
						<Element el={{ type: 'burst', items: [[0, -size * 0.6, hit, size * 0.55]] }} f={f} />
					) : null}
				</div>
			);
		}
		case 'spin': {
			// comic rotation arcs on a perspective ellipse around a spinning subject (arrow heads lead the turn)
			const n = el.arcs ?? 2;
			const sp = el.speed ?? 14;
			if (f < el.at) return null;
			const o = Math.min(1, prog(f, el.at, el.at + 5) * 1.3) * out(f, el.exitFrom, 8);
			const grow = CURVE.enter(prog(f, el.at, el.at + 10));
			const rx = el.rx * (0.7 + 0.3 * grow);
			const ry = el.ry * (0.7 + 0.3 * grow);
			const pt = (deg: number): XY => [Math.cos((deg * Math.PI) / 180) * rx, Math.sin((deg * Math.PI) / 180) * ry];
			return (
				<svg width={1} height={1} style={abs(el.x, el.y, { overflow: 'visible', opacity: o, filter: LIFT })}>
					{Array.from({ length: n }).map((_, i) => {
						const a0 = sp * (f - el.at) + (360 / n) * i;
						const pts = Array.from({ length: 13 }).map((__, k) => pt(a0 + (k / 12) * 75));
						const [hx, hy] = pts[12];
						const [px, py] = pts[10];
						const ang = Math.atan2(hy - py, hx - px);
						const head = [0, 2.5, -2.5].map((da) => (da === 0 ? [hx + Math.cos(ang) * 14, hy + Math.sin(ang) * 14] : [hx + Math.cos(ang + da) * 12, hy + Math.sin(ang + da) * 12]));
						return (
							<React.Fragment key={i}>
								<polyline points={pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')} fill="none" stroke={C.ivory} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
								<polygon points={head.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')} fill={i === 0 ? C.orange : C.ivory} />
							</React.Fragment>
						);
					})}
				</svg>
			);
		}
		default:
			return null;
	}
};

/** Renders one config effect at the current frame (or an explicit `frame`, e.g. inside a review reel). */
export const PlayfulScene: React.FC<{ effect: PlayfulEffect; frame?: number }> = ({ effect, frame }) => {
	const current = useCurrentFrame();
	const f = frame ?? current;
	const [gx, gy] = trackAt(effect.track, f);
	return (
		<AbsoluteFill style={{ pointerEvents: 'none' }}>
			{effect.elements.map((el, i) => {
				const [ex, ey] = trackAt(el.track, f);
				return (
					<AbsoluteFill key={i} style={{ transform: `translate(${gx + ex}px, ${gy + ey}px)` }}>
						<Element el={el} f={f} />
					</AbsoluteFill>
				);
			})}
		</AbsoluteFill>
	);
};

