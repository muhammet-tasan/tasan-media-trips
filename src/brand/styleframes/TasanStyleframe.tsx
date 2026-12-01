import React from 'react';
import { AbsoluteFill, Img, staticFile, useVideoConfig } from 'remotion';
import { z } from 'zod';

/**
 * TASAN brand intro — phase 2 STYLEFRAME (static, no animation).
 * Shows the ORIGINAL wordmark of TasanBrandIntro (letters lifted pixel-identically from the Kling intro,
 * scripts/brand/extract-intro-letters.py -> public/brand/wordmark-original/) centred, identical in every variant:
 *   A  transparent background (wordmark only)
 *   B  very subtle, softly fading darkening behind the wordmark
 *   C  black, generous and completely soft falloff into transparency
 * The preview background (footage still or checkerboard) is a separate layer and never part of the design.
 * The darkening is one full-frame radial gradient that reaches 0 before its own edge -> no rectangle, nothing clipped.
 */

export const styleframeSchema = z.object({
	variante: z.enum(['A', 'B', 'C']).describe('Variante: A transparent · B dezent · C schwarz'),
	hintergrund: z.enum(['hell', 'dunkel', 'natur', 'transparenz']).describe('Vorschauhintergrund (nicht Teil des Designs)'),
	logoGroesse: z.number().min(0.15).max(0.8).step(0.01).describe('Logogrösse (Anteil der Bildbreite)'),
	intensitaet: z.number().min(0).max(1).step(0.01).describe('Hintergrundintensität (Deckkraft im Zentrum)'),
	ausdehnung: z.number().min(0.6).max(2.5).step(0.05).describe('Hintergrundausdehnung (relativ zur Logobreite)'),
	weichheit: z.number().min(0.1).max(1).step(0.01).describe('Weichheit des Übergangs (Anteil des Radius im Verlauf)'),
	unterlinie: z.boolean().describe('Unterlinie des Originals anzeigen'),
});
export type StyleframeProps = z.infer<typeof styleframeSchema>;

export const PLATE: Record<Exclude<StyleframeProps['hintergrund'], 'transparenz'>, string> = {
	hell: '_brandtest/bright.jpg',
	dunkel: '_brandtest/dark.jpg',
	natur: '_brandtest/busy.jpg',
};
// source size of the wordmark files (px); the original sits at 1025 px width in a 1920 px frame
export const WM = { w: 1025, hLine: 237, hLetters: 132 };

/** alpha profile: constant core, then smootherstep down to exactly 0 (zero slope at both ends -> no visible edge) */
export const falloffStops = (intensity: number, softness: number) => {
	const core = 1 - softness;
	const stops: string[] = [];
	const N = 28;
	for (let i = 0; i <= N; i++) {
		const t = i / N;
		const s = t <= core ? 0 : (t - core) / Math.max(1e-6, 1 - core);
		const smooth = s * s * s * (s * (s * 6 - 15) + 10);
		const a = intensity * (1 - smooth);
		stops.push(`rgba(2,4,8,${a.toFixed(4)}) ${(t * 100).toFixed(2)}%`);
	}
	return stops.join(', ');
};

export const Checkerboard: React.FC = () => (
	<AbsoluteFill
		style={{
			backgroundColor: '#cfcfcf',
			backgroundImage: 'conic-gradient(#9d9d9d 25%, transparent 0 50%, #9d9d9d 0 75%, transparent 0)',
			backgroundSize: '48px 48px',
		}}
	/>
);

export const TasanStyleframe: React.FC<StyleframeProps> = ({ variante, hintergrund, logoGroesse, intensitaet, ausdehnung, weichheit, unterlinie }) => {
	const { width, height } = useVideoConfig();
	const k = width / 1920; // resolution independence: all sizes relative to a 1920 px frame
	const logoW = logoGroesse * width;
	const logoH = logoW * ((unterlinie ? WM.hLine : WM.hLetters) / WM.w);
	const cx = width / 2;
	const cy = height / 2;

	// darkening: B and C differ only by their default values; A has none
	const showDark = variante !== 'A' && intensitaet > 0;
	const rx = ausdehnung * logoW * 0.62;
	const ry = ausdehnung * logoW * 0.3;

	return (
		<>
			<AbsoluteFill style={{ backgroundColor: '#000' }}>
				{/* preview background — not part of the design */}
				{hintergrund === 'transparenz' ? <Checkerboard /> : <Img src={staticFile(PLATE[hintergrund])} style={{ width, height, objectFit: 'cover' }} />}
			
				{/* design layer */}
				{showDark && <AbsoluteFill style={{ background: `radial-gradient(ellipse ${rx}px ${ry}px at ${cx}px ${cy}px, ${falloffStops(intensitaet, weichheit)})` }} />}
				<Img
					src={staticFile(`brand/wordmark-original/${unterlinie ? 'tasan-wordmark-line' : 'tasan-wordmark'}.png`)}
					style={{ position: 'absolute', left: cx - logoW / 2, top: cy - logoH / 2, width: logoW, height: logoH }}
				/>
				<div style={{ position: 'absolute', left: 24 * k, bottom: 18 * k, fontFamily: 'sans-serif', fontSize: 22 * k, color: 'rgba(255,255,255,0.85)', textShadow: '0 1px 3px rgba(0,0,0,0.8)' }}>
					Styleframe {variante} · {hintergrund}
				</div>
			</AbsoluteFill>
		</>
	);
};

