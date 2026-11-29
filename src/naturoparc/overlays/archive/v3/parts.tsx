// TASAN Comic V3 illustration parts (provisional): layered SVG characters with cel shading (base, shade, highlight),
// plum contours, a joint rig (props drive each part) and an optional animated "line boil" for a hand-drawn feel.
// All parts are pure functions of their props; motion lives in the animation files (anticipation, squash & stretch,
// follow-through via damped oscillators from tokens.ts).
import React from 'react';
import { loadFont } from '@remotion/google-fonts/Baloo2';
import { V3, easeOutCubic, popBack, prog } from './tokens';

const { fontFamily: BALOO } = loadFont('normal', { weights: ['800'], subsets: ['latin', 'latin-ext'] });
export const V3_FONT = BALOO;
const C = V3.color;
const SW = V3.stroke;

/** Hand-drawn line boil: tiny displacement that changes every 3 frames (deterministic seed). */
export const BoilDefs: React.FC<{ id: string; frame: number; scale?: number }> = ({ id, frame, scale = 2.2 }) => (
	<defs>
		<filter id={id} x="-5%" y="-5%" width="110%" height="110%">
			<feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves={2} seed={(Math.floor(frame / 3) % 5) + 1} result="n" />
			<feDisplacementMap in="SourceGraphic" in2="n" scale={scale} xChannelSelector="R" yChannelSelector="G" />
		</filter>
	</defs>
);

/** Drawn dust cloud (union outline: stroked circles below, filled circles above). */
export const Cloud: React.FC<{ size: number; fill?: string; opacity?: number; seed?: number }> = ({ size, fill = C.dust, opacity = 1, seed = 0 }) => {
	const circles = [
		{ x: 40, y: 78, r: 26 },
		{ x: 78, y: 58, r: 36 },
		{ x: 124, y: 70, r: 30 },
		{ x: 100, y: 92, r: 26 },
		{ x: 58, y: 96, r: 22 },
	].map((c, i) => ({ ...c, r: c.r * (1 + 0.06 * Math.sin(seed * 3 + i)) }));
	return (
		<svg width={size} height={size * 0.75} viewBox="0 0 170 128" style={{ overflow: 'visible', opacity, display: 'block' }}>
			<g fill={fill} stroke={C.ink} strokeWidth={SW * 2.2} strokeLinejoin="round">
				{circles.map((c, i) => (
					<circle key={i} cx={c.x} cy={c.y} r={c.r} />
				))}
			</g>
			<g fill={fill}>
				{circles.map((c, i) => (
					<circle key={i} cx={c.x} cy={c.y} r={c.r} />
				))}
			</g>
			<path d="M52 66 C60 54 74 48 88 50" stroke="#fff" strokeWidth={6} strokeLinecap="round" fill="none" opacity={0.7} />
		</svg>
	);
};

export type CarRig = {
	wheelAngle: number;
	pitch: number; // deg, + = nose down
	bob: number; // px (viewBox units), body offset
	eyeX: number; // -1..1
	eyeY: number; // -1..1
	eyeScale: number; // 1 = normal, >1 wide
	blink: number; // 0..1
	poleAngle: number; // deg
	flagAngle: number; // deg (lags behind the pole)
	glow: number; // 0..1 headlight
};

/** Chubby character car, side view facing right. Ground line at y=220 in the 380x310 viewBox (origin -10,-80). */
export const CharCar: React.FC<{ width: number; rig: CarRig; boilId?: string }> = ({ width, rig, boilId }) => {
	const body =
		'M34 160 C22 118 42 86 86 78 C112 42 172 28 228 36 C280 42 308 76 324 102 C350 110 354 138 346 162 C342 178 328 184 312 184 L58 184 C42 184 36 174 34 160 Z';
	const Wheel: React.FC<{ cx: number }> = ({ cx }) => (
		<g transform={`translate(${cx} 184) rotate(${rig.wheelAngle})`}>
			<circle r={37} fill={C.ink} />
			<circle r={22} fill={C.sun} stroke={C.ink} strokeWidth={3} />
			<path d="M-10 -14 A18 18 0 0 1 12 -14" stroke="#fff" strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.7} />
			{[0, 120, 240].map((a) => (
				<line key={a} x1={0} y1={0} x2={0} y2={-17} stroke={C.sunDark} strokeWidth={5} strokeLinecap="round" transform={`rotate(${a})`} />
			))}
			<circle r={7} fill={C.cream} stroke={C.ink} strokeWidth={3} />
		</g>
	);
	const eye = (cx: number, cy: number) => (
		<g transform={`translate(${cx} ${cy}) scale(${rig.eyeScale} ${rig.eyeScale * (1 - 0.92 * rig.blink)})`}>
			<circle r={21} fill="#fff" stroke={C.ink} strokeWidth={4} />
			<circle cx={rig.eyeX * 8} cy={rig.eyeY * 7} r={10} fill={C.ink} />
			<circle cx={rig.eyeX * 8 - 3.5} cy={rig.eyeY * 7 - 4} r={3.4} fill="#fff" />
		</g>
	);
	return (
		<svg width={width} height={(width * 310) / 380} viewBox="-10 -80 380 310" style={{ overflow: 'visible', display: 'block' }} filter={boilId ? `url(#${boilId})` : undefined}>
			<defs>
				<clipPath id="car-body">
					<path d={body} />
				</clipPath>
				<clipPath id="car-arch">
					<rect x={0} y={100} width={380} height={84} />
				</clipPath>
			</defs>
			{/* body group (suspension: pitches and bobs over fixed wheels) */}
			<g transform={`translate(0 ${rig.bob}) rotate(${rig.pitch} 200 184)`}>
				{/* roof case */}
				<g>
					<path d="M176 12 V2 H210 V12" stroke={C.ink} strokeWidth={SW} fill="none" strokeLinejoin="round" />
					<rect x={150} y={10} width={86} height={36} rx={10} fill={C.teal} stroke={C.ink} strokeWidth={SW} />
					<rect x={150} y={30} width={86} height={16} rx={9} fill={C.tealDark} opacity={0.55} />
					<rect x={183} y={10} width={12} height={36} fill={C.sun} stroke={C.ink} strokeWidth={3} />
					<circle cx={219} cy={27} r={6} fill={C.pink} stroke={C.ink} strokeWidth={2.5} />
				</g>
				{/* flag antenna */}
				<g transform={`translate(100 70) rotate(${rig.poleAngle})`}>
					<line x1={0} y1={0} x2={0} y2={-62} stroke={C.ink} strokeWidth={4.5} strokeLinecap="round" />
					<g transform={`translate(0 -62) rotate(${rig.flagAngle})`}>
						<path d="M0 0 C18 -7 34 7 52 0 L44 13 C30 20 16 7 0 14 Z" fill={C.sun} stroke={C.ink} strokeWidth={3} strokeLinejoin="round" />
						<circle r={5.5} fill={C.coral} stroke={C.ink} strokeWidth={3} />
					</g>
				</g>
				{/* wheel arches */}
				<g clipPath="url(#car-arch)">
					<circle cx={92} cy={184} r={46} fill={C.ink} />
					<circle cx={272} cy={184} r={46} fill={C.ink} />
				</g>
				{/* body */}
				<path d={body} fill={C.coral} />
				<g clipPath="url(#car-body)">
					<path d="M30 148 C120 134 240 158 352 140 L352 190 L30 190 Z" fill={C.coralDark} />
					<path d="M30 160 C130 148 240 168 352 154" stroke={C.sun} strokeWidth={9} fill="none" strokeLinecap="round" />
				</g>
				<path d={body} fill="none" stroke={C.ink} strokeWidth={SW} strokeLinejoin="round" />
				{/* windshield + eyes */}
				<path d="M108 84 C124 60 170 48 216 54 C246 58 266 76 280 98 L108 98 Z" fill={C.sky} stroke={C.ink} strokeWidth={SW} strokeLinejoin="round" />
				<path d="M118 76 C132 62 160 56 184 56" stroke="#fff" strokeWidth={5} strokeLinecap="round" fill="none" opacity={0.65} />
				{eye(160, 76)}
				{eye(228, 78)}
				{/* highlights */}
				<path d="M58 112 C66 86 102 62 146 50" stroke="#fff" strokeWidth={8} strokeLinecap="round" fill="none" opacity={0.5} />
				{/* front: smile, headlight, bumper */}
				<path d="M324 150 Q336 162 348 150" stroke={C.ink} strokeWidth={4.5} strokeLinecap="round" fill="none" />
				<circle cx={340} cy={128} r={22 * rig.glow} fill={C.sun} opacity={0.35 * rig.glow} />
				<circle cx={338} cy={126} r={10} fill={C.sun} stroke={C.ink} strokeWidth={3} />
				<rect x={326} y={168} width={32} height={14} rx={7} fill={C.cream} stroke={C.ink} strokeWidth={3.5} />
				<rect x={24} y={112} width={12} height={22} rx={5} fill={C.coralDark} stroke={C.ink} strokeWidth={3} />
				<path d="M44 176 Q40 160 56 160" stroke={C.ink} strokeWidth={3} fill="none" opacity={0} />
			</g>
			<Wheel cx={92} />
			<Wheel cx={272} />
		</svg>
	);
};

export type BirdRig = {
	wing: number; // deg
	beak: number; // deg open
	blink: number; // 0..1
	tuft: number; // deg
	tail: number; // deg
	feet: number; // 0 tucked .. 1 down
};

/** Round little bird facing left (160x150 viewBox, feet at y~148). */
export const Bird: React.FC<{ width: number; rig: BirdRig; boilId?: string }> = ({ width, rig, boilId }) => (
	<svg width={width} height={(width * 150) / 160} viewBox="0 0 160 150" style={{ overflow: 'visible', display: 'block' }} filter={boilId ? `url(#${boilId})` : undefined}>
		{/* feet */}
		<g stroke={C.ink} strokeWidth={4} strokeLinecap="round" fill="none" opacity={rig.feet}>
			<path d="M74 132 L72 148 M72 148 L62 150 M72 148 L80 150" stroke="#FF9A3C" strokeWidth={6} />
			<path d="M96 132 L96 148 M96 148 L86 150 M96 148 L104 150" stroke="#FF9A3C" strokeWidth={6} />
		</g>
		{/* tail */}
		<g transform={`rotate(${rig.tail} 120 100)`}>
			<path d="M122 92 L158 76 L150 98 L160 114 L122 114 Z" fill={C.coral} stroke={C.ink} strokeWidth={SW} strokeLinejoin="round" />
		</g>
		{/* body */}
		<ellipse cx={84} cy={88} rx={54} ry={50} fill={C.sun} stroke={C.ink} strokeWidth={SW} />
		<path d="M36 100 C44 128 108 142 134 104 C132 126 100 140 70 138 C50 136 38 118 36 100 Z" fill={C.sunDark} opacity={0.7} />
		<ellipse cx={72} cy={106} rx={34} ry={26} fill={C.cream} />
		<path d="M56 60 C66 50 84 48 98 52" stroke="#fff" strokeWidth={6} strokeLinecap="round" fill="none" opacity={0.6} />
		{/* tuft */}
		<g transform={`rotate(${rig.tuft} 64 40)`} stroke={C.ink} strokeWidth={5} strokeLinecap="round" fill="none">
			<path d="M58 42 C52 26 60 22 62 12" />
			<path d="M68 40 C68 26 76 22 80 16" />
		</g>
		{/* wing */}
		<g transform={`translate(96 86) rotate(${rig.wing})`}>
			<path d="M0 0 C-4 -30 40 -34 60 -6 C46 8 18 14 0 0 Z" fill={C.coral} stroke={C.ink} strokeWidth={SW} strokeLinejoin="round" />
			<path d="M8 -8 C22 -16 38 -14 48 -8" stroke="#fff" strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.55} />
		</g>
		{/* face */}
		<circle cx={44} cy={94} r={8} fill={C.pink} opacity={0.75} />
		<g transform={`translate(58 70) scale(1 ${1 - 0.92 * rig.blink})`}>
			<circle r={14} fill="#fff" stroke={C.ink} strokeWidth={4} />
			<circle cx={-4} cy={1} r={7} fill={C.ink} />
			<circle cx={-6.5} cy={-2} r={2.6} fill="#fff" />
		</g>
		<g transform={`rotate(${-rig.beak} 30 84)`}>
			<path d="M32 76 L6 83 L32 86 Z" fill="#FF9A3C" stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
		</g>
		<g transform={`rotate(${rig.beak * 0.6} 30 88)`}>
			<path d="M32 88 L10 90 L32 98 Z" fill="#F57F1F" stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
		</g>
	</svg>
);

/** Wooden signpost with a swinging arrow plank. 460x520 viewBox, ground at y=500, plank hinge at (108,198), cap tip at (80,92). */
export const Signpost: React.FC<{ width: number; post: number; plank: number; text?: React.ReactNode; boilId?: string }> = ({ width, post, plank, text, boilId }) => (
	<svg width={width} height={(width * 520) / 460} viewBox="0 0 460 520" style={{ overflow: 'visible', display: 'block' }} filter={boilId ? `url(#${boilId})` : undefined}>
		<g transform={`rotate(${post} 80 500)`}>
			{/* post */}
			<path d="M56 134 L56 500 L104 500 L104 134 Z" fill={C.wood} stroke={C.ink} strokeWidth={SW} strokeLinejoin="round" />
			<path d="M84 134 L104 134 L104 500 L84 500 Z" fill={C.woodDark} opacity={0.55} />
			<path d="M66 170 V260 M72 300 V380 M64 410 V470" stroke={C.woodDark} strokeWidth={3.5} strokeLinecap="round" opacity={0.7} />
			<path d="M44 136 L80 92 L116 136 Z" fill={C.woodDark} stroke={C.ink} strokeWidth={SW} strokeLinejoin="round" />
			{/* plank on its hinge */}
			<g transform={`rotate(${plank} 108 198)`}>
				<path d="M104 150 H400 L452 198 L400 246 H104 Z" fill={C.teal} stroke={C.ink} strokeWidth={SW} strokeLinejoin="round" />
				<path d="M104 208 H420 L400 246 H104 Z" fill={C.tealDark} opacity={0.5} />
				<path d="M118 162 H386" stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.5} />
				<circle cx={120} cy={198} r={7} fill={C.sun} stroke={C.ink} strokeWidth={3} />
				{text}
			</g>
		</g>
	</svg>
);

/** Letter-by-letter pop with staggered spring, rotation and a gentle wave once settled. */
export const PopLetters: React.FC<{ text: string; frame: number; start: number; stagger?: number; size: number; colors?: string[]; outFrom?: number }> = ({
	text,
	frame,
	start,
	stagger = 1.6,
	size,
	colors = [C.coral, C.sun, C.teal, C.pink, C.sky],
	outFrom,
}) => {
	const chars = Array.from(text);
	return (
		<div style={{ display: 'flex', alignItems: 'flex-end', fontFamily: BALOO, fontWeight: 800, fontSize: size, lineHeight: 1, whiteSpace: 'pre' }}>
			{chars.map((ch, i) => {
				const s0 = start + i * stagger;
				let pop = popBack(frame, s0, 9, 2.2);
				let out = 1;
				if (outFrom !== undefined) {
					out = 1 - easeOutCubic(prog(frame, outFrom + (chars.length - i) * 0.5, outFrom + 7 + (chars.length - i) * 0.5));
				}
				pop *= out;
				const rise = (1 - easeOutCubic(prog(frame, s0, s0 + 9))) * 40;
				const wave = frame > s0 + 12 ? Math.sin(frame * 0.32 + i * 0.7) * 4 * out : 0;
				const rot = (i % 2 === 0 ? -1 : 1) * 7 * (1 - easeOutCubic(prog(frame, s0, s0 + 14))) + Math.sin(frame * 0.2 + i) * 1.2;
				const color = colors[i % colors.length];
				return (
					<span
						key={i}
						style={{
							display: 'inline-block',
							color,
							WebkitTextStroke: `${size * 0.11}px ${C.ink}`,
							paintOrder: 'stroke fill',
							textShadow: `0 ${size * 0.07}px 0 ${C.ink}`,
							transformOrigin: '50% 85%',
							transform: `translateY(${rise - wave}px) rotate(${rot}deg) scale(${pop})`,
							opacity: frame < s0 ? 0 : 1,
						}}
					>
						{ch}
					</span>
				);
			})}
		</div>
	);
};
