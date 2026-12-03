// Key phrase of the TASAN Playful Documentary Style (PRODUCTION_STANDARDS §12): Outfit 700, ivory with solid deep "extrude"
// shadow (edge on bright footage, no box), words rise in along the walking/reading direction, ONE accent character in
// orange lands last (small overshoot). Position/rotation via `style` (absolute left/top, transform).
import React from 'react';
import { loadFont } from '@remotion/google-fonts/Outfit';
import { CURVE, PLAYFUL, extrudeShadow, haloShadow, prog } from './tokens';

const outfit = loadFont('normal', { weights: ['600', '700'], subsets: ['latin', 'latin-ext'] });
export const PLAYFUL_FONT = outfit.fontFamily;

export const PlayfulPhrase: React.FC<{
	frame: number;
	words: { text: string; at: number }[];
	accent?: { text: string; at: number };
	exitFrom: number;
	size?: number;
	/** 'ivory' (default, approved) or 'deep' = Deep-Forest text with ivory halo, only on very light ground (§12.1 exception). */
	tone?: 'ivory' | 'deep';
	style?: React.CSSProperties;
}> = ({ frame, words, accent, exitFrom, size = PLAYFUL.type.size, tone = 'ivory', style }) => {
	const out = 1 - CURVE.exit(prog(frame, exitFrom, exitFrom + 8));
	const bang = accent ? CURVE.settle(prog(frame, accent.at, accent.at + 10)) : 0;
	return (
		<div
			style={{
				fontFamily: PLAYFUL_FONT,
				fontWeight: PLAYFUL.type.weight,
				fontSize: size,
				letterSpacing: PLAYFUL.type.tracking,
				lineHeight: 1,
				color: tone === 'deep' ? PLAYFUL.color.deep : PLAYFUL.color.ivory,
				textShadow: tone === 'deep' ? haloShadow() : extrudeShadow(),
				whiteSpace: 'nowrap',
				...style,
			}}
		>
			{words.map((w, i) => {
				const p = CURVE.enter(prog(frame, w.at, w.at + 12));
				return (
					<React.Fragment key={i}>
						{i > 0 ? <span style={{ display: 'inline-block', width: '0.2em' }} /> : null}
						<span style={{ display: 'inline-block', opacity: Math.min(1, p * 1.4) * out, transform: `translate(${(1 - p) * -36 + (1 - out) * 14}px, ${(1 - p) * 16}px)` }}>{w.text}</span>
					</React.Fragment>
				);
			})}
			{accent ? (
				<span
					style={{
						display: 'inline-block',
						color: PLAYFUL.color.orange,
						opacity: Math.min(1, bang * 1.5) * out,
						transform: `translate(${(1 - bang) * -14}px, ${(1 - bang) * -20}px) rotate(${(1 - bang) * -12}deg) scale(${0.7 + 0.3 * bang})`,
						transformOrigin: '50% 90%',
					}}
				>
					{accent.text}
				</span>
			) : null}
		</div>
	);
};
