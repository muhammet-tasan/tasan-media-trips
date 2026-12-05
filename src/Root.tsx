import React from 'react';
import { Composition, Folder, Still } from 'remotion';
import { MulhouseRouteCheck } from './mulhouse-automobile-museum/MulhouseRouteCheck';
import { MulhouseTripScore, MULHOUSE_TRIP_SCORE_DURATION } from './mulhouse-automobile-museum/MulhouseTripScore';
import { NaturoparcRouteCheck, NaturoparcRouteCheckNoPlate, NaturoparcRouteCheckEditorial, NATUROPARC_ROUTE_CHECK_CONFIG } from './naturoparc/NaturoparcRouteCheck';
import { routeCheckTimeline } from './route-check/RouteCheck';
import { ReviewCheckNaturoparcCompositions } from './naturoparc/ReviewCheckNaturoparc';
import { ThumbnailCompositions } from './thumbnail/ThumbnailCompositions';
import { TasanBrandIntro, INTRO_DURATION } from './brand/TasanBrandIntro';
import { TasanBrandIntroV2, INTRO_V2_FRAMES } from './brand/TasanBrandIntroV2';
import { TasanStyleframe, styleframeSchema } from './brand/styleframes/TasanStyleframe';
import { TasanStoryboard, storyboardSchema, STORYBOARD_FRAMES } from './brand/storyboard/TasanStoryboard';
import { TasanCinematicFormation, formationSchema, FORMATION_FRAMES } from './brand/storyboard/TasanCinematicFormation';
import { TasanWatermarkStudy, watermarkSchema, WATERMARK_FRAMES } from './brand/storyboard/TasanWatermarkStudy';
import { TasanLogo, TasanWatermark, TASAN_LOGO_DURATION } from './brand/TasanLogo';
import { TasanLogoPreview, TasanLogoMatrix, TasanLogoV2Preview, TasanLogoCompare, PREVIEW_DURATION } from './brand/TasanLogoPreview';
import { TasanCrystal3D, CRY_DURATION } from './brand/TasanCrystal3D';
import { TasanCrystal5, CRY5_DURATION } from './brand/TasanCrystalV5';
import { TasanMotionStudy, STUDY_DURATION } from './brand/motion/TasanMotionStudy';
import { TasanCrystal6 } from './brand/motion/TasanCrystalV6';
import { StudyLinienzug, StudyFokus, StudyKinetik, STUDY_FRAMES } from './brand/studies/RevealStudies';
import { ElementsLayer } from './brand/motion/TasanMotionElements';
import { TL as MOTION_TL } from './brand/motion/choreo';
import { TasanSignatureLogo, TasanSignatureWatermark, SIG_DURATION } from './brand/TasanSignatureLogo';
import { TasanSignatureStill, TasanSignaturePreview, SIG_PREVIEW_DURATION } from './brand/TasanSignaturePreview';
import { TasanWordmarkMatrix } from './brand/TasanWordmarkMatrix';
import { TasanFontSpecimen } from './brand/TasanFontSpecimen';
import { TasanLogoFrostV2, TasanWatermarkV2, TASAN_V2_DURATION } from './brand/TasanLogoFrostV2';

export const Root: React.FC = () => {
	return (
		<>
			<Composition
				id="MulhouseTest"
				component={MulhouseTest}
				durationInFrames={150}
				fps={30}
				width={1920}
				height={1080}
			/>
			<Composition
				id="MulhouseRouteCheck"
				component={MulhouseRouteCheck}
				durationInFrames={480}
				fps={30}
				width={1920}
				height={1080}
			/>
			<Composition
				id="NaturoparcRouteCheck"
				component={NaturoparcRouteCheck}
				defaultProps={{ holdSeconds: 2 }}
				calculateMetadata={({ props }) => ({
					durationInFrames: routeCheckTimeline(NATUROPARC_ROUTE_CHECK_CONFIG, props.holdSeconds).duration,
				})}
				durationInFrames={672}
				fps={30}
				width={1920}
				height={1080}
			/>
			<Composition
				id="NaturoparcRouteCheckNoPlate"
				component={NaturoparcRouteCheckNoPlate}
				defaultProps={{ holdSeconds: 2 }}
				calculateMetadata={({ props }) => ({
					durationInFrames: routeCheckTimeline(NATUROPARC_ROUTE_CHECK_CONFIG, props.holdSeconds).duration,
				})}
				durationInFrames={672}
				fps={30}
				width={1920}
				height={1080}
			/>
			<Composition
				id="NaturoparcRouteCheckEditorial"
				component={NaturoparcRouteCheckEditorial}
				defaultProps={{ holdSeconds: 2 }}
				calculateMetadata={({ props }) => ({
					durationInFrames: routeCheckTimeline(NATUROPARC_ROUTE_CHECK_CONFIG, props.holdSeconds).duration,
				})}
				durationInFrames={672}
				fps={30}
				width={1920}
				height={1080}
			/>
			{/* TASAN Review Check (ENTWURF v1, not approved): generic src/review-check/, content src/naturoparc/review-check.json */}
			<ReviewCheckNaturoparcCompositions />
			{/* YouTube thumbnails (S13): layered stills per video from src/<slug>/thumbnails.json, export scripts/thumbnail/export.py */}
			<ThumbnailCompositions />
			<Composition
				id="MulhouseTripScore"
				component={MulhouseTripScore}
				durationInFrames={MULHOUSE_TRIP_SCORE_DURATION}
				fps={30}
				width={1920}
				height={1080}
			/>
			{/* New TASAN logo (animated wordmark -> corner watermark). Transparent comps have no background. */}
			<Composition id="TasanLogo" component={TasanLogo} durationInFrames={TASAN_LOGO_DURATION} fps={30} width={1920} height={1080} defaultProps={{ variant: 'frost' as const }} />
			<Composition id="TasanWatermark" component={TasanWatermark} durationInFrames={1} fps={30} width={1920} height={1080} defaultProps={{ variant: 'frost' as const }} />
			<Composition id="TasanLogoPreview" component={TasanLogoPreview} durationInFrames={PREVIEW_DURATION} fps={30} width={1920} height={1080} defaultProps={{ variant: 'frost' as const, bg: 'busy' as const, real: true }} />
			<Composition id="TasanLogoMatrix" component={TasanLogoMatrix} durationInFrames={PREVIEW_DURATION} fps={30} width={1920} height={1080} defaultProps={{ real: true }} />
			{/* Frost V2 (iteration; V1 = TasanLogo variant frost stays as reference) */}
			<Composition id="TasanLogoFrostV2" component={TasanLogoFrostV2} durationInFrames={TASAN_V2_DURATION} fps={30} width={1920} height={1080} />
			<Composition id="TasanWatermarkV2" component={TasanWatermarkV2} durationInFrames={1} fps={30} width={1920} height={1080} />
			<Composition id="TasanLogoV2Preview" component={TasanLogoV2Preview} durationInFrames={PREVIEW_DURATION} fps={30} width={1920} height={1080} defaultProps={{ bg: 'busy' as const, real: true, sound: 'A' as const }} />
			<Composition id="TasanLogoCompare" component={TasanLogoCompare} durationInFrames={PREVIEW_DURATION} fps={30} width={1920} height={1080} defaultProps={{ bgTop: 'bright' as const, bgBottom: 'dark' as const }} />
			{/* Signatur logo (layered SVG glass, split-A choreography) */}
			{/* Signatur crystal 3D (Three.js): render twice (mode black / white) and matte with scripts/brand/matte-from-bw.py */}
			<Composition id="TasanCrystal3D" component={TasanCrystal3D} durationInFrames={CRY_DURATION} fps={30} width={1920} height={1080} defaultProps={{ mode: 'black' as const }} />
			<Composition id="TasanCrystal5" component={TasanCrystal5} durationInFrames={CRY5_DURATION} fps={30} width={1920} height={1080} defaultProps={{ mode: 'black' as const, look: 'a' }} />
			{/* Brand motion studies (flat, low-res, shared choreography in src/brand/motion/choreo.ts) */}
			<Composition id="TasanMotionStudyRoute" component={TasanMotionStudy} durationInFrames={STUDY_DURATION} fps={30} width={1920} height={1080} defaultProps={{ concept: 'route' as const, plate: 'busy', label: true }} />
			<Composition id="TasanMotionStudyDepth" component={TasanMotionStudy} durationInFrames={STUDY_DURATION} fps={30} width={1920} height={1080} defaultProps={{ concept: 'depth' as const, plate: 'busy', label: true }} />
			{/* TASAN reveal studies 2D (A Linienzug / B Fokus / C Kinetik) - compare in Studio */}
			<Composition id="TasanStudie-A-Linienzug" component={StudyLinienzug} durationInFrames={STUDY_FRAMES} fps={30} width={1920} height={1080} defaultProps={{ plate: 'busy' }} />
			<Composition id="TasanStudie-B-Fokus" component={StudyFokus} durationInFrames={STUDY_FRAMES} fps={30} width={1920} height={1080} defaultProps={{ plate: 'busy' }} />
			<Composition id="TasanStudie-C-Kinetik" component={StudyKinetik} durationInFrames={STUDY_FRAMES} fps={30} width={1920} height={1080} defaultProps={{ plate: 'busy' }} />
			<Composition id="TasanCrystal6" component={TasanCrystal6} durationInFrames={MOTION_TL.total} fps={30} width={1920} height={1080} defaultProps={{ mode: 'black' as const, pass: 'all' as const, off: 0 }} />
			<Composition id="TasanMotionLayerBack" component={ElementsLayer} durationInFrames={MOTION_TL.total} fps={30} width={1920} height={1080} defaultProps={{ concept: 'route' as const, layer: 'back' as const }} />
			<Composition id="TasanMotionLayerFront" component={ElementsLayer} durationInFrames={MOTION_TL.total} fps={30} width={1920} height={1080} defaultProps={{ concept: 'route' as const, layer: 'front' as const }} />
			<Composition id="TasanSignatureLogo" component={TasanSignatureLogo} durationInFrames={SIG_DURATION} fps={30} width={1920} height={1080} />
			<Composition id="TasanSignatureWatermark" component={TasanSignatureWatermark} durationInFrames={1} fps={30} width={1920} height={1080} />
			<Composition id="TasanSignatureStill" component={TasanSignatureStill} durationInFrames={SIG_DURATION} fps={30} width={1920} height={1080} defaultProps={{ bg: 'bright' as const }} />
			<Composition id="TasanSignaturePreview" component={TasanSignaturePreview} durationInFrames={SIG_PREVIEW_DURATION} fps={30} width={1920} height={1080} defaultProps={{ bg: 'busy' as const, sound: 'A' }} />
			<Composition id="TasanWordmarkMatrix" component={TasanWordmarkMatrix} durationInFrames={1} fps={30} width={3900} height={2170} />
			<Composition id="TasanFontSpecimen" component={TasanFontSpecimen} durationInFrames={1} fps={30} width={2000} height={1500} />
			<Composition
				id="TasanBrandIntro"
				component={TasanBrandIntro}
				durationInFrames={INTRO_DURATION}
				fps={30}
				width={3840}
				height={2160}
			/>
			{/* TasanBrandIntro V2: original Kling build + soft radial black, choreographed flight, corner symbol (not approved) */}
			<Composition id="TasanBrandIntroV2" component={TasanBrandIntroV2} durationInFrames={INTRO_V2_FRAMES} fps={30} width={1920} height={1080} defaultProps={{ plate: 'busy' }} />
			{/* TASAN brand intro, phase 2: static styleframes (original wordmark, background variants A/B/C) - not approved */}
			<Folder name="TASAN-Styleframes">
				<Still id="TasanStyleframe-A-Transparent" component={TasanStyleframe} schema={styleframeSchema} width={1920} height={1080} defaultProps={{ variante: 'A', hintergrund: 'natur', logoGroesse: 0.53, unterlinie: true, intensitaet: 0, ausdehnung: 1, weichheit: 0.8 }} />
				<Still id="TasanStyleframe-B-Dezent" component={TasanStyleframe} schema={styleframeSchema} width={1920} height={1080} defaultProps={{"variante":"B" as const,"hintergrund":"natur" as const,"logoGroesse":0.32,"unterlinie":false,"intensitaet":0.37,"ausdehnung":1.65,"weichheit":0.88}} />
				<Still id="TasanStyleframe-C-Schwarz" component={TasanStyleframe} schema={styleframeSchema} width={1920} height={1080} defaultProps={{ variante: 'C', hintergrund: 'natur', logoGroesse: 0.53, unterlinie: true, intensitaet: 0.95, ausdehnung: 1.55, weichheit: 0.7 }} />
			</Folder>
			{/* TASAN brand intro, phase 3: storyboard (discrete key states, A = original baseline, B = route) - not approved */}
			<Folder name="TASAN-Storyboard">
				<Composition id="TasanStoryboard" component={TasanStoryboard} schema={storyboardSchema} durationInFrames={STORYBOARD_FRAMES} fps={30} width={1920} height={1080} defaultProps={{"fassung":"B · Route" as const,"hintergrund":"natur" as const,"notizen":true,"originalTon":false}} />
				{/* motion study step 1: S → ASA only (isolated checkpoint) - not approved */}
				<Composition id="TasanCinematicFormation" component={TasanCinematicFormation} schema={formationSchema} durationInFrames={FORMATION_FRAMES} fps={30} width={1920} height={1080} defaultProps={{"fassung":"Motion Study" as const,"hintergrund":"hell" as const,"dauer":32,"versatzA2":5,"unschaerfe":1,"tiefe":1,"originalTon":true,"tnStart":75,"tnDauer":24,"tnVersatz":4,"tnTiefe":1,"sImpuls":8,"sDauer":24,"sBewegung":1,"sTiefe":1,"kamera":true,"kAnnaeherung":1,"kPerspektive":1,"kAuslauf":115,"licht":true,"lIntensitaet":1.5,"lFarbe":"neutral" as const,"lAkzent":1.5,"lAkzentFrame":108,"lAuslauf":24,"flug":true,"flugStart":115,"flugDauer":42,"ausholen":1,"bahn":0,"flugTiefe":0.7,"flugUnschaerfe":0.5,"ankunft":true,"ankSammeln":0.05,"ankUeberschwingen":0.6,"ankDauer":30,"ankVersatz":8,"tonspur":"Original verlängert" as const,"lautstaerke":1,"landeklang":"Keiner" as const,"landeLautstaerke":0.5,"abhoeren":"Komplettes Intro" as const,"ausblendenAb":4}} />
				{/* watermark target state for the flight (static study) - not approved */}
				<Composition id="TasanWatermarkStudy" component={TasanWatermarkStudy} schema={watermarkSchema} durationInFrames={WATERMARK_FRAMES} fps={30} width={1920} height={1080} defaultProps={{"variante":"A · Signature" as const,"breite":0.08,"deckkraft":1,"randX":0.02,"randY":0.03,"strichstaerke":0.35,"schatten":0.5,"hintergrund":"dunkel" as const}} />
			</Folder>
		</>
	);
};

const MulhouseTest: React.FC = () => {
	return (
		<div
			style={{
				width: '100%',
				height: '100%',
				backgroundColor: '#1a1a1a',
				display: 'flex',
				flexDirection: 'column',
				justifyContent: 'center',
				alignItems: 'center',
				color: '#ffffff',
				fontFamily: 'Arial, sans-serif',
				gap: '40px',
			}}
		>
			<div style={{ fontSize: '72px', fontWeight: 'bold' }}>
				TASAN MEDIA Trips
			</div>
			<div style={{ fontSize: '48px', color: '#cccccc' }}>
				Mulhouse Automobile Museum
			</div>
		</div>
	);
};
