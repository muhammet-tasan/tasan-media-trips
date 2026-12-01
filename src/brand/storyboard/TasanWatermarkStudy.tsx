import React from 'react';
import { AbsoluteFill, Img, OffthreadVideo, staticFile, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { Checkerboard, PLATE, WM } from '../styleframes/TasanStyleframe';

/**
 * TASAN watermark — static target state for the later flight (study, not approved).
 * The original wordmark (same file as the approved styleframe), top left, no background, no animation.
 * All sizes are RELATIVE (fractions of frame width / height; shadow in px of a 1920 frame), so the same props work at
 * 720p, 1080p and 4K. `watermarkRect()` is the single source of the target geometry for the later flight.
 *   Baseline      = first study (plain image)
 *   A · Signature = clear white, optically slightly bolder (alpha dilation of the original raster), very soft shadow
 *   B · Frosted   = same, with a very subtle silver-white vertical shading (satin, no gloss)
 */

export const watermarkSchema = z.object({
	variante: z.enum(['Baseline', 'A · Signature', 'B · Frosted']).describe('Gestaltungsvariante'),
	breite: z.number().min(0.02).max(0.15).step(0.0025).describe('Wasserzeichenbreite (Anteil der Bildbreite)'),
	deckkraft: z.number().min(0.2).max(1).step(0.01).describe('Deckkraft'),
	randX: z.number().min(0).max(0.08).step(0.0025).describe('Horizontaler Randabstand (Anteil der Bildbreite)'),
	randY: z.number().min(0).max(0.08).step(0.0025).describe('Vertikaler Randabstand (Anteil der Bildhöhe)'),
	strichstaerke: z.number().min(0).max(1).step(0.05).describe('Optische Strichstärke (A/B; 1 = Striche ca. +40 %)'),
	schatten: z.number().min(0).max(1).step(0.05).describe('Schattenintensität (A/B; weicher Trennschatten)'),
	hintergrund: z.enum(['natur-video', 'natur', 'hell', 'dunkel', 'transparenz']).describe('Vorschauhintergrund (nicht Teil des Designs)'),
});
export type WatermarkProps = z.infer<typeof watermarkSchema>;
export const WATERMARK_FRAMES = 150;

/** target rectangle of the watermark in pixels for a frame of the given size */
export const watermarkRect = (width: number, height: number, p: Pick<WatermarkProps, 'breite' | 'randX' | 'randY'>) => {
	const w = p.breite * width;
	return { left: p.randX * width, top: p.randY * height, width: w, height: w * (WM.hLetters / WM.w) };
};

const WORDMARK = 'brand/wordmark-original/tasan-wordmark.png';
const STROKE = 20; // stroke thickness of the original letters in source px

// single letters of the original wordmark (source px of the Kling frame; wordmark file starts at 445/362)
const LETTERS: { id: string; x: number; y: number; w: number; h: number }[] = [
	{ id: 'T', x: 445, y: 362, w: 138, h: 131 },
	{ id: 'A1', x: 654, y: 363, w: 159, h: 131 },
	{ id: 'S', x: 891, y: 362, w: 137, h: 132 },
	{ id: 'A2', x: 1102, y: 363, w: 159, h: 131 },
	{ id: 'N', x: 1336, y: 363, w: 134, h: 130 },
];
/** horizontal centres of the letters relative to the S centre (source px) — for animations of single letters */
export const WM_LETTER_CX = LETTERS.map((l) => l.x + l.w / 2 - (891 + 137 / 2));

/**
 * the watermark artwork (no preview background) — reusable by the flight.
 * Optional `letterDx` (source px per letter T, A1, S, A2, N) moves single letters (arrival animation); without it the
 * artwork is rendered exactly as approved. `uid` keeps SVG ids unique when two instances overlap (cross-fades).
 */
export const TasanWatermark: React.FC<Omit<WatermarkProps, 'hintergrund'> & { letterDx?: number[]; uid?: string }> = (p) => {
	const u = p.uid ?? '';
	const { width, height } = useVideoConfig();
	const r = watermarkRect(width, height, p);
	if (p.variante === 'Baseline') {
		return <Img src={staticFile(WORDMARK)} style={{ position: 'absolute', ...r, opacity: p.deckkraft }} />;
	}
	const sc = r.width / WM.w; // source px -> screen px
	const k = width / 1920;
	const dilate = 0.2 * STROKE * p.strichstaerke; // per side: +40 % stroke at 1
	const shBlur = (1.4 * k) / sc; // soft separation shadow, ~1.4 px at 1080p
	const shDy = (0.9 * k) / sc;
	const extra = p.letterDx ? Math.ceil(Math.max(0, ...p.letterDx.map(Math.abs))) : 0;
	const P = Math.ceil(4 * shBlur + dilate + 4) + extra;
	const frosted = p.variante === 'B · Frosted';
	return (
		<svg
			style={{ position: 'absolute', left: r.left - P * sc, top: r.top - P * sc, width: (WM.w + 2 * P) * sc, height: (WM.hLetters + 2 * P) * sc, opacity: p.deckkraft, overflow: 'visible' }}
			viewBox={`${-P} ${-P} ${WM.w + 2 * P} ${WM.hLetters + 2 * P}`}
		>
			<defs>
				<filter id={`wm-bold${u}`} x="-5%" y="-20%" width="110%" height="140%">
					<feMorphology operator="dilate" radius={Math.max(0.001, dilate)} />
				</filter>
				<mask id={`wm-shape${u}`} maskUnits="userSpaceOnUse" x={-P} y={-P} width={WM.w + 2 * P} height={WM.hLetters + 2 * P}>
					{p.letterDx ? (
						LETTERS.map((l, i) => (
							<image key={l.id} href={staticFile(`brand/wordmark-original/letters/${l.id}.png`)} x={l.x - 445 + p.letterDx![i]} y={l.y - 362} width={l.w} height={l.h} filter={dilate > 0.01 ? `url(#wm-bold${u})` : undefined} />
						))
					) : (
						<image href={staticFile(WORDMARK)} width={WM.w} height={WM.hLetters} filter={dilate > 0.01 ? `url(#wm-bold${u})` : undefined} />
					)}
				</mask>
				<filter id={`wm-shadow${u}`} x="-10%" y="-60%" width="120%" height="220%">
					<feGaussianBlur stdDeviation={shBlur} />
				</filter>
				<linearGradient id={`wm-frost${u}`} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#ffffff" />
					<stop offset="0.5" stopColor="#eef1f4" />
					<stop offset="1" stopColor="#c9d1d9" />
				</linearGradient>
			</defs>
			{p.schatten > 0 && (
				<g filter={`url(#wm-shadow${u})`} opacity={0.75 * p.schatten} transform={`translate(0 ${shDy})`}>
					<rect x={-P} y={-P} width={WM.w + 2 * P} height={WM.hLetters + 2 * P} fill="#05080a" mask={`url(#wm-shape${u})`} />
				</g>
			)}
			<rect x={-P} y={-P} width={WM.w + 2 * P} height={WM.hLetters + 2 * P} fill={frosted ? `url(#wm-frost${u})` : '#fbfcfd'} mask={`url(#wm-shape${u})`} />
		</svg>
	);
};

export const TasanWatermarkStudy: React.FC<WatermarkProps> = ({ hintergrund, ...p }) => {
	const { width, height } = useVideoConfig();
	return (
		<AbsoluteFill style={{ backgroundColor: '#000' }}>
			{/* preview background — not part of the design */}
			{hintergrund === 'transparenz' ? (
				<Checkerboard />
			) : hintergrund === 'natur-video' ? (
				<OffthreadVideo src={staticFile('_brandtest/busy.mp4')} muted style={{ width, height, objectFit: 'cover' }} />
			) : (
				<Img src={staticFile(PLATE[hintergrund])} style={{ width, height, objectFit: 'cover' }} />
			)}
			<TasanWatermark {...p} />
		</AbsoluteFill>
	);
};
