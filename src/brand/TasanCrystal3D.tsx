import React, { useLayoutEffect, useMemo } from 'react';
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { CAP, DOT, POLYS, SLOTS, WORD_W, type Letter } from './signature';
import { CLAMP } from '../components/shared';

/**
 * TASAN "Signatur" — crystal-glass 3D version (Three.js / React Three Fiber via @remotion/three).
 *
 * Same choreography as `TasanSignatureLogo` (the SVG version stays as comparison) with real depth:
 *   0-12 one A forms (turns out of depth) · 14-34 it splits into two A that swing open, S forms in the gap ·
 *   26-43 T and N turn in from the sides · 40-60 presentation: wandering studio reflections + accent flash ·
 *   56-90 swooping flight (curved path, bank, subtle overshoot) into the corner · >= 90 completely static (= watermark).
 *
 * Material: extruded letters with a chamfered edge, physical crystal glass (transmission, thickness, IOR, dispersion, absorption),
 * lit by a procedural STUDIO environment (softboxes + strip lights + a gradient fill panel) that rotates, so reflections wander.
 *
 * TRANSPARENT EXPORT: a glass object cannot be output with alpha directly. The composition is therefore rendered twice, over pure
 * black and over pure white (`mode`), and `scripts/brand/matte-from-bw.py` recovers physically correct alpha + colour:
 *   white - black = transmission T  ->  alpha = 1 - T ;  black render = premultiplied reflections.
 * What survives in the overlay: thickness-dependent absorption, bevel highlights, studio reflections. What cannot (no footage behind
 * it in a CapCut overlay): refraction of the footage.
 */
export const CRY_DURATION = 96;
export const CRY_LAST_FRAME = CRY_DURATION - 1;
export const CRY = {
	aIn: [0, 14],
	split: [14, 36],
	sIn: [20, 36],
	tIn: [26, 42],
	nIn: [29, 45],
	accent: 42,
	sweep: [40, 60],
	flight: [56, 90],
} as const;

export type CrystalMode = 'black' | 'white';
export type CryCorner = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
type Props = { mode?: CrystalMode; corner?: CryCorner; frameOverride?: number; wordFraction?: number };

const E = (f: number, a: number, b: number, easing: (t: number) => number = Easing.inOut(Easing.cubic)) => interpolate(f, [a, b], [0, 1], { ...CLAMP, easing });
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const DEPTH = 24; // slab thickness in design units (cap height 100)
const BEVEL = 4.6;
const FOV = 20;

const makeShape = (pts: [number, number][], w: number) => {
	const s = new THREE.Shape();
	pts.forEach(([x, y], i) => {
		const X = x - w / 2;
		const Y = CAP / 2 - y;
		if (i === 0) s.moveTo(X, Y);
		else s.lineTo(X, Y);
	});
	s.closePath();
	return s;
};

/** Procedural photo-studio: dark room with softboxes, strip lights, a rim light and a gradient fill panel (HDR via colour > 1). */
const buildStudio = () => {
	const sc = new THREE.Scene();
	const room = new THREE.Mesh(new THREE.BoxGeometry(60, 40, 60), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.02, 0.025, 0.03), side: THREE.BackSide }));
	sc.add(room);
	const panel = (w: number, h: number, pos: [number, number, number], look: [number, number, number], color: THREE.Color, k: number) => {
		const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: color.clone().multiplyScalar(k), side: THREE.DoubleSide }));
		m.position.set(...pos);
		m.lookAt(...look);
		sc.add(m);
	};
	panel(26, 8, [0, 16, 6], [0, 0, 0], new THREE.Color('#ffffff'), 16); // overhead softbox
	panel(4, 22, [-18, 2, 4], [0, 0, 0], new THREE.Color('#e8f3ff'), 14); // left strip (cool)
	panel(4, 22, [18, 0, 3], [0, 0, 0], new THREE.Color('#ffe2c0'), 11); // right strip (warm)
	panel(30, 2.2, [0, -3, -18], [0, 0, 0], new THREE.Color('#ffffff'), 10); // back rim
	panel(30, 14, [0, -12, 12], [0, 0, 0], new THREE.Color('#bcd4e6'), 2.2); // low fill
	// gradient panel behind the camera: gives flat front faces a smooth sheen instead of one flat reflection
	const cv = document.createElement('canvas');
	cv.width = 8;
	cv.height = 256;
	const ctx = cv.getContext('2d')!;
	const gr = ctx.createLinearGradient(0, 0, 0, 256);
	gr.addColorStop(0, '#ffffff');
	gr.addColorStop(0.35, '#9fb4c4');
	gr.addColorStop(1, '#10161c');
	ctx.fillStyle = gr;
	ctx.fillRect(0, 0, 8, 256);
	const tex = new THREE.CanvasTexture(cv);
	tex.colorSpace = THREE.SRGBColorSpace;
	const g = new THREE.Mesh(new THREE.PlaneGeometry(44, 26), new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(9, 9, 9), side: THREE.DoubleSide }));
	g.position.set(0, 3, 22);
	g.lookAt(0, 0, 0);
	sc.add(g);
	return sc;
};

const Studio: React.FC<{ rotY: number; intensity: number }> = ({ rotY, intensity }) => {
	const gl = useThree((s) => s.gl);
	const scene = useThree((s) => s.scene);
	const tex = useMemo(() => {
		const pm = new THREE.PMREMGenerator(gl);
		const t = pm.fromScene(buildStudio(), 0.015).texture;
		pm.dispose();
		return t;
	}, [gl]);
	useLayoutEffect(() => {
		const sc = scene as unknown as { environment: THREE.Texture; environmentRotation: THREE.Euler; environmentIntensity: number };
		sc.environment = tex;
		sc.environmentRotation.set(0.1, rotY, 0);
		sc.environmentIntensity = intensity;
	}, [scene, tex, rotY, intensity]);
	return null;
};

const glassProps = {
	color: '#ffffff',
	metalness: 0,
	roughness: 0.012,
	transmission: 1,
	thickness: DEPTH,
	ior: 1.95,
	dispersion: 0.35,
	attenuationColor: new THREE.Color('#6fcfc6'),
	attenuationDistance: 26,
	specularIntensity: 1,
	envMapIntensity: 1,
	clearcoat: 0,
} as const;

const Letter3D: React.FC<{ letter: Letter; x: number; z: number; rotY: number; scale: number; opacity: number; dot: boolean; att: number }> = ({ letter, x, z, rotY, scale, opacity, dot, att }) => {
	const { pts, w } = POLYS[letter];
	const geo = useMemo(() => {
		const g = new THREE.ExtrudeGeometry(makeShape(pts, w), { depth: DEPTH - 2 * BEVEL, bevelEnabled: true, bevelThickness: BEVEL, bevelSize: BEVEL, bevelOffset: -BEVEL, bevelSegments: 3, curveSegments: 24 });
		g.translate(0, 0, -(DEPTH - 2 * BEVEL) / 2);
		return g;
	}, [letter]);
	const bead = useMemo(() => new THREE.SphereGeometry(DOT.r, 64, 48), []);
	const transparent = opacity < 0.999;
	return (
		<group position={[x, 0, z]} rotation={[0, rotY, 0]} scale={[scale, scale, scale]}>
			<mesh geometry={geo}>
				<meshPhysicalMaterial {...glassProps} attenuationDistance={att} transparent={transparent} opacity={opacity} />
			</mesh>
			{dot && (
				<mesh geometry={bead} position={[DOT.dx - w / 2, CAP / 2 - DOT.dy, 0]}>
					<meshPhysicalMaterial {...glassProps} attenuationDistance={att} thickness={DOT.r * 2} ior={2.0} transparent={transparent} opacity={opacity} />
				</mesh>
			)}
		</group>
	);
};

export const TasanCrystal3D: React.FC<Props> = ({ mode = 'black', corner = 'top-left', frameOverride, wordFraction = 0.4 }) => {
	const current = useCurrentFrame();
	const f = frameOverride ?? current;
	const { width: W, height: H } = useVideoConfig();

	const g = (W * wordFraction) / WORD_W; // px per unit at full size
	const gEnd = (W * 0.1) / WORD_W;
	const sEnd = gEnd / g;
	const mg = W * 0.035;
	const wmW = WORD_W * gEnd;
	const wmH = CAP * gEnd;
	// target in world units (origin = frame centre, y up)
	const T = {
		x: ((corner.endsWith('left') ? mg + wmW / 2 : W - mg - wmW / 2) - W / 2) / g,
		y: (H / 2 - (corner.startsWith('top') ? mg + wmH / 2 : H - mg - wmH / 2)) / g,
	};
	const camDist = H / 2 / g / Math.tan((FOV * Math.PI) / 360);

	// ---- flight (curved path, own curves for position / scale, subtle overshoot, bank + yaw swing) --------------------
	const pP = E(f, CRY.flight[0], CRY.flight[1], Easing.bezier(0.5, 0, 0.16, 1.07));
	const pS = E(f, CRY.flight[0], CRY.flight[1], Easing.bezier(0.42, 0, 0.2, 1.04));
	const ctrl = { x: T.x * 0.9, y: T.y * -0.1 };
	const bez = (t: number) => ({ x: 2 * (1 - t) * t * ctrl.x + t * t * T.x, y: 2 * (1 - t) * t * ctrl.y + t * t * T.y });
	const pos = bez(pP);
	const s = lerp(1, sEnd, pS);
	const fl = E(f, CRY.flight[0], CRY.flight[1], Easing.inOut(Easing.sin));
	const swing = Math.sin(fl * Math.PI);
	const bank = -0.06 * swing;
	const yaw = lerp(0.36, 0, E(f, 0, 58, Easing.out(Easing.cubic))) + 0.3 * swing;
	const pitch = lerp(-0.1, 0, E(f, 0, 58, Easing.out(Easing.cubic))) - 0.05 * swing;

	// ---- studio light wanders while building and flying, fixed afterwards --------------------------------------------
	const envRot = lerp(-1.1, 0.55, E(f, 0, CRY.flight[1], Easing.out(Easing.quad)));
	const accent = Math.max(0, 1 - Math.abs(f - CRY.accent) / 6);
	const envInt = 1.0 + 0.55 * accent + 0.25 * Math.sin(E(f, CRY.sweep[0], CRY.sweep[1]) * Math.PI);

	// ---- letters --------------------------------------------------------------------------------------------------------
	const slot = (id: string) => SLOTS.find((q) => q.id === id)!;
	const cx = (id: string) => slot(id).x + POLYS[slot(id).letter].w / 2 - WORD_W / 2;
	const aIn = E(f, CRY.aIn[0], CRY.aIn[1], Easing.out(Easing.cubic));
	const split = E(f, CRY.split[0], CRY.split[1], Easing.bezier(0.55, 0, 0.1, 1));
	const sP = E(f, CRY.sIn[0], CRY.sIn[1], Easing.out(Easing.cubic));
	const tP = E(f, CRY.tIn[0], CRY.tIn[1], Easing.bezier(0.3, 0, 0.1, 1));
	const nP = E(f, CRY.nIn[0], CRY.nIn[1], Easing.bezier(0.3, 0, 0.1, 1));
	const fade = (a: number) => E(f, a, a + 8, Easing.out(Easing.quad));
	const letters = [
		{ id: 'A1', letter: 'A' as Letter, x: lerp(0, cx('A1'), split), z: lerp(-30, 0, aIn), ry: lerp(0.9, 0, aIn) + lerp(0, 0, split) - 0.5 * (1 - split) * aIn * 0, sc: lerp(0.86, 1, aIn), op: aIn, dot: true },
		{ id: 'A2', letter: 'A' as Letter, x: lerp(0, cx('A2'), split), z: lerp(-30, 0, aIn), ry: lerp(0.9, 0, aIn), sc: lerp(0.86, 1, aIn), op: aIn * E(f, CRY.split[0], CRY.split[0] + 5, Easing.out(Easing.quad)), dot: true },
		{ id: 'S', letter: 'S' as Letter, x: cx('S'), z: lerp(-40, 0, sP), ry: lerp(-0.8, 0, sP), sc: lerp(0.8, 1, sP), op: sP, dot: false },
		{ id: 'T', letter: 'T' as Letter, x: lerp(cx('T') + 26, cx('T'), tP), z: lerp(-22, 0, tP), ry: lerp(0.9, 0, tP), sc: lerp(0.92, 1, tP), op: fade(CRY.tIn[0]), dot: false },
		{ id: 'N', letter: 'N' as Letter, x: lerp(cx('N') - 26, cx('N'), nP), z: lerp(-22, 0, nP), ry: lerp(-0.9, 0, nP), sc: lerp(0.92, 1, nP), op: fade(CRY.nIn[0]), dot: false },
	];
	// optical sizing for opacity: the smaller the logo, the denser the glass body (keeps the watermark reliably visible)
	const att = lerp(26, 9, pS);
	const bg = mode === 'white' ? '#ffffff' : '#000000';

	return (
		<ThreeCanvas
			width={W}
			height={H}
			camera={{ fov: FOV, position: [0, 0, camDist], near: 20, far: 4000 }}
			gl={{ antialias: true, alpha: false, toneMapping: THREE.NoToneMapping, preserveDrawingBuffer: true }}
		>
			<color attach="background" args={[bg]} />
			<Studio rotY={envRot} intensity={envInt} />
			<group position={[pos.x, pos.y, 0]} scale={[s, s, s]} rotation={[pitch, yaw, bank]}>
				{letters.map((l) => (
					<Letter3D key={l.id} letter={l.letter} x={l.x} z={l.z} rotY={l.ry} scale={l.sc} opacity={l.op} dot={l.dot} att={att} />
				))}
			</group>
		</ThreeCanvas>
	);
};

export const TasanCrystalStill: React.FC<{ mode: CrystalMode; frame: number }> = ({ mode, frame }) => <TasanCrystal3D mode={mode} frameOverride={frame} />;
