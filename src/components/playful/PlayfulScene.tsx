// Config-driven renderer for short playful overlays (TASAN Playful Documentary Style, PRODUCTION_STANDARDS §12).
// One effect = a list of typed elements (phrase, dots, notes, drop, scent, speed, sparkles, bird, bareprints, pin,
// wobble, hearts) with positions in px on a 1920x1080 canvas and timing in frames at 30 fps. New effects are written as JSON
// config (e.g. src/<slug>/overlays/effects.json), not as new code. `track` = piecewise-linear [frame, dx, dy] offsets
// so an element follows a camera pan or a moving animal. Transparent background; footage is never part of it.
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { PlayfulPhrase } from './PlayfulPhrase';
import { SteppingDots } from './SteppingDots';
import { BareFootPrint, FlyingStork, Heart, MusicNote, Sparkle, WaterDrop } from './shapes';
import { CURVE, PLAYFUL, prog } from './tokens';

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
	| (Base & { type: 'hearts'; items: [number, number, number, number][]; exitFrom: number; rise?: number; sway?: number; accent?: number });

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

