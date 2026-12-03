// NaturOparC effects (stage S8): thin wrappers around the generic config renderer. Content lives in effects.json.
//   NaturoparcFx        one effect, transparent (final export after the user's approval):
//     npx remotion render src/naturoparc/overlays/index.ts NaturoparcFx out.mov --props='{"id":"fx02"}' --config=remotion.alpha.config.ts --scale=2
//   NaturoparcFxReview  all effects in video order over the real footage (720p, review only):
//     python3 scripts/playful/fx_batch.py naturoparc all   (sfx, proxies, reel.json, render, single previews)
import React from 'react';
import { CalculateMetadataFunction, staticFile } from 'remotion';
import { EffectReview, ReviewData, reviewDuration } from '../../components/playful/EffectReview';
import { PlayfulEffect, PlayfulScene } from '../../components/playful/PlayfulScene';
import { ParkingStartV6 } from './ParkingStartV6';
import config from './effects.json';

type Entry = PlayfulEffect & { kind: string; component?: string; elements?: PlayfulEffect['elements'] };
const EFFECTS = (config.effects as unknown as Entry[]).map((e) => ({ ...e, elements: e.elements ?? [] }));
const APPROVED: Record<string, React.FC> = { NaturoparcParkingStartV6: ParkingStartV6 };

export const findEffect = (id: string) => EFFECTS.find((e) => e.id === id);

export const renderNaturoparcEffect = (id: string) => {
	const e = findEffect(id);
	if (!e) return null;
	if (e.component && APPROVED[e.component]) {
		const Comp = APPROVED[e.component];
		return <Comp />;
	}
	return <PlayfulScene effect={e} />;
};

export const NaturoparcFx: React.FC<{ id: string }> = ({ id }) => <>{renderNaturoparcEffect(id)}</>;

export const fxMetadata: CalculateMetadataFunction<{ id: string }> = ({ props }) => ({ durationInFrames: findEffect(props.id)?.duration ?? 30 });

type ReviewProps = { data: ReviewData | null };
export const NaturoparcFxReview: React.FC<ReviewProps> = ({ data }) => <EffectReview data={data} renderEffect={renderNaturoparcEffect} />;

export const reviewMetadata: CalculateMetadataFunction<ReviewProps> = async () => {
	let data: ReviewData | null = null;
	try {
		const res = await fetch(staticFile('reel.json'));
		if (res.ok) data = (await res.json()) as ReviewData;
	} catch {
		data = null;
	}
	return { durationInFrames: reviewDuration(data), props: { data } };
};
