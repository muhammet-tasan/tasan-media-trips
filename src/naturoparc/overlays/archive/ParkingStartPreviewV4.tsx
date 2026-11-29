// Preview only (V4): the overlay over the ACTUAL footage (draft 1124, segments 9 + 10 = 00:00:35:11 - 00:00:39:24) with sound.
// Footage and sfx come from a --public-dir (never committed).
import React from 'react';
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, staticFile } from 'remotion';
import { ParkingStartV4 } from './ParkingStartV4';
import { PARKING_PREVIEW_SEG10, PARKING_PREVIEW_SEG9 } from './ParkingStartPreview';

export const ParkingStartPreviewV4: React.FC = () => (
	<AbsoluteFill style={{ background: '#000' }}>
		<Sequence from={0} durationInFrames={PARKING_PREVIEW_SEG9}>
			<OffthreadVideo src={staticFile('seg9.mp4')} muted />
		</Sequence>
		<Sequence from={PARKING_PREVIEW_SEG9} durationInFrames={PARKING_PREVIEW_SEG10}>
			<OffthreadVideo src={staticFile('seg10.mp4')} muted />
		</Sequence>
		<ParkingStartV4 />
		<Audio src={staticFile('parking-start-v4-sfx.wav')} />
	</AbsoluteFill>
);
