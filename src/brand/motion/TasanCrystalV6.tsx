import React from 'react';
import { Easing, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import * as THREE from 'three';
import { FOV, LOOKS, Letter3D, Studio } from './../TasanCrystalV5';
import { E, G, H, S_END, W, lerp, logoState, type Concept, TL } from './choreo';

/**
 * TASAN Brand Motion — 3D crystal logo layer (V6). Same glass as V5 "look e", driven by the shared choreography (choreo.ts).
 * Rendered over pure black and pure white (`mode`) and matted by scripts/brand/matte-from-bw.py, in these PASSES:
 *   build phase (f < 62): 'A' (both A), 'S', 'TN' separately, so each letter gets its own blur-in in post;
 *   afterwards 'all'. `off` = sub-frame offset (in frames) for motion-blur accumulation during the flight.
 */
export type Pass = 'all' | 'A' | 'S' | 'TN';
type Props = { mode?: 'black' | 'white'; pass?: Pass; off?: number; concept?: Concept; look?: string; frameOverride?: number };

export const TasanCrystal6: React.FC<Props> = ({ mode = 'black', pass = 'all', off = 0, concept = 'route', look = 'e', frameOverride }) => {
	const cur = useCurrentFrame();
	const f = (frameOverride ?? cur) + off;
	const { width, height } = useVideoConfig(); // 1920x1080 design size; --scale renders the same view larger
	const st = logoState(concept, f);
	const camDist = H / 2 / G / Math.tan((FOV * Math.PI) / 360);
	const L = LOOKS[look] ?? LOOKS.e;
	const wm = Math.min(1, Math.max(0, (1.04 - st.s) / (1.04 - S_END))); // glass gets denser as the logo shrinks into a watermark
	const pos = { x: (st.x - W / 2) / G, y: -(st.y - H / 2) / G };

	// studio light: wanders slowly, a softbox sweeps over the finished wordmark, a short glint on the landing; static afterwards
	const envRot = lerp(-0.9, 0.5, E(f, 0, TL.land, Easing.out(Easing.quad))) + 0.45 * Math.sin(Math.PI * E(f, 56, 80, Easing.inOut(Easing.sin))) + 0.2 * Math.sin(Math.PI * E(f, TL.land - 2, TL.land + 12, Easing.inOut(Easing.sin)));
	const envInt = 1.0 + 0.28 * Math.sin(Math.PI * E(f, 40, 58)) + 0.3 * Math.sin(Math.PI * E(f, TL.land - 1, TL.land + 9, Easing.inOut(Easing.sin)));
	const show = (id: string) => (pass === 'all' ? true : pass === 'A' ? id === 'A1' || id === 'A2' : pass === 'S' ? id === 'S' : id === 'T' || id === 'N');

	return (
		<ThreeCanvas width={width} height={height} camera={{ fov: FOV, position: [0, 0, camDist], near: 20, far: 4000 }} gl={{ antialias: true, alpha: false, toneMapping: THREE.NoToneMapping, preserveDrawingBuffer: true }}>
			<color attach="background" args={[mode === 'white' ? '#ffffff' : '#000000']} />
			<Studio rotY={envRot} intensity={envInt} k={L.studio} />
			<group position={[pos.x, pos.y, 0]} scale={[st.s, st.s, st.s]} rotation={[-st.pitch, st.yaw, -st.roll]}>
				{st.letters.filter((l) => show(l.id)).map((l) => (
					<Letter3D key={l.id} letter={l.letter} x={l.x} z={l.z} rotY={l.ry} rotZ={-l.rz} sx={l.sx} sy={l.sy} scale={l.sc} opacity={l.op} dot={l.id === 'A1' || l.id === 'A2'} L={L} wm={wm} />
				))}
			</group>
		</ThreeCanvas>
	);
};
