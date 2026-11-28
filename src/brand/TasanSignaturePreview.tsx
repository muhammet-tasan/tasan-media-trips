import React from 'react';
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile } from 'remotion';
import { TasanSignatureLogo } from './TasanSignatureLogo';

/** Preview-only: Signatur logo over footage (proxies in public/_brandtest/, local + gitignored). */
export type SigBg = 'bright' | 'dark' | 'busy';
export const SIG_PREVIEW_DURATION = 165;
export const SIG_START = 12; // logo starts after 0.4 s of plain footage

export const TasanSignatureStill: React.FC<{ bg: SigBg }> = ({ bg }) => (
	<AbsoluteFill>
		<Img src={staticFile(`_brandtest/${bg}.jpg`)} style={{ width: '100%', height: '100%' }} />
		<TasanSignatureLogo />
	</AbsoluteFill>
);

export const TasanSignaturePreview: React.FC<{ bg: SigBg; sound: string }> = ({ bg, sound }) => (
	<AbsoluteFill style={{ background: '#000' }}>
		<OffthreadVideo src={staticFile(`_brandtest/${bg}.mp4`)} muted style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
		<Sequence from={SIG_START} layout="none">
			<TasanSignatureLogo />
			{sound !== 'none' && <Audio src={staticFile(`brand/audio/logo/tasan-sig-${sound}.wav`)} />}
		</Sequence>
	</AbsoluteFill>
);
