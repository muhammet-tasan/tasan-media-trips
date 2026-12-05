import React from 'react';
import { AbsoluteFill, Img, staticFile, useVideoConfig } from 'remotion';
import { loadFont as loadFraunces } from '@remotion/google-fonts/Fraunces';
import { loadFont as loadInterTight } from '@remotion/google-fonts/InterTight';
import { loadFont as loadDMMono } from '@remotion/google-fonts/DMMono';
import { loadFont as loadAnton } from '@remotion/google-fonts/Anton';
import { loadFont as loadBricolage } from '@remotion/google-fonts/BricolageGrotesque';
import type { CutoutLayer, Layer, PhotoLayer, ThumbnailProps } from './schema';

/**
 * TASAN thumbnail scene renderer: draws a free stack of layers (photo plate, cutout, fill, text, ring, line,
 * arrow, grain) — a compositing stack, not a template. Each video's layouts live in src/<slug>/thumbnails.json.
 * Base canvas 3840x2160; everything scales with the composition width (1280x720 renders identical proportions).
 * Photographic content only from our own footage (frames.py / cutout.py); nothing is generated (standards §18).
 */
const BASE_W = 3840;
const sub = { subsets: ['latin', 'latin-ext'] as ('latin' | 'latin-ext')[] };
const fraunces = loadFraunces('normal', { weights: ['400', '600', '700', '900'], ...sub }).fontFamily;
loadFraunces('italic', { weights: ['400', '600', '700', '900'], ...sub });
const interTight = loadInterTight('normal', { weights: ['400', '500', '600', '700', '800', '900'], ...sub }).fontFamily;
const dmMono = loadDMMono('normal', { weights: ['400', '500'], ...sub }).fontFamily;
const anton = loadAnton('normal', { weights: ['400'], ...sub }).fontFamily;
const bricolage = loadBricolage('normal', { weights: ['600', '700', '800'], ...sub }).fontFamily;
export const FONTS = { serif: fraunces, sans: interTight, mono: dmMono, display: anton, grotesk: bricolage } as const;

/** Where a photo's image lands inside its box (cover + zoom, focus point placed on the anchor, edges never exposed). */
export const photoGeometry = (l: PhotoLayer, bw: number, bh: number) => {
	const s = Math.max(bw / l.imgW, bh / l.imgH) * l.zoom;
	const dw = l.imgW * s;
	const dh = l.imgH * s;
	const fx = l.spiegeln ? 1 - l.fokusX : l.fokusX;
	const left = Math.min(0, Math.max(bw - dw, l.ankerX * bw - fx * dw));
	const top = Math.min(0, Math.max(bh - dh, l.ankerY * bh - l.fokusY * dh));
	const map = (x: number, y: number) => ({ x: left + (l.spiegeln ? 1 - x : x) * dw, y: top + y * dh });
	return { dw, dh, left, top, map };
};

const Photo: React.FC<{ l: PhotoLayer; W: number; H: number; k: number }> = ({ l, W, H, k }) => {
	let bx = l.x * W;
	let by = l.y * H;
	let bw = l.w * W;
	let bh = l.h * H;
	if (l.form === 'kreis') {
		const d = Math.min(bw, bh);
		bx += (bw - d) / 2;
		by += (bh - d) / 2;
		bw = d;
		bh = d;
	}
	const g = photoGeometry(l, bw, bh);
	const gr = l.grade;
	const warm = gr.waerme >= 0 ? `rgba(255,150,60,${gr.waerme})` : `rgba(60,140,255,${-gr.waerme})`;
	return (
		<div
			style={{
				position: 'absolute', left: bx, top: by, width: bw, height: bh, overflow: 'hidden',
				borderRadius: l.form === 'kreis' ? '50%' : l.radius * k,
				transform: l.drehung ? `rotate(${l.drehung}deg)` : undefined,
				boxShadow: [l.rand > 0 ? `0 0 0 ${l.rand * k}px ${l.randFarbe}` : '', l.schatten > 0 ? `0 ${40 * k}px ${120 * k}px rgba(0,0,0,${l.schatten})` : '']
					.filter(Boolean).join(', ') || undefined,
			}}
		>
			<Img
				src={staticFile(l.src)}
				style={{
					position: 'absolute', left: g.left, top: g.top, width: g.dw, height: g.dh, maxWidth: 'none',
					transform: l.spiegeln ? 'scaleX(-1)' : undefined,
					filter: `brightness(${gr.helligkeit}) contrast(${gr.kontrast}) saturate(${gr.saettigung})${l.unschaerfe > 0 ? ` blur(${l.unschaerfe * k}px)` : ''}`,
					// blur bleeds transparent edges: overscan the image by 2x the radius
					...(l.unschaerfe > 0 ? { left: g.left - l.unschaerfe * 2 * k, top: g.top - l.unschaerfe * 2 * k, width: g.dw + l.unschaerfe * 4 * k, height: g.dh + l.unschaerfe * 4 * k } : {}),
				}}
			/>
			{gr.waerme !== 0 && <AbsoluteFill style={{ background: warm, mixBlendMode: 'soft-light' }} />}
			{gr.abwedeln > 0 && (
				<AbsoluteFill
					style={{
						background: `radial-gradient(ellipse 75% 85% at ${gr.abwedelnX * 100}% ${gr.abwedelnY * 100}%, rgba(0,0,0,0) 35%, rgba(0,0,0,${gr.abwedeln}) 100%)`,
						mixBlendMode: 'multiply',
					}}
				/>
			)}
			{l.pins.map((p, i) => {
				const q = g.map(p.x, p.y);
				const d = l.pinGroesse * k;
				return (
					<div key={i} style={{ position: 'absolute', left: q.x + p.dx * k - d / 2, top: q.y + p.dy * k - d / 2, width: d, height: d,
						border: l.pinStil === 'ring' ? `${Math.max(1, d * 0.06)}px solid ${l.pinFarbe}` : 'none', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
						background: l.pinStil === 'ticket' ? l.pinFarbe : 'transparent',
						boxShadow: l.pinStil === 'ticket' ? `0 ${d * 0.04}px ${d * 0.12}px rgba(0,0,0,0.25)` : undefined,
						fontFamily: l.pinStil === 'ticket' ? FONTS.sans : FONTS.mono, fontWeight: l.pinStil === 'ticket' ? 800 : 500, fontSize: d * 0.56,
						color: l.pinStil === 'ticket' ? '#193B2B' : l.pinFarbe, lineHeight: 1 }}
					>
						{p.label}
					</div>
				);
			})}
		</div>
	);
};

/** Freed subject from our own still: free position/scale/rotation, soft cast shadow, optional sticker edge. */
const Cutout: React.FC<{ l: CutoutLayer; W: number; H: number; k: number }> = ({ l, W, H, k }) => {
	const gr = l.grade;
	const edge = l.rand > 0
		? [0, 45, 90, 135, 180, 225, 270, 315].map((a) => {
			const r = l.rand * k;
			return `drop-shadow(${(Math.cos((a * Math.PI) / 180) * r).toFixed(2)}px ${(Math.sin((a * Math.PI) / 180) * r).toFixed(2)}px 0 ${l.randFarbe})`;
		}).join(' ')
		: '';
	const shadow = l.schatten > 0 ? `drop-shadow(${l.schattenX * k}px ${l.schattenY * k}px ${l.schattenBlur * k}px rgba(0,0,0,${l.schatten}))` : '';
	const w = l.breite * k;
	return (
		<div style={{ position: 'absolute', left: l.cx * W - w / 2, top: l.cy * H, width: w, transform: `translateY(-50%) rotate(${l.drehung}deg)`, filter: [edge, shadow].filter(Boolean).join(' ') || undefined }}>
			<Img src={staticFile(l.src)} style={{ width: '100%', display: 'block', transform: l.spiegeln ? 'scaleX(-1)' : undefined,
				filter: `brightness(${gr.helligkeit}) contrast(${gr.kontrast}) saturate(${gr.saettigung})` }} />
		</div>
	);
};

const renderText = (t: string, accent: string) =>
	t.split('\n').map((line, i) => (
		<div key={i}>
			{line.split(/(\[[^\]]*\])/).map((seg, j) =>
				seg.startsWith('[') ? <span key={j} style={{ color: accent }}>{seg.slice(1, -1)}</span> : <span key={j}>{seg}</span>,
			)}
		</div>
	));

const LayerView: React.FC<{ l: Layer; W: number; H: number; k: number; i: number }> = ({ l, W, H, k, i }) => {
	switch (l.type) {
		case 'photo':
			return <Photo l={l} W={W} H={H} k={k} />;
		case 'cutout':
			return <Cutout l={l} W={W} H={H} k={k} />;
		case 'fill':
			return (
				<div style={{ position: 'absolute', left: l.x * W, top: l.y * H, width: l.w * W, height: l.h * H, background: l.verlauf || l.farbe, opacity: l.deckkraft,
					mixBlendMode: l.mischung === 'normal' ? undefined : l.mischung }}>
					{l.papier && <Grain staerke={0.12} frequenz={0.55} id={`p${i}`} blend="multiply" />}
				</div>
			);
		case 'text': {
			const shadows = [
				l.hartSchatten > 0 ? `${l.hartSchatten * 0.6 * k}px ${l.hartSchatten * k}px 0 ${l.hartFarbe}` : '',
				l.schatten > 0 ? `0 ${10 * k}px ${60 * k}px rgba(0,0,0,${l.schatten})` : '',
			].filter(Boolean).join(', ');
			const pad = l.boxPadding * k;
			return (
				<div style={{ position: 'absolute', left: l.x * W, top: l.y * H, width: l.w * W, display: 'flex',
					justifyContent: l.ausrichtung === 'left' ? 'flex-start' : l.ausrichtung === 'right' ? 'flex-end' : 'center',
					transform: l.drehung ? `rotate(${l.drehung}deg)` : undefined, transformOrigin: 'center center' }}>
					<div
						style={{
							position: 'relative', textAlign: l.ausrichtung,
							fontFamily: FONTS[l.schrift], fontWeight: l.gewicht, fontStyle: l.kursiv ? 'italic' : 'normal',
							fontSize: l.groesse * k, lineHeight: l.zeilenhoehe, letterSpacing: `${l.laufweite}em`,
							textTransform: l.versal ? 'uppercase' : 'none', color: l.farbe,
							textShadow: shadows || undefined,
							WebkitTextStroke: l.kontur > 0 ? `${l.kontur * k}px ${l.konturFarbe}` : undefined,
							paintOrder: 'stroke fill',
							fontVariationSettings: l.schrift === 'serif' ? '"opsz" 144, "SOFT" 30' : undefined,
							background: l.box || undefined, padding: l.box ? `${pad * 0.55}px ${pad}px` : undefined,
							borderRadius: l.box ? l.boxRadius * k : undefined,
							boxShadow: l.box ? `0 ${18 * k}px ${50 * k}px rgba(0,0,0,0.35)` : undefined,
						}}
					>
						{renderText(l.text, l.akzentFarbe)}
						{l.box && l.zipfel >= 0 && (
							<svg width={pad * 2.4} height={pad * 2} style={{ position: 'absolute', top: '98%', left: `calc(${l.zipfel * 100}% - ${pad * 1.2}px)`, overflow: 'visible' }}>
								<path d={`M 0 0 L ${pad * 2.4} 0 L ${pad * 1.2 + l.zipfelRichtung * pad * 2} ${pad * 2} Z`} fill={l.box} />
							</svg>
						)}
					</div>
				</div>
			);
		}
		case 'ring': {
			const cx = l.cx * W;
			const cy = l.cy * H;
			const r = l.r * k;
			const tr = r + l.textAbstand * k;
			const a = ((l.start - 90) * Math.PI) / 180;
			const sx = cx + tr * Math.cos(a);
			const sy = cy + tr * Math.sin(a);
			const path = `M ${sx} ${sy} A ${tr} ${tr} 0 1 1 ${cx + tr * Math.cos(a + Math.PI)} ${cy + tr * Math.sin(a + Math.PI)} A ${tr} ${tr} 0 1 1 ${sx} ${sy}`;
			return (
				<svg width={W} height={H} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
					<defs>
						<path id={`ring${i}`} d={path} />
					</defs>
					{l.strich > 0 && <circle cx={cx} cy={cy} r={r} fill="none" stroke={l.farbe} strokeWidth={l.strich * k} />}
					{l.punkt && <circle cx={cx} cy={cy} r={l.groesse * 0.22 * k} fill={l.farbe} />}
					{l.text && (
						<text fill={l.farbe} fontFamily={FONTS.mono} fontWeight={500} fontSize={l.groesse * k} letterSpacing={l.laufweite * l.groesse * k}>
							<textPath href={`#ring${i}`}>{l.text}</textPath>
						</text>
					)}
				</svg>
			);
		}
		case 'line':
			return (
				<svg width={W} height={H} style={{ position: 'absolute', left: 0, top: 0 }}>
					<polyline points={l.punkte.map(([x, y]) => `${x * W},${y * H}`).join(' ')} fill="none" stroke={l.farbe}
						strokeWidth={l.breite * k} strokeDasharray={l.gestrichelt ? `${l.breite * 3 * k} ${l.breite * 3 * k}` : undefined} strokeLinecap="round" />
				</svg>
			);
		case 'arrow': {
			const [x0, y0] = [l.von[0] * W, l.von[1] * H];
			const [cx, cy] = [l.kurve[0] * W, l.kurve[1] * H];
			const [x1, y1] = [l.nach[0] * W, l.nach[1] * H];
			const ang = Math.atan2(y1 - cy, x1 - cx);
			const hl = l.breite * 3.2 * k;
			const head = [ang + 2.6, ang - 2.6].map((a) => `${x1 + hl * Math.cos(a)} ${y1 + hl * Math.sin(a)}`);
			const d = `M ${x0} ${y0} Q ${cx} ${cy} ${x1} ${y1} M ${head[0]} L ${x1} ${y1} L ${head[1]}`;
			return (
				<svg width={W} height={H} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
					{l.kontur > 0 && <path d={d} fill="none" stroke={l.konturFarbe} strokeWidth={(l.breite + l.kontur * 2) * k} strokeLinecap="round" strokeLinejoin="round" />}
					<path d={d} fill="none" stroke={l.farbe} strokeWidth={l.breite * k} strokeLinecap="round" strokeLinejoin="round" />
				</svg>
			);
		}
		case 'grain':
			return <Grain staerke={l.staerke} frequenz={l.frequenz} id={`g${i}`} blend="overlay" />;
	}
};

/** Fine monochrome photographic grain (SVG turbulence) — texture against plastic-smooth surfaces. */
const Grain: React.FC<{ staerke: number; frequenz: number; id: string; blend: 'overlay' | 'multiply' }> = ({ staerke, frequenz, id, blend }) => (
	<AbsoluteFill style={{ mixBlendMode: blend, opacity: staerke, pointerEvents: 'none' }}>
		<svg width="100%" height="100%">
			<filter id={id}>
				<feTurbulence type="fractalNoise" baseFrequency={frequenz} numOctaves={2} seed={7} stitchTiles="stitch" />
				<feColorMatrix type="saturate" values="0" />
			</filter>
			<rect width="100%" height="100%" filter={`url(#${id})`} />
		</svg>
	</AbsoluteFill>
);

export const ThumbnailScene: React.FC<ThumbnailProps> = ({ hintergrund, ebenen }) => {
	const { width: W, height: H } = useVideoConfig();
	const k = W / BASE_W;
	return (
		<AbsoluteFill style={{ background: hintergrund, overflow: 'hidden' }}>
			{ebenen.map((l, i) => (
				<LayerView key={i} l={l} W={W} H={H} k={k} i={i} />
			))}
		</AbsoluteFill>
	);
};
