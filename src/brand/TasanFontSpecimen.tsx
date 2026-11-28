import React from 'react';
import { AbsoluteFill } from 'remotion';
import { loadFont as michroma } from '@remotion/google-fonts/Michroma';
import { loadFont as syncopate } from '@remotion/google-fonts/Syncopate';
import { loadFont as unbounded } from '@remotion/google-fonts/Unbounded';
import { loadFont as krona } from '@remotion/google-fonts/KronaOne';
import { loadFont as zetta } from '@remotion/google-fonts/LexendZetta';
import { loadFont as exa } from '@remotion/google-fonts/LexendExa';
import { loadFont as outfit } from '@remotion/google-fonts/Outfit';
import { loadFont as jost } from '@remotion/google-fonts/Jost';
import { loadFont as urbanist } from '@remotion/google-fonts/Urbanist';
import { loadFont as sora } from '@remotion/google-fonts/Sora';
import { loadFont as manrope } from '@remotion/google-fonts/Manrope';
import { loadFont as grotesk } from '@remotion/google-fonts/SpaceGrotesk';
import { loadFont as syne } from '@remotion/google-fonts/Syne';
import { loadFont as instrSans } from '@remotion/google-fonts/InstrumentSans';
import { loadFont as montserrat } from '@remotion/google-fonts/Montserrat';
import { loadFont as redhat } from '@remotion/google-fonts/RedHatDisplay';
import { loadFont as hanken } from '@remotion/google-fonts/HankenGrotesk';
import { loadFont as figtree } from '@remotion/google-fonts/Figtree';
import { loadFont as questrial } from '@remotion/google-fonts/Questrial';
import { loadFont as tenor } from '@remotion/google-fonts/TenorSans';
import { loadFont as instrSerif } from '@remotion/google-fonts/InstrumentSerif';
import { loadFont as cormorant } from '@remotion/google-fonts/CormorantGaramond';

/** Typography research sheet (internal, not a deliverable): candidate families for the TASAN wordmark. */
const F = [
	['Michroma', 400, michroma('normal', { weights: ['400'] })],
	['Syncopate', 700, syncopate('normal', { weights: ['700'] })],
	['Unbounded', 500, unbounded('normal', { weights: ['500'] })],
	['Krona One', 400, krona('normal', { weights: ['400'] })],
	['Lexend Zetta', 500, zetta('normal', { weights: ['500'] })],
	['Lexend Exa', 500, exa('normal', { weights: ['500'] })],
	['Outfit', 500, outfit('normal', { weights: ['500'] })],
	['Jost', 500, jost('normal', { weights: ['500'] })],
	['Urbanist', 600, urbanist('normal', { weights: ['600'] })],
	['Sora', 600, sora('normal', { weights: ['600'] })],
	['Manrope', 700, manrope('normal', { weights: ['700'] })],
	['Space Grotesk', 600, grotesk('normal', { weights: ['600'] })],
	['Syne', 700, syne('normal', { weights: ['700'] })],
	['Instrument Sans', 600, instrSans('normal', { weights: ['600'] })],
	['Montserrat', 600, montserrat('normal', { weights: ['600'] })],
	['Red Hat Display', 700, redhat('normal', { weights: ['700'] })],
	['Hanken Grotesk', 600, hanken('normal', { weights: ['600'] })],
	['Figtree', 600, figtree('normal', { weights: ['600'] })],
	['Questrial', 400, questrial('normal', { weights: ['400'] })],
	['Tenor Sans', 400, tenor('normal', { weights: ['400'] })],
	['Instrument Serif', 400, instrSerif('normal', { weights: ['400'] })],
	['Cormorant Garamond', 600, cormorant('normal', { weights: ['600'] })],
] as const;

export const TasanFontSpecimen: React.FC = () => (
	<AbsoluteFill style={{ background: '#0e1216', color: '#f3f1ea', padding: 30, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, fontFamily: 'Helvetica, Arial, sans-serif' }}>
		{F.map(([name, w]) => (
			<div key={name} style={{ borderTop: '1px solid #333', paddingTop: 6 }}>
				<div style={{ fontSize: 15, opacity: 0.6 }}>{name} {w}</div>
				<div style={{ fontFamily: `"${name}"`, fontWeight: w, fontSize: 70, letterSpacing: '0.04em', lineHeight: 1.15 }}>TASAN</div>
				<div style={{ fontFamily: `"${name}"`, fontWeight: w, fontSize: 70, lineHeight: 1.0, opacity: 0.9 }}>tasan</div>
			</div>
		))}
	</AbsoluteFill>
);
