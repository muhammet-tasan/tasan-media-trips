import React, { useId } from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { MARKS, type Mark } from './wordmarks';

/**
 * Design matrix for the TASAN wordmark study: 6 directions x (flat on dark | flat on light | glass over bright footage |
 * glass over dark footage | small watermark 1:1 on bright | small watermark 1:1 on dark). Internal comparison sheet.
 *
 * Glass = closed letter body: footage seen THROUGH the letters (magnified, softly blurred), light smoky tint, a bevel that only
 * catches light on the upper horizontal edges, a faint lower caustic, one broad sheen, a hairline inner edge and a soft shadow.
 * No outline around the whole contour (that read as neon tubing in V2).
 */
type Bg = 'bright' | 'dark' | 'busy';
const bgSrc = (b: Bg) => staticFile(`_brandtest/${b}.jpg`);
const SW = 1920;
const SH = 1080;
const P = 24;

const FlatMark: React.FC<{ mark: Mark; x: number; y: number; width: number; fill: string }> = ({ mark, x, y, width, fill }) => {
	const u = width / mark.w;
	const N = mark.node;
	return (
		<svg
			width={(mark.w + 2 * P) * u}
			height={(mark.h + 2 * P) * u}
			viewBox={`${-P} ${-P} ${mark.w + 2 * P} ${mark.h + 2 * P}`}
			style={{ position: 'absolute', left: x - P * u, top: y - P * u, overflow: 'visible' }}
		>
			<N fill={fill} />
		</svg>
	);
};

const GlassMark: React.FC<{ mark: Mark; x: number; y: number; width: number; bg: Bg }> = ({ mark, x, y, width, bg }) => {
	const uid = useId().replace(/:/g, '');
	const id = (s: string) => `${uid}-${s}`;
	const u = width / mark.w; // px per unit
	const N = mark.node;
	const px = (n: number) => n / u; // screen px -> units
	const kk = px(Math.max(1.6, width * 0.0032)); // bevel offset
	const hair = px(Math.max(0.9, width * 0.0016));
	const L = x - P * u;
	const T = y - P * u;
	const cx = x + width / 2;
	const cy = y + (mark.h * u) / 2;
	const box = { maskUnits: 'userSpaceOnUse' as const, x: -200, y: -200, width: mark.w + 400, height: mark.h + 400 };
	const Layer: React.FC<{ fill: string; opacity?: number }> = ({ fill, opacity }) => (
		<rect x={-200} y={-200} width={mark.w + 400} height={mark.h + 400} fill={fill} opacity={opacity} />
	);
	return (
		<svg
			width={(mark.w + 2 * P) * u}
			height={(mark.h + 2 * P) * u}
			viewBox={`${-P} ${-P} ${mark.w + 2 * P} ${mark.h + 2 * P}`}
			style={{ position: 'absolute', left: L, top: T, overflow: 'visible', filter: `drop-shadow(0 ${width * 0.008}px ${width * 0.02}px rgba(0,0,0,0.4))` }}
		>
			<defs>
				<linearGradient id={id('tint')} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#ffffff" stopOpacity="0.34" />
					<stop offset="0.5" stopColor="#e6f1f6" stopOpacity="0.16" />
					<stop offset="1" stopColor="#0b1a24" stopOpacity="0.38" />
				</linearGradient>
				<linearGradient id={id('sheen')} x1="0" y1="0" x2="1" y2="0.35">
					<stop offset="0" stopColor="#fff" stopOpacity="0" />
					<stop offset="0.32" stopColor="#fff" stopOpacity="0" />
					<stop offset="0.5" stopColor="#fff" stopOpacity="0.2" />
					<stop offset="0.68" stopColor="#fff" stopOpacity="0" />
					<stop offset="1" stopColor="#fff" stopOpacity="0" />
				</linearGradient>
				<linearGradient id={id('edge')} x1="0" y1="0" x2="1" y2="1">
					<stop offset="0" stopColor="#fff" stopOpacity="0.95" />
					<stop offset="0.5" stopColor="#fff" stopOpacity="0.4" />
					<stop offset="1" stopColor="#fff" stopOpacity="0.7" />
				</linearGradient>
				<filter id={id('erode')} x="-5%" y="-5%" width="110%" height="110%">
					<feMorphology operator="erode" radius={hair} />
				</filter>
				<filter id={id('soft')} x="-5%" y="-5%" width="110%" height="110%">
					<feGaussianBlur stdDeviation={px(0.7)} />
				</filter>
				<mask id={id('body')} {...box}>
					<N fill="#fff" />
				</mask>
				<mask id={id('top')} {...box}>
					<N fill="#fff" />
					<N fill="#000" dy={kk} />
				</mask>
				<mask id={id('bot')} {...box}>
					<N fill="#fff" />
					<N fill="#000" dy={-kk * 1.4} />
				</mask>
				<mask id={id('ring')} {...box}>
					<N fill="#fff" />
					<g filter={`url(#${id('erode')})`}>
						<N fill="#000" />
					</g>
				</mask>
			</defs>
			{/* footage seen through the glass: slightly magnified + softened */}
			<foreignObject x={-P} y={-P} width={mark.w + 2 * P} height={mark.h + 2 * P} mask={`url(#${id('body')})`}>
				<div style={{ position: 'absolute', left: 0, top: 0, width: SW, height: SH, transformOrigin: '0 0', transform: `translate(${-L / u}px, ${-T / u}px) scale(${1 / u})` }}>
					<div style={{ position: 'absolute', inset: 0, transformOrigin: `${cx}px ${cy}px`, transform: 'scale(1.045)', filter: `blur(${Math.max(3, width * 0.012)}px) brightness(1.22) saturate(1.1) contrast(0.88)` }}>
						<Img src={bgSrc(bg)} style={{ width: SW, height: SH }} />
					</div>
				</div>
			</foreignObject>
			<g mask={`url(#${id('body')})`}>
				<Layer fill={`url(#${id('tint')})`} />
			</g>
			<g mask={`url(#${id('body')})`}>
				<Layer fill={`url(#${id('sheen')})`} />
			</g>
			<g mask={`url(#${id('bot')})`} filter={`url(#${id('soft')})`}>
				<Layer fill="#cfe9ff" opacity={0.3} />
			</g>
			<g mask={`url(#${id('ring')})`}>
				<Layer fill={`url(#${id('edge')})`} opacity={0.9} />
			</g>
			<g mask={`url(#${id('top')})`} filter={`url(#${id('soft')})`}>
				<Layer fill="#fff" opacity={0.8} />
			</g>
		</svg>
	);
};

const Scene: React.FC<{ bg?: Bg; color?: string; children: React.ReactNode }> = ({ bg, color, children }) => (
	<div style={{ position: 'relative', width: SW, height: SH, background: color, overflow: 'hidden' }}>
		{bg && <Img src={bgSrc(bg)} style={{ position: 'absolute', inset: 0, width: SW, height: SH }} />}
		{children}
	</div>
);

const BIG = 800;
const WM = 190;
const CW = 576;
const CH = 324;
const Cell: React.FC<{ scale?: number; children: React.ReactNode }> = ({ scale = CW / SW, children }) => (
	<div style={{ width: CW, height: CH, overflow: 'hidden', position: 'relative', background: '#000' }}>
		<div style={{ transform: `scale(${scale})`, transformOrigin: '0 0', width: SW, height: SH }}>{children}</div>
	</div>
);

const bigPos = (m: Mark) => ({ x: (SW - BIG) / 2, y: (SH - (m.h * BIG) / m.w) / 2 });
const wmPos = () => ({ x: Math.round(SW * 0.035), y: Math.round(SW * 0.035) });

export const TasanWordmarkMatrix: React.FC = () => {
	const cols = ['Flach · dunkel', 'Flach · hell', 'Glas · helles Material', 'Glas · dunkles Material', 'Wasserzeichen 1:1 · hell', 'Wasserzeichen 1:1 · dunkel'];
	return (
		<AbsoluteFill style={{ background: '#0c0f12', color: '#f1efe8', fontFamily: 'Helvetica Neue, Arial, sans-serif', padding: '36px 40px' }}>
			<div style={{ fontSize: 34, fontWeight: 600, letterSpacing: 1 }}>TASAN · Wortmarken-Studie · 6 Entwürfe</div>
			<div style={{ fontSize: 17, opacity: 0.6, marginTop: 4, marginBottom: 18 }}>
				Spalten 1–2: ohne Materialeffekt · 3–4: Glasmaterial (Footage durch die Buchstaben) · 5–6: Wasserzeichen in realer Pixelgrösse (190 px bei 1080p)
			</div>
			<div style={{ display: 'grid', gridTemplateColumns: `300px repeat(6, ${CW}px)`, gap: 10, alignItems: 'start' }}>
				<div />
				{cols.map((c) => (
					<div key={c} style={{ fontSize: 16, opacity: 0.7, paddingBottom: 2 }}>
						{c}
					</div>
				))}
				{MARKS.map((m) => {
					const bp = bigPos(m);
					const wp = wmPos();
					return (
						<React.Fragment key={m.id}>
							<div style={{ paddingTop: 6 }}>
								<div style={{ fontSize: 44, fontWeight: 300, opacity: 0.5 }}>{m.id}</div>
								<div style={{ fontSize: 24, fontWeight: 600 }}>{m.name}</div>
								<div style={{ fontSize: 15, opacity: 0.7, marginTop: 2 }}>{m.font}</div>
								<div style={{ fontSize: 14, opacity: 0.5, marginTop: 6, lineHeight: 1.3 }}>{m.note}</div>
							</div>
							<Cell>
								<Scene color="#0d1115">
									<FlatMark mark={m} {...bp} width={BIG} fill="#f4f2ec" />
								</Scene>
							</Cell>
							<Cell>
								<Scene color="#eeece5">
									<FlatMark mark={m} {...bp} width={BIG} fill="#11161a" />
								</Scene>
							</Cell>
							<Cell>
								<Scene bg="bright">
									<GlassMark mark={m} {...bp} width={BIG} bg="bright" />
								</Scene>
							</Cell>
							<Cell>
								<Scene bg="dark">
									<GlassMark mark={m} {...bp} width={BIG} bg="dark" />
								</Scene>
							</Cell>
							<Cell scale={1}>
								<Scene bg="bright">
									<GlassMark mark={m} {...wp} width={WM} bg="bright" />
								</Scene>
							</Cell>
							<Cell scale={1}>
								<Scene bg="dark">
									<GlassMark mark={m} {...wp} width={WM} bg="dark" />
								</Scene>
							</Cell>
						</React.Fragment>
					);
				})}
			</div>
		</AbsoluteFill>
	);
};
