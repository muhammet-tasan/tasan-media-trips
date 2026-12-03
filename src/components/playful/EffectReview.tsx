// Review reel for a batch of playful effects (review tool, never exported for the video): every effect in video order,
// numbered, over its real footage context (720p proxies) with its sound, the planned voice-over as text and a timing bar.
// Labels sit OUTSIDE the picture so they never cover the effect. Data comes from reel.json in the --public-dir, written
// by scripts/playful/fx_batch.py; the effect itself is drawn by `renderEffect` (PlayfulScene or an approved component).
import React from 'react';
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { PLAYFUL_FONT } from './PlayfulPhrase';
import { PLAYFUL } from './tokens';

export type ReviewClip = { src: string; at: number; from: number; dur: number };
export type ReviewBlock = {
	num: string;
	id: string;
	label: string;
	sub: string;
	note?: string;
	duration: number;
	card: number;
	clips: ReviewClip[];
	/** original-sound level of the footage in this block (default 0.55; 1 = judge the original sound, e.g. a child's voice) */
	clipVolume?: number;
	effectAt: number;
	effectDur: number;
	hasVisual: boolean;
	sfx?: string | null;
	vo: { text: string; at: number; dur: number }[];
};
export type ReviewData = { title: string; blocks: ReviewBlock[] };

export const REVIEW_W = 1280;
export const REVIEW_H = 720;
const BOX = { x: 107, y: 10, w: 1066, h: 600 };
const C = PLAYFUL.color;

const Block: React.FC<{ b: ReviewBlock; renderEffect: (id: string) => React.ReactNode }> = ({ b, renderEffect }) => {
	const f = useCurrentFrame();
	const ctx = b.duration - b.card;
	const t = Math.max(0, f - b.card);
	const vo = b.vo.find((v) => f >= v.at && f < v.at + v.dur);
	return (
		<AbsoluteFill style={{ background: '#101512', fontFamily: PLAYFUL_FONT }}>
			<div style={{ position: 'absolute', left: BOX.x, top: BOX.y, width: BOX.w, height: BOX.h, overflow: 'hidden', background: '#000' }}>
				{b.clips.map((c, i) => (
					<Sequence key={i} from={c.at} durationInFrames={c.dur}>
						<OffthreadVideo src={staticFile(c.src)} startFrom={c.from} volume={b.clipVolume ?? 0.55} style={{ width: BOX.w, height: BOX.h }} />
					</Sequence>
				))}
				{b.hasVisual ? (
					<Sequence from={b.effectAt} durationInFrames={b.effectDur}>
						<div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `scale(${BOX.w / 1920})`, transformOrigin: '0 0' }}>{renderEffect(b.id)}</div>
					</Sequence>
				) : null}
				{f < b.card ? (
					<AbsoluteFill style={{ background: '#101512', justifyContent: 'center', alignItems: 'center', color: C.ivory }}>
						<div style={{ fontSize: 96, fontWeight: 700, color: C.orange }}>{b.num}</div>
						<div style={{ fontSize: 34, fontWeight: 600, marginTop: 8 }}>{b.label}</div>
					</AbsoluteFill>
				) : null}
			</div>
			{b.sfx ? (
				<Sequence from={b.effectAt}>
					<Audio src={staticFile(b.sfx)} />
				</Sequence>
			) : null}
			{/* timing bar: footage context, effect range in orange, playhead */}
			<div style={{ position: 'absolute', left: BOX.x, top: BOX.y + BOX.h + 6, width: BOX.w, height: 6, background: '#2a332e', borderRadius: 3 }}>
				<div style={{ position: 'absolute', left: (BOX.w * (b.effectAt - b.card)) / ctx, width: (BOX.w * b.effectDur) / ctx, height: 6, background: C.orange, borderRadius: 3 }} />
				<div style={{ position: 'absolute', left: (BOX.w * t) / ctx - 1, top: -4, width: 3, height: 14, background: C.ivory }} />
			</div>
			<div style={{ position: 'absolute', left: BOX.x, top: BOX.y + BOX.h + 18, width: BOX.w, color: C.ivory, fontSize: 21, fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden' }}>
				<span style={{ color: C.orange }}>{b.num}</span> · {b.label} <span style={{ fontWeight: 500, opacity: 0.75 }}>· {b.sub}</span>
			</div>
			<div style={{ position: 'absolute', left: BOX.x, top: BOX.y + BOX.h + 46, width: BOX.w, color: vo ? '#cfe8d8' : '#8f9a94', fontSize: 19, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden' }}>
				{vo ? `VO (geplant, noch nicht aufgenommen): ${vo.text}` : b.note ?? ''}
			</div>
		</AbsoluteFill>
	);
};

export const EffectReview: React.FC<{ data: ReviewData | null; renderEffect: (id: string) => React.ReactNode }> = ({ data, renderEffect }) => {
	if (!data || data.blocks.length === 0) {
		return <AbsoluteFill style={{ background: '#101512', color: '#fff', justifyContent: 'center', alignItems: 'center', fontSize: 28 }}>reel.json fehlt: python3 scripts/playful/fx_batch.py &lt;slug&gt; all</AbsoluteFill>;
	}
	let at = 0;
	return (
		<AbsoluteFill>
			{data.blocks.map((b) => {
				const from = at;
				at += b.duration;
				return (
					<Sequence key={b.id} from={from} durationInFrames={b.duration}>
						<Block b={b} renderEffect={renderEffect} />
					</Sequence>
				);
			})}
		</AbsoluteFill>
	);
};

export const reviewDuration = (data: ReviewData | null) => Math.max(30, (data?.blocks ?? []).reduce((s, b) => s + b.duration, 0));
