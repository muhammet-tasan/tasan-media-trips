import React from 'react';
import { AbsoluteFill, Img, OffthreadVideo, staticFile, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { Checkerboard, PLATE, WM } from '../styleframes/TasanStyleframe';

/**
 * TASAN watermark — static target state for the later flight (study, not approved).
 * The original wordmark (same file as the approved styleframe), top left, no background, no effects.
 * All values are RELATIVE (fractions of frame width / height), so the same props work at 720p, 1080p and 4K.
 * `watermarkRect()` is the single source of the target geometry and can be reused by the flight animation.
 */

export const watermarkSchema = z.object({
	breite: z.number().min(0.02).max(0.15).step(0.0025).describe('Wasserzeichenbreite (Anteil der Bildbreite)'),
	deckkraft: z.number().min(0.2).max(1).step(0.01).describe('Deckkraft'),
	randX: z.number().min(0).max(0.08).step(0.0025).describe('Horizontaler Randabstand (Anteil der Bildbreite)'),
	randY: z.number().min(0).max(0.08).step(0.0025).describe('Vertikaler Randabstand (Anteil der Bildhöhe)'),
	hintergrund: z.enum(['natur-video', 'natur', 'hell', 'dunkel', 'transparenz']).describe('Vorschauhintergrund (nicht Teil des Designs)'),
});
export type WatermarkProps = z.infer<typeof watermarkSchema>;
export const WATERMARK_FRAMES = 150;

/** target rectangle of the watermark in pixels for a frame of the given size */
export const watermarkRect = (width: number, height: number, p: Pick<WatermarkProps, 'breite' | 'randX' | 'randY'>) => {
	const w = p.breite * width;
	return { left: p.randX * width, top: p.randY * height, width: w, height: w * (WM.hLetters / WM.w) };
};

export const TasanWatermarkStudy: React.FC<WatermarkProps> = (p) => {
	const { width, height } = useVideoConfig();
	const r = watermarkRect(width, height, p);
	return (
		<AbsoluteFill style={{ backgroundColor: '#000' }}>
			{/* preview background — not part of the design */}
			{p.hintergrund === 'transparenz' ? (
				<Checkerboard />
			) : p.hintergrund === 'natur-video' ? (
				<OffthreadVideo src={staticFile('_brandtest/busy.mp4')} muted style={{ width, height, objectFit: 'cover' }} />
			) : (
				<Img src={staticFile(PLATE[p.hintergrund])} style={{ width, height, objectFit: 'cover' }} />
			)}
			{/* the watermark */}
			<Img src={staticFile('brand/wordmark-original/tasan-wordmark.png')} style={{ position: 'absolute', ...r, opacity: p.deckkraft }} />
		</AbsoluteFill>
	);
};
