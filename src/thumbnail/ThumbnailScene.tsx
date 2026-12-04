import React from 'react';
import { AbsoluteFill, Img, staticFile, useVideoConfig } from 'remotion';
import { loadFont as loadFraunces } from '@remotion/google-fonts/Fraunces';
import { loadFont as loadInterTight } from '@remotion/google-fonts/InterTight';
import { loadFont as loadDMMono } from '@remotion/google-fonts/DMMono';
import type { Layer, PhotoLayer, ThumbnailProps } from './schema';

/**
 * TASAN thumbnail scene renderer: draws a free stack of layers (photo, fill, text, ring, line, grain).
 * No template — each video's layouts live in src/<slug>/thumbnails.json. Base canvas 3840x2160;
 * everything scales with the composition width, so a 1280x720 still renders identical proportions.
 * Deliberately absent: glow, outlines, stroke text, drop shadows, generated imagery (standards §18).
 */
const BASE_W = 3840;
const sub = { subsets: ['latin', 'latin-ext'] as ('latin' | 'latin-ext')[] };
const fraunces = loadFraunces('normal', { weights: ['400', '600', '700', '900'], ...sub }).fontFamily;
loadFraunces('italic', { weights: ['400', '600', '700', '900'], ...sub });
const interTight = loadInterTight('normal', { weights: ['400', '500', '600', '700', '800', '900'], ...sub }).fontFamily;
const dmMono = loadDMMono('normal', { weights: ['400', '500'], ...sub }).fontFamily;
export const FONTS = { serif: fraunces, sans: interTight, mono: dmMono } as const;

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
			}}
		>
			<Img
				src={staticFile(l.src)}
				style={{
					position: 'absolute', left: g.left, top: g.top, width: g.dw, height: g.dh, maxWidth: 'none',
					transform: l.spiegeln ? 'scaleX(-1)' : undefined,
					filter: `brightness(${gr.helligkeit}) contrast(${gr.kontrast}) saturate(${gr.saettigung})`,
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
		case 'fill':
			return (
				<div style={{ position: 'absolute', left: l.x * W, top: l.y * H, width: l.w * W, height: l.h * H, background: l.farbe, opacity: l.deckkraft }}>
					{l.papier && <Grain staerke={0.12} frequenz={0.55} id={`p${i}`} blend="multiply" />}
				</div>
			);
		case 'text':
			return (
				<div
					style={{
						position: 'absolute', left: l.x * W, top: l.y * H, width: l.w * W, textAlign: l.ausrichtung,
						fontFamily: FONTS[l.schrift], fontWeight: l.gewicht, fontStyle: l.kursiv ? 'italic' : 'normal',
						fontSize: l.groesse * k, lineHeight: l.zeilenhoehe, letterSpacing: `${l.laufweite}em`,
						textTransform: l.versal ? 'uppercase' : 'none', color: l.farbe,
						textShadow: l.schatten > 0 ? `0 ${6 * k}px ${48 * k}px rgba(0,0,0,${l.schatten})` : undefined,
						fontVariationSettings: l.schrift === 'serif' ? '"opsz" 144, "SOFT" 30' : undefined,
					}}
				>
					{renderText(l.text, l.akzentFarbe)}
				</div>
			);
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
