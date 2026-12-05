import React, { useLayoutEffect, useMemo } from 'react';
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { CAP, DOT, POLYS, SLOTS, WORD_W, type Letter } from './signature';
import { CLAMP } from '../components/shared';

/**
 * TASAN "Signatur" — crystal-glass 3D version V5 (material/light/motion refinement of TasanCrystal5; the original stays as comparison) (Three.js / React Three Fiber via @remotion/three).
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
export const CRY5_DURATION = 96;
export const CRY5_LAST_FRAME = CRY5_DURATION - 1;
export const CRY5 = {
	aIn: [0, 14],
	split: [14, 36],
	sIn: [20, 36],
	tIn: [26, 42],
	nIn: [29, 45],
	accent: 42,
	sweep: [40, 60],
	flight: [56, 90],
} as const;

export type Crystal5Mode = 'black' | 'white';
export type Cry5Corner = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
type Props = { look?: string; mode?: Crystal5Mode; corner?: Cry5Corner; frameOverride?: number; wordFraction?: number };

const E = (f: number, a: number, b: number, easing: (t: number) => number = Easing.inOut(Easing.cubic)) => interpolate(f, [a, b], [0, 1], { ...CLAMP, easing });
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;


/** Material / light variants for look development (the chosen one becomes the default). */
export type Look = { ior: number; disp: number; trans: number; wmTrans: number; tint: string; attD: number; wmAttD: number; emis: number; wmEmis: number; studio: number; rough: number };
export const LOOKS: Record<string, Look> = {
	a: { ior: 1.52, disp: 0.12, trans: 0.9, wmTrans: 0.62, tint: '#cfeaf2', attD: 70, wmAttD: 30, emis: 0.07, wmEmis: 0.16, studio: 1.0, rough: 0.02 },
	b: { ior: 1.6, disp: 0.18, trans: 0.82, wmTrans: 0.55, tint: '#bfe3ea', attD: 50, wmAttD: 24, emis: 0.1, wmEmis: 0.2, studio: 1.15, rough: 0.03 },
	d: { ior: 1.55, disp: 0.14, trans: 0.62, wmTrans: 0.36, tint: '#8fd0da', attD: 22, wmAttD: 12, emis: 0.06, wmEmis: 0.14, studio: 1.0, rough: 0.02 },
	e: { ior: 1.55, disp: 0.14, trans: 0.48, wmTrans: 0.28, tint: '#6fbfcc', attD: 16, wmAttD: 9, emis: 0.09, wmEmis: 0.16, studio: 1.1, rough: 0.025 },
	c: { ior: 1.45, disp: 0.08, trans: 0.95, wmTrans: 0.7, tint: '#dff1f5', attD: 90, wmAttD: 40, emis: 0.05, wmEmis: 0.12, studio: 0.9, rough: 0.015 },
};

export const DEPTH = 22; // slab thickness in design units (cap height 100)
const BEVEL = 6;
export const FOV = 20;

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

/** Soft-edged light card texture: radial falloff so reflections have large gentle gradients instead of hard-edged strips. */
const softCard = (inner: string, outer: string, round: boolean) => {
	const cv = document.createElement('canvas');
	cv.width = 256;
	cv.height = 256;
	const ctx = cv.getContext('2d')!;
	const gr = round ? ctx.createRadialGradient(128, 128, 10, 128, 128, 128) : ctx.createLinearGradient(0, 0, 0, 256);
	gr.addColorStop(0, inner);
	gr.addColorStop(round ? 0.55 : 0.5, inner);
	gr.addColorStop(1, outer);
	ctx.fillStyle = gr;
	ctx.fillRect(0, 0, 256, 256);
	const t = new THREE.CanvasTexture(cv);
	t.colorSpace = THREE.SRGBColorSpace;
	return t;
};

/** Procedural product-photo studio: bright graduated dome + large soft boxes (key above-left, cool fill right, warm kicker, low bounce, gentle rim). */
const buildStudio = (k: number) => {
	const sc = new THREE.Scene();
	// graduated dome: bright neutral-cool at the top, soft mid grey at the horizon, never black (keeps every state readable)
	const dome = new THREE.Mesh(new THREE.SphereGeometry(50, 48, 32), new THREE.MeshBasicMaterial({ map: (() => { const t = softCard('#d8e6f0', '#2a3640', false); return t; })(), color: new THREE.Color(1.0, 1.0, 1.0).multiplyScalar(0.9 * k), side: THREE.BackSide }));
	sc.add(dome);
	const card = (w: number, h: number, pos: [number, number, number], inner: string, outer: string, mult: number, round = true) => {
		const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: softCard(inner, outer, round), color: new THREE.Color(1, 1, 1).multiplyScalar(mult * k), side: THREE.DoubleSide, transparent: false }));
		m.position.set(...pos);
		m.lookAt(0, 0, 0);
		sc.add(m);
	};
	card(34, 18, [-8, 20, 14], '#ffffff', '#6d7f8e', 7); // key: big overhead softbox, slightly left
	card(16, 30, [24, 4, 8], '#eaf4ff', '#506474', 5); // cool fill, right
	card(10, 26, [-26, -2, 6], '#ffe9cf', '#6f6254', 4.5); // warm kicker, left
	card(40, 8, [0, -2, -22], '#ffffff', '#5c6c78', 4); // gentle rim behind
	card(40, 14, [0, -15, 14], '#cfe0ec', '#3a4650', 1.6); // low bounce
	return sc;
};

export const Studio: React.FC<{ rotY: number; intensity: number; k: number }> = ({ rotY, intensity, k }) => {
	const gl = useThree((s) => s.gl);
	const scene = useThree((s) => s.scene);
	const tex = useMemo(() => {
		const pm = new THREE.PMREMGenerator(gl);
		const t = pm.fromScene(buildStudio(k), 0.04).texture;
		pm.dispose();
		return t;
	}, [gl, k]);
	useLayoutEffect(() => {
		const sc = scene as unknown as { environment: THREE.Texture; environmentRotation: THREE.Euler; environmentIntensity: number };
		sc.environment = tex;
		sc.environmentRotation.set(0.1, rotY, 0);
		sc.environmentIntensity = intensity;
	}, [scene, tex, rotY, intensity]);
	return null;
};

export const glassProps = (L: Look, wm: number) =>
	({
		color: '#ffffff',
		metalness: 0,
		roughness: L.rough,
		transmission: lerp(L.trans, L.wmTrans, wm),
		thickness: DEPTH,
		ior: L.ior,
		dispersion: L.disp,
		attenuationColor: new THREE.Color(L.tint),
		attenuationDistance: lerp(L.attD, L.wmAttD, wm),
		specularIntensity: 1,
		envMapIntensity: 1,
		clearcoat: 0.0,
		emissive: new THREE.Color('#dff3f8'),
		emissiveIntensity: lerp(L.emis, L.wmEmis, wm),
	}) as const;

export const Letter3D: React.FC<{ letter: Letter; x: number; z: number; rotY: number; scale: number; opacity: number; dot: boolean; L: Look; wm: number; rotZ?: number; sx?: number; sy?: number }> = ({ letter, x, z, rotY, scale, opacity, dot, L, wm, rotZ = 0, sx = 1, sy = 1 }) => {
	const { pts, w } = POLYS[letter];
	const geo = useMemo(() => {
		const g = new THREE.ExtrudeGeometry(makeShape(pts, w), { depth: DEPTH - 2 * BEVEL, bevelEnabled: true, bevelThickness: BEVEL, bevelSize: BEVEL, bevelOffset: -BEVEL, bevelSegments: 8, curveSegments: 24 });
		g.translate(0, 0, -(DEPTH - 2 * BEVEL) / 2);
		return g;
	}, [letter]);
	const bead = useMemo(() => new THREE.SphereGeometry(DOT.r, 64, 48), []);
	const transparent = opacity < 0.999;
	return (
		<group position={[x, 0, z]} rotation={[0, rotY, rotZ]} scale={[scale * sx, scale * sy, scale]}>
			<mesh geometry={geo}>
				<meshPhysicalMaterial {...glassProps(L, wm)} transparent={transparent} opacity={opacity} />
			</mesh>
			{dot && (
				<mesh geometry={bead} position={[DOT.dx - w / 2, CAP / 2 - DOT.dy, 0]}>
					<meshPhysicalMaterial {...glassProps(L, wm)} thickness={DOT.r * 2} ior={L.ior + 0.12} transparent={transparent} opacity={opacity} />
				</mesh>
			)}
		</group>
	);
};

export const TasanCrystal5: React.FC<Props> = ({ look = 'e', mode = 'black', corner = 'top-left', frameOverride, wordFraction = 0.4 }) => {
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
	const pP = E(f, CRY5.flight[0], CRY5.flight[1], Easing.bezier(0.4, 0, 0.12, 1));
	const pS = E(f, CRY5.flight[0], CRY5.flight[1], Easing.bezier(0.34, 0, 0.14, 1));
	const ctrl = { x: T.x * 0.85, y: T.y * -0.2 };
	const bez = (t: number) => ({ x: 2 * (1 - t) * t * ctrl.x + t * t * T.x, y: 2 * (1 - t) * t * ctrl.y + t * t * T.y });
	const pos = bez(pP);
	const s = lerp(1, sEnd, pS);
	const fl = E(f, CRY5.flight[0], CRY5.flight[1], Easing.inOut(Easing.sin));
	const swing = Math.sin(fl * Math.PI);
	const bank = -0.05 * swing;
	const yaw = lerp(0.36, 0, E(f, 0, 58, Easing.out(Easing.cubic))) + 0.2 * swing;
	const pitch = lerp(-0.1, 0, E(f, 0, 58, Easing.out(Easing.cubic))) - 0.04 * swing;

	// ---- studio light wanders while building and flying, fixed afterwards --------------------------------------------
	const envRot = lerp(-0.7, 0.4, E(f, 0, CRY5.flight[1], Easing.out(Easing.quad)));
	const accent = Math.max(0, 1 - Math.abs(f - CRY5.accent) / 6);
	const envInt = 1.0 + 0.3 * accent + 0.15 * Math.sin(E(f, CRY5.sweep[0], CRY5.sweep[1]) * Math.PI);

	// ---- letters --------------------------------------------------------------------------------------------------------
	const slot = (id: string) => SLOTS.find((q) => q.id === id)!;
	const cx = (id: string) => slot(id).x + POLYS[slot(id).letter].w / 2 - WORD_W / 2;
	const aIn = E(f, CRY5.aIn[0], CRY5.aIn[1], Easing.out(Easing.cubic));
	const split = E(f, CRY5.split[0], CRY5.split[1], Easing.bezier(0.55, 0, 0.1, 1));
	const sP = E(f, CRY5.sIn[0], CRY5.sIn[1], Easing.out(Easing.cubic));
	const tP = E(f, CRY5.tIn[0], CRY5.tIn[1], Easing.bezier(0.3, 0, 0.1, 1));
	const nP = E(f, CRY5.nIn[0], CRY5.nIn[1], Easing.bezier(0.3, 0, 0.1, 1));
	const fade = (a: number) => E(f, a, a + 8, Easing.out(Easing.quad));
	const letters = [
		{ id: 'A1', letter: 'A' as Letter, x: lerp(0, cx('A1'), split), z: lerp(-30, 0, aIn), ry: lerp(0.9, 0, aIn) + lerp(0, 0, split) - 0.5 * (1 - split) * aIn * 0, sc: lerp(0.86, 1, aIn), op: aIn, dot: true },
		{ id: 'A2', letter: 'A' as Letter, x: lerp(0, cx('A2'), split), z: lerp(-30, 0, aIn), ry: lerp(0.9, 0, aIn), sc: lerp(0.86, 1, aIn), op: aIn * E(f, CRY5.split[0], CRY5.split[0] + 5, Easing.out(Easing.quad)), dot: true },
		{ id: 'S', letter: 'S' as Letter, x: cx('S'), z: lerp(-40, 0, sP), ry: lerp(-0.8, 0, sP), sc: lerp(0.8, 1, sP), op: sP, dot: false },
		{ id: 'T', letter: 'T' as Letter, x: lerp(cx('T') + 26, cx('T'), tP), z: lerp(-22, 0, tP), ry: lerp(0.9, 0, tP), sc: lerp(0.92, 1, tP), op: fade(CRY5.tIn[0]), dot: false },
		{ id: 'N', letter: 'N' as Letter, x: lerp(cx('N') - 26, cx('N'), nP), z: lerp(-22, 0, nP), ry: lerp(-0.9, 0, nP), sc: lerp(0.92, 1, nP), op: fade(CRY5.nIn[0]), dot: false },
	];
	// optical sizing for opacity: the smaller the logo, the denser the glass body (keeps the watermark reliably visible)
	const wm = pS;
	const L = LOOKS[look] ?? LOOKS.a;
	const bg = mode === 'white' ? '#ffffff' : '#000000';

	return (
		<ThreeCanvas
			width={W}
			height={H}
			camera={{ fov: FOV, position: [0, 0, camDist], near: 20, far: 4000 }}
			gl={{ antialias: true, alpha: false, toneMapping: THREE.NoToneMapping, preserveDrawingBuffer: true }}
		>
			<color attach="background" args={[bg]} />
			<Studio rotY={envRot} intensity={envInt} k={L.studio} />
			<group position={[pos.x, pos.y, 0]} scale={[s, s, s]} rotation={[pitch, yaw, bank]}>
				{letters.map((l) => (
					<Letter3D key={l.id} letter={l.letter} x={l.x} z={l.z} rotY={l.ry} scale={l.sc} opacity={l.op} dot={l.dot} L={L} wm={wm} />
				))}
			</group>
		</ThreeCanvas>
	);
};

export const TasanCrystal5Still: React.FC<{ mode: Crystal5Mode; frame: number }> = ({ mode, frame }) => <TasanCrystal5 mode={mode} frameOverride={frame} />;
