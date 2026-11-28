import React from 'react';
import { AbsoluteFill, OffthreadVideo, Sequence, staticFile } from 'remotion';
import { TasanLogo, type TasanLogoVariant } from './TasanLogo';

/**
 * Preview-only compositions for judging the logo concepts over real footage.
 * Footage proxies live in public/_brandtest/ (gitignored, local only — they contain family footage).
 * `real` = pass the footage as `backdrop` so the glass shows real magnified/frosted footage.
 */
export type PreviewBg = 'bright' | 'dark' | 'busy';
const bgSrc = (bg: PreviewBg) => staticFile(`_brandtest/${bg}.mp4`);
const Footage: React.FC<{ bg: PreviewBg }> = ({ bg }) => (
	<OffthreadVideo src={bgSrc(bg)} muted style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
);

export const PREVIEW_DURATION = 120; // logo starts at frame 12 (after a "hook"), watermark rests for the remainder

export const TasanLogoPreview: React.FC<{ variant: TasanLogoVariant; bg: PreviewBg; real: boolean }> = ({ variant, bg, real }) => (
	<AbsoluteFill style={{ background: '#000' }}>
		<Footage bg={bg} />
		<TasanLogoAt variant={variant} real={real} bg={bg} />
	</AbsoluteFill>
);

const TasanLogoAt: React.FC<{ variant: TasanLogoVariant; real: boolean; bg: PreviewBg }> = ({ variant, real, bg }) => {
	return (
		<Sequence from={12} durationInFrames={PREVIEW_DURATION - 12} layout="none">
			<TasanLogo variant={variant} backdrop={real ? <Footage bg={bg} /> : undefined} />
		</Sequence>
	);
};

/** 3 x 3 matrix: columns = concepts, rows = footage (bright / dark / busy). Each cell is a scaled 1920x1080 scene. */
export const TasanLogoMatrix: React.FC<{ real: boolean }> = ({ real }) => {
	const variants: TasanLogoVariant[] = ['frost', 'etch', 'lens'];
	const bgs: PreviewBg[] = ['bright', 'dark', 'busy'];
	return (
		<AbsoluteFill style={{ background: '#111' }}>
			{bgs.map((bg, r) =>
				variants.map((v, c) => (
					<div key={`${bg}-${v}`} style={{ position: 'absolute', left: c * 640, top: r * 360, width: 640, height: 360, overflow: 'hidden' }}>
						<div style={{ width: 1920, height: 1080, transform: 'scale(0.3333333)', transformOrigin: '0 0', position: 'relative' }}>
							<TasanLogoPreview variant={v} bg={bg} real={real} />
						</div>
					</div>
				)),
			)}
		</AbsoluteFill>
	);
};
