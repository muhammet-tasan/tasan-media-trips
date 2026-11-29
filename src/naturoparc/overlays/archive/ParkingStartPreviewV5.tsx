// Preview only (V5): the overlay over the ACTUAL footage (draft 1124, timeline segment 9 = 00:00:35:11 - 00:00:37:12,
// DJI_20260906202219_0004_D 2.27 s + 2.03 s) with sound. Footage and sfx come from a --public-dir (never committed).
import React from 'react';
import { AbsoluteFill, Audio, OffthreadVideo, staticFile } from 'remotion';
import { ParkingStartV5 } from './ParkingStartV5';

export const PARKING_V5_PREVIEW_DURATION = 61; // exactly segment 9 (2.03 s)

export const ParkingStartPreviewV5: React.FC = () => (
	<AbsoluteFill style={{ background: '#000' }}>
		<OffthreadVideo src={staticFile('seg9.mp4')} muted />
		<ParkingStartV5 />
		<Audio src={staticFile('parking-start-v5-sfx.wav')} />
	</AbsoluteFill>
);
