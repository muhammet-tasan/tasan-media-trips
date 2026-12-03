// Separate Remotion entry for the NaturOparC playful overlays (kept apart from src/Root.tsx on purpose: other sessions
// edit the shared Root; merge these compositions into it at a joint closeout).
//   Approved: NaturoparcParkingStartV6 (TASAN Playful Documentary Style, PRODUCTION_STANDARDS §12).
//   npx remotion render src/naturoparc/overlays/index.ts NaturoparcParkingStartV6 out/naturoparc/overlays/final/<name>.mov --config=remotion.alpha.config.ts
//   Preview over the real footage: NaturoparcParkingStartV6Preview (needs --public-dir with seg9.mp4 + sfx wav, see the preview file).
// V1-V5 (archive/) are kept only as comparison renders and style history.
import React from 'react';
import { Composition } from 'remotion';
import { ParkingStartV6, PARKING_V6_DURATION } from './ParkingStartV6';
import { NaturoparcFx, NaturoparcFxReview, fxMetadata, reviewMetadata } from './Effects';
import { REVIEW_H, REVIEW_W } from '../../components/playful/EffectReview';
import { ParkingStartPreviewV6, PARKING_V6_PREVIEW_DURATION } from './ParkingStartPreviewV6';
import { ParkingStart, PARKING_START_DURATION } from './archive/ParkingStart';
import { ParkingStartPreview, PARKING_PREVIEW_DURATION } from './archive/ParkingStartPreview';
import { ParkingStartV2A, PARKING_V2A_DURATION } from './archive/ParkingStartV2A';
import { ParkingStartV2B, PARKING_V2B_DURATION } from './archive/ParkingStartV2B';
import { ParkingStartPreviewV2 } from './archive/ParkingStartPreviewV2';
import { ParkingStartV3A, PARKING_V3A_DURATION } from './archive/ParkingStartV3A';
import { ParkingStartV3B, PARKING_V3B_DURATION } from './archive/ParkingStartV3B';
import { ParkingStartPreviewV3 } from './archive/ParkingStartPreviewV3';
import { ParkingStartV4, PARKING_V4_DURATION } from './archive/ParkingStartV4';
import { ParkingStartPreviewV4 } from './archive/ParkingStartPreviewV4';
import { ParkingStartV5, PARKING_V5_DURATION } from './archive/ParkingStartV5';
import { ParkingStartPreviewV5, PARKING_V5_PREVIEW_DURATION } from './archive/ParkingStartPreviewV5';

const W = 1920;
const H = 1080;

export const OverlaysRoot: React.FC = () => (
	<>
		<Composition id="NaturoparcParkingStartV6" component={ParkingStartV6} durationInFrames={PARKING_V6_DURATION} fps={30} width={W} height={H} />
		<Composition id="NaturoparcParkingStartV6Preview" component={ParkingStartPreviewV6} durationInFrames={PARKING_V6_PREVIEW_DURATION} fps={30} width={W} height={H} />

		{/* S8 effects (config: effects.json, renderer: components/playful/PlayfulScene.tsx) */}
		<Composition id="NaturoparcFx" component={NaturoparcFx} calculateMetadata={fxMetadata} durationInFrames={60} fps={30} width={W} height={H} defaultProps={{ id: 'fx02' }} />
		<Composition id="NaturoparcFxReview" component={NaturoparcFxReview} calculateMetadata={reviewMetadata} durationInFrames={30} fps={30} width={REVIEW_W} height={REVIEW_H} defaultProps={{ data: null }} />

		{/* history (archive/): superseded comparison versions */}
		<Composition id="NaturoparcParkingStart" component={ParkingStart} durationInFrames={PARKING_START_DURATION} fps={30} width={W} height={H} />
		<Composition id="NaturoparcParkingStartPreview" component={ParkingStartPreview} durationInFrames={PARKING_PREVIEW_DURATION} fps={30} width={W} height={H} />
		<Composition id="NaturoparcParkingStartV2A" component={ParkingStartV2A} durationInFrames={PARKING_V2A_DURATION} fps={30} width={W} height={H} />
		<Composition id="NaturoparcParkingStartV2B" component={ParkingStartV2B} durationInFrames={PARKING_V2B_DURATION} fps={30} width={W} height={H} />
		<Composition id="NaturoparcParkingStartV2APreview" component={ParkingStartPreviewV2} durationInFrames={PARKING_PREVIEW_DURATION} fps={30} width={W} height={H} defaultProps={{ variant: 'a' as const }} />
		<Composition id="NaturoparcParkingStartV2BPreview" component={ParkingStartPreviewV2} durationInFrames={PARKING_PREVIEW_DURATION} fps={30} width={W} height={H} defaultProps={{ variant: 'b' as const }} />
		<Composition id="NaturoparcParkingStartV3A" component={ParkingStartV3A} durationInFrames={PARKING_V3A_DURATION} fps={30} width={W} height={H} />
		<Composition id="NaturoparcParkingStartV3B" component={ParkingStartV3B} durationInFrames={PARKING_V3B_DURATION} fps={30} width={W} height={H} />
		<Composition id="NaturoparcParkingStartV3APreview" component={ParkingStartPreviewV3} durationInFrames={PARKING_PREVIEW_DURATION} fps={30} width={W} height={H} defaultProps={{ variant: 'a' as const }} />
		<Composition id="NaturoparcParkingStartV3BPreview" component={ParkingStartPreviewV3} durationInFrames={PARKING_PREVIEW_DURATION} fps={30} width={W} height={H} defaultProps={{ variant: 'b' as const }} />
		<Composition id="NaturoparcParkingStartV4" component={ParkingStartV4} durationInFrames={PARKING_V4_DURATION} fps={30} width={W} height={H} />
		<Composition id="NaturoparcParkingStartV4Preview" component={ParkingStartPreviewV4} durationInFrames={PARKING_PREVIEW_DURATION} fps={30} width={W} height={H} />
		<Composition id="NaturoparcParkingStartV5" component={ParkingStartV5} durationInFrames={PARKING_V5_DURATION} fps={30} width={W} height={H} />
		<Composition id="NaturoparcParkingStartV5Preview" component={ParkingStartPreviewV5} durationInFrames={PARKING_V5_PREVIEW_DURATION} fps={30} width={W} height={H} />
	</>
);
