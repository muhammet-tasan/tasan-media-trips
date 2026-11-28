import React from 'react';
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, staticFile } from 'remotion';
import { TasanLogo, type TasanLogoVariant } from './TasanLogo';
import { TasanLogoFrostV2 } from './TasanLogoFrostV2';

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

/** Frost V2 over footage; optional sonic logo (A/B) locked to the animation start. */
export const TasanLogoV2Preview: React.FC<{ bg: PreviewBg; real: boolean; sound: 'A' | 'B' | 'none' }> = ({ bg, real, sound }) => (
	<AbsoluteFill style={{ background: '#000' }}>
		<Footage bg={bg} />
		<Sequence from={12} durationInFrames={PREVIEW_DURATION - 12} layout="none">
			<TasanLogoFrostV2 backdrop={real ? <Footage bg={bg} /> : undefined} />
			{sound !== 'none' && <Audio src={staticFile(`brand/audio/logo/tasan-sonic-${sound}.wav`)} />}
		</Sequence>
	</AbsoluteFill>
);

const Tag: React.FC<{ text: string; left: number; top: number }> = ({ text, left, top }) => (
	<div style={{ position: 'absolute', left, top, fontFamily: 'Helvetica Neue, Arial, sans-serif', fontSize: 30, fontWeight: 600, letterSpacing: 2, color: '#fff', textShadow: '0 1px 6px rgba(0,0,0,0.8)' }}>{text}</div>
);

/** Direct comparison: V1 (left) vs V2 (right), two footage rows. Each cell is a 1920x1080 scene scaled to 960x540. */
export const TasanLogoCompare: React.FC<{ bgTop: PreviewBg; bgBottom: PreviewBg }> = ({ bgTop, bgBottom }) => {
	const rows: PreviewBg[] = [bgTop, bgBottom];
	return (
		<AbsoluteFill style={{ background: '#111' }}>
			{rows.map((bg, r) => (
				<React.Fragment key={r}>
					<div style={{ position: 'absolute', left: 0, top: r * 540, width: 960, height: 540, overflow: 'hidden' }}>
						<div style={{ width: 1920, height: 1080, transform: 'scale(0.5)', transformOrigin: '0 0', position: 'relative' }}>
							<TasanLogoPreview variant="frost" bg={bg} real />
						</div>
					</div>
					<div style={{ position: 'absolute', left: 960, top: r * 540, width: 960, height: 540, overflow: 'hidden' }}>
						<div style={{ width: 1920, height: 1080, transform: 'scale(0.5)', transformOrigin: '0 0', position: 'relative' }}>
							<TasanLogoV2Preview bg={bg} real sound="none" />
						</div>
					</div>
				</React.Fragment>
			))}
			<Tag text="FROST V1" left={20} top={1024} />
			<Tag text="FROST V2" left={980} top={1024} />
			<div style={{ position: 'absolute', left: 958, top: 0, width: 4, height: 1080, background: '#111' }} />
			<div style={{ position: 'absolute', left: 0, top: 538, width: 1920, height: 4, background: '#111' }} />
		</AbsoluteFill>
	);
};
