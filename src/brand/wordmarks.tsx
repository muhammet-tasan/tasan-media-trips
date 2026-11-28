import React from 'react';
import { loadFont as michroma } from '@remotion/google-fonts/Michroma';
import { loadFont as syncopate } from '@remotion/google-fonts/Syncopate';
import { loadFont as zetta } from '@remotion/google-fonts/LexendZetta';
import { loadFont as unbounded } from '@remotion/google-fonts/Unbounded';
import { loadFont as tenor } from '@remotion/google-fonts/TenorSans';

/**
 * TASAN wordmark study (static, no animation). Six genuinely different directions, all LOW and horizontal
 * (word width : cap height roughly 5-7 : 1), drawn as closed letter bodies so they also work as plain flat logos.
 * Every mark lives in its own unit space (w x h); `node` draws it with any fill and an optional offset, so the glass
 * renderer can build highlight/shade crescents from shifted copies.
 */
michroma('normal', { weights: ['400'] });
syncopate('normal', { weights: ['700'] });
zetta('normal', { weights: ['500'] });
unbounded('normal', { weights: ['500'] });
tenor('normal', { weights: ['400'] });

export type MarkNodeProps = { fill: string; dx?: number; dy?: number };
export type Mark = {
	id: string;
	name: string;
	font: string;
	note: string;
	w: number;
	h: number;
	node: React.FC<MarkNodeProps>;
};

const text = (family: string, weight: number, fs: number, baseline: number, w: number, str: string): React.FC<MarkNodeProps> => ({ fill, dx = 0, dy = 0 }) => (
	<text x={dx} y={baseline + dy} fontFamily={`"${family}"`} fontWeight={weight} fontSize={fs} textLength={w} lengthAdjust="spacing" fill={fill}>
		{str}
	</text>
);

// ---- custom drawn geometric mark: closed bodies, flat terminals, A without crossbar (flat apex) and a dot -------------
const G = {
	T: 'M0 0H90V22H56V100H34V22H0Z',
	A: 'M0 100L34 0H66L100 100H76L50 28L24 100Z',
	S: 'M52.1 17.2A23.5 19.75 0 1 0 34 50A23.5 19.75 0 1 1 16 82.6',
	N: 'M0 100V0H24L58 64V0H82V100H58L24 36V100Z',
};
const GAP = 22;
const X = { T: 0, A1: 90 + GAP - 6, S: 0, A2: 0, N: 0 };
X.S = X.A1 + 100 + GAP - 4; // S bbox starts at x=0 in its own frame, 68 wide
X.A2 = X.S + 68 + GAP - 4;
X.N = X.A2 + 100 + GAP - 4;
const CUSTOM_W = X.N + 82;
const Custom: React.FC<MarkNodeProps> = ({ fill, dx = 0, dy = 0 }) => (
	<g transform={`translate(${dx} ${dy})`}>
		<path d={G.T} fill={fill} transform={`translate(${X.T} 0)`} />
		<path d={G.A} fill={fill} transform={`translate(${X.A1} 0)`} />
		<circle cx={X.A1 + 50} cy={77} r={7.5} fill={fill} />
		<path d={G.S} fill="none" stroke={fill} strokeWidth={21} transform={`translate(${X.S} 0)`} />
		<path d={G.A} fill={fill} transform={`translate(${X.A2} 0)`} />
		<circle cx={X.A2 + 50} cy={77} r={7.5} fill={fill} />
		<path d={G.N} fill={fill} transform={`translate(${X.N} 0)`} />
	</g>
);

export const MARKS: Mark[] = [
	{ id: '1', name: 'Horizon', font: 'Michroma', note: 'weit, leicht, technisch-geometrisch', w: 700, h: 100, node: text('Michroma', 400, 140, 100, 700, 'TASAN') },
	{ id: '2', name: 'Monolith', font: 'Syncopate Bold', note: 'weit, schwer, plakativ-ruhig', w: 640, h: 100, node: text('Syncopate', 700, 145, 100, 640, 'TASAN') },
	{ id: '3', name: 'Atmosphäre', font: 'Lexend Zetta', note: 'sehr weit, luftig, Swiss-Minimal', w: 690, h: 100, node: text('Lexend Zetta', 500, 142, 100, 690, 'TASAN') },
	{ id: '4', name: 'tasan', font: 'Unbounded (klein)', note: 'Kleinschreibung, niedrig, weich-markant', w: 590, h: 124, node: text('Unbounded', 500, 160, 112, 590, 'tasan') },
	{ id: '5', name: 'Signatur', font: 'Eigene Zeichnung', note: 'geschlossene Körper, A ohne Balken mit Punkt', w: CUSTOM_W, h: 100, node: Custom },
	{ id: '6', name: 'Cinema', font: 'Tenor Sans', note: 'humanistisch, edel gesperrt, Titel-Anmutung', w: 640, h: 100, node: text('Tenor Sans', 400, 144, 100, 640, 'TASAN') },
];
