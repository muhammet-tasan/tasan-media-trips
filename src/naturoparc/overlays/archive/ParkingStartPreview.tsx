// Preview only: the overlay on top of the ACTUAL footage of the user's timeline (draft 1124, segments 9 + 10 =
// 00:00:35:11 - 00:00:39:24, DJI_20260906202219_0004_D 2.27 s + 12.53 s) with the sound effect. Footage comes from
// proxies in a --public-dir (never committed).
import React from 'react';
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, staticFile } from 'remotion';
import { ParkingStart } from './ParkingStart';

export const PARKING_PREVIEW_SEG9 = 61; // 2.03 s = 00:00:35:11 - 00:00:37:12
export const PARKING_PREVIEW_SEG10 = 72; // 2.4 s = 00:00:37:12 - 00:00:39:24
export const PARKING_PREVIEW_DURATION = PARKING_PREVIEW_SEG9 + PARKING_PREVIEW_SEG10;

export const ParkingStartPreview: React.FC = () => (
	<AbsoluteFill style={{ background: '#000' }}>
		<Sequence from={0} durationInFrames={PARKING_PREVIEW_SEG9}>
			<OffthreadVideo src={staticFile('seg9.mp4')} muted />
		</Sequence>
		<Sequence from={PARKING_PREVIEW_SEG9} durationInFrames={PARKING_PREVIEW_SEG10}>
			<OffthreadVideo src={staticFile('seg10.mp4')} muted />
		</Sequence>
		<ParkingStart />
		<Audio src={staticFile('sfx.wav')} />
	</AbsoluteFill>
);
