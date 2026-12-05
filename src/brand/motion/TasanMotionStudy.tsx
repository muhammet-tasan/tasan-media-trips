import React from 'react';
import { AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame } from 'remotion';
import { CAP, POLYS, pathD } from '../signature';
import { ElementsLayer } from './TasanMotionElements';
import { G, H, TL, W, logoState, speedAt, type Concept } from './choreo';

/**
 * LOW-RES MOTION STUDY (flat letters, CSS 3D). Purpose: judge the motion — path, timing, anticipation, overshoot, blur, the graphic
 * layers — before the expensive 3D render. Same choreography module as the final render. Motion blur = sub-frame accumulation
 * (N copies at f +- shutter/2, opacity 1/k, i.e. an exact average), the technique the final 4K render uses too.
 */
const PERSPECTIVE = H / 2 / Math.tan((20 * Math.PI) / 360); // identical to the 3D camera (FOV 20)
const SHUTTER = 0.9; // in frames
const FILL = 'url(#tm-letter)';

const LogoCopy: React.FC<{ concept: Concept; f: number; opacity: number }> = ({ concept, f, opacity }) => {
	const st = logoState(concept, f);
	const gs = G * st.s;
	return (
		<div style={{ position: 'absolute', inset: 0, perspective: PERSPECTIVE, perspectiveOrigin: `${W / 2}px ${H / 2}px`, opacity }}>
			<div style={{ position: 'absolute', left: 0, top: 0, transformStyle: 'preserve-3d', transform: `translate3d(${st.x}px, ${st.y}px, 0) rotateZ(${st.roll}rad) rotateY(${st.yaw}rad) rotateX(${st.pitch}rad) scale(${gs})` }}>
				{st.letters.map((l) => {
					const { pts, w } = POLYS[l.letter];
					const blurLocal = (l.blur + st.blur) / gs;
					return (
						<div
							key={l.id}
							style={{
								position: 'absolute',
								left: 0,
								top: 0,
								width: w + 8,
								height: CAP + 8,
								transformOrigin: `${w / 2 + 4}px ${CAP / 2 + 4}px`,
								transform: `translate3d(${l.x - w / 2 - 4}px, ${-CAP / 2 - 4}px, ${l.z}px) rotateY(${l.ry}rad) scale(${l.sx * l.sc}, ${l.sy * l.sc})`,
								opacity: l.op,
								filter: blurLocal > 0.05 ? `blur(${blurLocal}px)` : undefined,
							}}
						>
							<svg width={w + 8} height={CAP + 8} viewBox={`-4 -4 ${w + 8} ${CAP + 8}`} style={{ overflow: 'visible' }}>
								<path d={pathD(pts)} fill={FILL} stroke="rgba(255,255,255,0.95)" strokeWidth={0.8} />
								{(l.id === 'A1' || l.id === 'A2') && <circle cx={50} cy={77} r={7.5} fill="#ffffff" />}
							</svg>
						</div>
					);
				})}
			</div>
		</div>
	);
};

export const Logo2D: React.FC<{ concept: Concept; f: number }> = ({ concept, f }) => {
	const speed = speedAt(concept, f);
	const moving = speed > 2 || (f > TL.launch[0] - 2 && f < TL.settle[1]);
	const N = moving ? 9 : 1;
	return (
		<AbsoluteFill>
			<svg width={0} height={0} style={{ position: 'absolute' }}>
				<defs>
					<linearGradient id="tm-letter" x1="0" y1="0" x2="0" y2="1">
						<stop offset="0" stopColor="#ffffff" />
						<stop offset="1" stopColor="#d6eef3" />
					</linearGradient>
				</defs>
			</svg>
			{Array.from({ length: N }, (_, k) => (
				<LogoCopy key={k} concept={concept} f={N === 1 ? f : f + (k / (N - 1) - 0.5) * SHUTTER} opacity={1 / (k + 1)} />
			))}
		</AbsoluteFill>
	);
};

export const TasanMotionStudy: React.FC<{ concept: Concept; plate?: string; label?: boolean }> = ({ concept, plate = 'busy', label = false }) => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill style={{ background: '#222' }}>
			<OffthreadVideo src={staticFile(`_brandtest/${plate}.mp4`)} muted style={{ width: W, height: H, objectFit: 'cover' }} />
			<ElementsLayer concept={concept} layer="back" />
			<Logo2D concept={concept} f={f} />
			<ElementsLayer concept={concept} layer="front" />
			{label && <div style={{ position: 'absolute', right: 20, bottom: 14, color: '#fff', font: '22px monospace', textShadow: '0 0 4px #000' }}>{concept} f{f}</div>}
		</AbsoluteFill>
	);
};

export const STUDY_DURATION = TL.total;
