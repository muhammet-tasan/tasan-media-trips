// Preview only (V2): overlay variant over the ACTUAL footage of the user's timeline (draft 1124, segments 9 + 10 =
// 00:00:35:11 - 00:00:39:24) with its sound effect. Footage and sfx come from a --public-dir (never committed).
import React from 'react';
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, staticFile } from 'remotion';
import { ParkingStartV2A } from './ParkingStartV2A';
import { ParkingStartV2B } from './ParkingStartV2B';
import { PARKING_PREVIEW_DURATION, PARKING_PREVIEW_SEG10, PARKING_PREVIEW_SEG9 } from './ParkingStartPreview';

export const ParkingStartPreviewV2: React.FC<{ variant: 'a' | 'b' }> = ({ variant }) => (
	<AbsoluteFill style={{ background: '#000' }}>
		<Sequence from={0} durationInFrames={PARKING_PREVIEW_SEG9}>
			<OffthreadVideo src={staticFile('seg9.mp4')} muted />
		</Sequence>
		<Sequence from={PARKING_PREVIEW_SEG9} durationInFrames={PARKING_PREVIEW_SEG10}>
			<OffthreadVideo src={staticFile('seg10.mp4')} muted />
		</Sequence>
		{variant === 'a' ? <ParkingStartV2A /> : <ParkingStartV2B />}
		<Audio src={staticFile(`parking-start-v2${variant}-sfx.wav`)} />
	</AbsoluteFill>
);

export { PARKING_PREVIEW_DURATION };
