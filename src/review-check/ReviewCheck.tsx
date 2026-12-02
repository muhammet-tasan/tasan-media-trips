import React from 'react';
import {
	AbsoluteFill, Audio, CalculateMetadataFunction, Easing, Img, OffthreadVideo, Sequence, getStaticFiles,
	interpolate, spring, staticFile, useCurrentFrame, useVideoConfig,
} from 'remotion';
import { loadFont as loadInter } from '@remotion/google-fonts/Inter';
import { loadFont as loadNewsreader } from '@remotion/google-fonts/Newsreader';
import type { Frage, ReviewCheckProps } from './schema';
import { Palette, paletteOf, reviewCheckTimeline } from './presets';

/**
 * TASAN Review Check — generic, configurable closing format (ENTWURF v2, not approved; v1 kept as preset).
 * Structure: Intro (format + destination + Google rating) → N sections (editorial headline / visitor question / insight
 * sentence, then one review as a visible piece of evidence over our own footage) → personal verdict.
 * Design 1920×1080 @ 30 fps, final export with --scale=2. Rules: docs/PRODUCTION_STANDARDS.md §13/§14;
 * content per video in src/<slug>/review-check.json.
 * Signature ideas: (1) voice logic — our voice in Inter, visitor voice in Newsreader serif; (2) "Fokuswechsel" —
 * the footage racks slightly out of focus when the review arrives and between sections (focus = attention).
 * Card layouts: `stil.kartenAufbau` 'redaktionell' (v2) or 'entwurf-v1' (reference, unchanged code path).
 */

const { fontFamily: INTER } = loadInter('normal', { weights: ['500', '600', '700', '800'], subsets: ['latin', 'latin-ext'] });
const { fontFamily: SERIF } = loadNewsreader('normal', { weights: ['400', '500'], subsets: ['latin', 'latin-ext'] });
const { fontFamily: SERIF_ITALIC } = loadNewsreader('italic', { weights: ['400'], subsets: ['latin', 'latin-ext'] });

const ENTER = Easing.bezier(0.22, 1, 0.36, 1);
const EXIT = Easing.bezier(0.4, 0, 0.9, 0.6);
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const ramp = (f: number, start: number, dur: number) => clamp01((f - start) / Math.max(1, dur));
const de = (n: number, digits = 0) => n.toLocaleString('de-DE', { minimumFractionDigits: digits, maximumFractionDigits: digits });

type Ctx = { p: ReviewCheckProps; pal: Palette; u: number; W: number; H: number; dur: (frames: number) => number };
const useCtx = (p: ReviewCheckProps): Ctx => {
	const { width: W, height: H } = useVideoConfig();
	const speed = p.timing.geschwindigkeit;
	return { p, pal: paletteOf(p.stil), u: H / 1080, W, H, dur: (frames) => Math.max(1, Math.round(frames / speed)) };
};

const fileExists = (name: string) => !!name && getStaticFiles().some((f) => f.name === name || f.name === name.replace(/\\/g, '/'));

// ---------------------------------------------------------------- background (own footage, graded, focus pull)
const Background: React.FC<{ ctx: Ctx; src: string; start: number; blur: number; blockFrames: number; warm?: boolean }> = ({ ctx, src, start, blur, blockFrames, warm }) => {
	const f = useCurrentFrame();
	const { fps } = useVideoConfig();
	const { p, pal, W, H } = ctx;
	const hg = p.hintergrund;
	// transparent = graphics only (current standard): no footage, no colour plate, no grade, no blur, no vignette
	if (hg.modus === 'transparent') return null;
	const push = hg.zoom + hg.bewegung * clamp01(f / Math.max(1, blockFrames));
	const filter = `brightness(${hg.helligkeit * (warm ? 1.03 : 1)}) saturate(${hg.saettigung}) ${warm ? 'sepia(0.12)' : ''} ${blur > 0.05 ? `blur(${blur * ctx.u}px)` : ''}`;
	// blur needs a little overscan so the soft edge never shows the canvas
	const scale = push * (1 + Math.min(0.06, blur * 0.004));
	const style: React.CSSProperties = { position: 'absolute', width: W, height: H, objectFit: 'cover', filter, scale: String(scale) };
	const ok = hg.modus !== 'farbe' && fileExists(src);
	return (
		<AbsoluteFill style={{ backgroundColor: pal.flaeche, overflow: 'hidden' }}>
			{ok && hg.modus === 'video' && /\.(mp4|mov|webm)$/i.test(src) ? (
				<OffthreadVideo src={staticFile(src)} muted trimBefore={Math.round(start * fps)} style={style} />
			) : ok ? (
				<Img src={staticFile(src)} style={style} />
			) : null}
			{!ok && hg.modus !== 'farbe' && p.entwurfsHinweis && (
				<div style={{ position: 'absolute', left: 24, bottom: 18, fontFamily: INTER, fontSize: 16, color: '#FF9A3C' }}>Hintergrund fehlt: {src || '—'} (python3 scripts/review-check/make-proxies.py &lt;slug&gt;)</div>
			)}
			{hg.vignette > 0 && (
				<AbsoluteFill style={{ background: `radial-gradient(ellipse 75% 70% at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,${0.6 * hg.vignette}) 100%)` }} />
			)}
		</AbsoluteFill>
	);
};

/** Legibility gradient behind text: from the question corner, never a box. */
const Shade: React.FC<{ ctx: Ctx; side: 'links' | 'rechts'; top?: boolean; amount: number }> = ({ ctx, side, top, amount }) => {
	const a = ctx.p.hintergrund.abdunklung * amount;
	if (a <= 0 || ctx.p.hintergrund.modus === 'transparent') return null; // full-frame effect: CapCut's job in overlays
	const v = top ? 'to bottom' : 'to top';
	const h = side === 'links' ? 'to right' : 'to left';
	return (
		<AbsoluteFill
			style={{
				background: `linear-gradient(${v}, rgba(6,12,9,${0.78 * a}) 0%, rgba(6,12,9,${0.38 * a}) 32%, rgba(6,12,9,0) 62%), linear-gradient(${h}, rgba(6,12,9,${0.42 * a}) 0%, rgba(6,12,9,0) 58%)`,
			}}
		/>
	);
};

// ---------------------------------------------------------------- small building blocks
const STAR_PATH = 'M12 1.6l3.09 6.26 6.91 1-5 4.87 1.18 6.88L12 17.36l-6.18 3.25L7 13.73 2 8.86l6.91-1z';

const hexA = (hex: string, a: number) => {
	const n = parseInt(hex.slice(1), 16);
	return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};
/** Mix a #RRGGBB colour towards white (t > 0) or black (t < 0). */
const shade = (hex: string, t: number) => {
	const n = parseInt(hex.slice(1), 16);
	const target = t > 0 ? 255 : 0;
	const m = (c: number) => Math.round(c + (target - c) * Math.abs(t));
	return `rgb(${m((n >> 16) & 255)},${m((n >> 8) & 255)},${m(n & 255)})`;
};

/** Plain stars (intro, Entwurf v1 card). */
export const Stars: React.FC<{ value: number; size: number; color: string; empty: string; appear?: (k: number) => number; gap?: number }> = ({ value, size, color, empty, appear, gap = 0.22 }) => (
	<div style={{ display: 'flex', gap: size * gap }}>
		{[0, 1, 2, 3, 4].map((k) => {
			const fill = clamp01(value - k);
			const a = appear ? appear(k) : 1;
			const id = `rc-star-${k}-${Math.round(value * 100)}-${size}`;
			return (
				<svg key={k} width={size} height={size} viewBox="0 0 24 24" style={{ opacity: a, scale: String(0.6 + 0.4 * a) }}>
					<defs>
						<clipPath id={id}><rect x="0" y="0" width={24 * fill} height="24" /></clipPath>
					</defs>
					<path d={STAR_PATH} fill={empty} />
					<path d={STAR_PATH} fill={color} clipPath={`url(#${id})`} />
				</svg>
			);
		})}
	</div>
);

/** Editorial stars (v2 card): gold with a soft vertical gradient and a fine darker edge; empty stars keep a clear outline. */
const GoldStars: React.FC<{ value: number; size: number; color: string; empty: number; appear?: (k: number) => number; gap: number }> = ({ value, size, color, empty, appear, gap }) => (
	<div style={{ display: 'flex', gap: size * gap }}>
		{[0, 1, 2, 3, 4].map((k) => {
			const fill = clamp01(value - k);
			const a = appear ? appear(k) : 1;
			const id = `rc-gstar-${k}-${Math.round(value * 100)}-${Math.round(size)}`;
			return (
				<svg key={k} width={size} height={size} viewBox="-1 -1 26 26" style={{ opacity: a, scale: String(0.55 + 0.45 * a), overflow: 'visible' }}>
					<defs>
						<linearGradient id={`${id}-g`} x1="0" y1="0" x2="0" y2="1">
							<stop offset="0" stopColor={shade(color, 0.32)} />
							<stop offset="1" stopColor={shade(color, -0.08)} />
						</linearGradient>
						<clipPath id={`${id}-c`}><rect x="-1" y="-1" width={26 * fill} height="26" /></clipPath>
					</defs>
					<path d={STAR_PATH} fill={hexA(color, 0.16 * empty)} stroke={hexA(color, empty)} strokeWidth={1.4} strokeLinejoin="round" />
					<path d={STAR_PATH} fill={`url(#${id}-g)`} stroke={shade(color, -0.28)} strokeWidth={0.9} strokeLinejoin="round" clipPath={`url(#${id}-c)`} />
				</svg>
			);
		})}
	</div>
);

const Kicker: React.FC<{ ctx: Ctx; text: string; f: number; at: number; align?: 'left' | 'right'; color?: string }> = ({ ctx, text, f, at, align = 'left', color }) => {
	const { u, pal, dur } = ctx;
	const r = ENTER(ramp(f, at, dur(12)));
	const line = ENTER(ramp(f, at, dur(16)));
	return (
		<div style={{ display: 'flex', alignItems: 'center', gap: 14 * u, flexDirection: align === 'right' ? 'row-reverse' : 'row', opacity: r }}>
			<div style={{ width: 46 * u * line, height: 3 * u, background: pal.akzent, borderRadius: 2 }} />
			<div style={{ fontFamily: INTER, fontWeight: 700, fontSize: 20 * u, letterSpacing: '0.22em', textTransform: 'uppercase', color: color ?? pal.text, translate: `0 ${(1 - r) * 8 * u}px` }}>{text}</div>
		</div>
	);
};

/** Entwurf v1 progress: strokes under the "02 / 05" kicker. */
const Progress: React.FC<{ ctx: Ctx; n: number; i: number; f: number; at: number; align: 'left' | 'right' }> = ({ ctx, n, i, f, at, align }) => {
	const { u, pal, dur } = ctx;
	return (
		<div style={{ display: 'flex', gap: 6 * u, flexDirection: align === 'right' ? 'row-reverse' : 'row' }}>
			{Array.from({ length: n }).map((_, k) => {
				const kk = align === 'right' ? n - 1 - k : k;
				const a = ENTER(ramp(f, at + kk * 2, dur(10)));
				const col = kk < i ? hexA(pal.text, 0.6) : kk === i ? pal.akzent : hexA(pal.text, 0.25);
				return <div key={k} style={{ width: 26 * u, height: 3 * u, borderRadius: 2, background: col, opacity: a }} />;
			})}
		</div>
	);
};

/** v2 progress: thin segments; finished ones solid, the current one fills with the section's running time. */
const Segments: React.FC<{ ctx: Ctx; n: number; i: number; f: number; at: number; len: number; align: 'left' | 'right' }> = ({ ctx, n, i, f, at, len, align }) => {
	const { u, pal, dur } = ctx;
	const run = clamp01((f - at) / Math.max(1, len - at));
	return (
		<div style={{ display: 'flex', gap: 7 * u, flexDirection: align === 'right' ? 'row-reverse' : 'row' }}>
			{Array.from({ length: n }).map((_, k) => {
				const kk = align === 'right' ? n - 1 - k : k;
				const a = ENTER(ramp(f, at + kk * 2, dur(10)));
				const fill = kk < i ? 1 : kk === i ? 0.12 + 0.88 * run : 0;
				return (
					<div key={k} style={{ width: 38 * u, height: 4 * u, borderRadius: 2 * u, background: hexA(pal.text, 0.34), opacity: a, overflow: 'hidden', boxShadow: `0 ${1 * u}px ${6 * u}px rgba(0,0,0,0.25)` }}>
						<div style={{ width: `${fill * 100}%`, height: '100%', background: kk === i ? pal.akzent : hexA(pal.text, 0.88), marginLeft: align === 'right' ? 'auto' : undefined }} />
					</div>
				);
			})}
		</div>
	);
};

/** Words rise in one by one (our voice: Inter). Motion blur follows the entry speed. */
const WordReveal: React.FC<{ ctx: Ctx; text: string; f: number; at: number; style: React.CSSProperties; align: 'left' | 'right' }> = ({ ctx, text, f, at, style, align }) => {
	const { p, u, dur } = ctx;
	const words = text.split(/\s+/).filter(Boolean);
	// inline words + text-wrap: balance → no single orphan word on the last line
	return (
		<div style={{ ...style, textAlign: align, textWrap: 'balance' } as React.CSSProperties}>
			{words.map((w, k) => {
				const r = ramp(f, at + k * p.timing.versatz, dur(14));
				const e = ENTER(r);
				const vel = r > 0 && r < 1 ? 1 - r : 0;
				return (
					<React.Fragment key={k}>
						<span style={{ display: 'inline-block', opacity: e, translate: `0 ${(1 - e) * p.timing.distanz * 0.45 * u}px`, filter: p.timing.bewegungsunschaerfe > 0 && vel > 0 ? `blur(${vel * 6 * p.timing.bewegungsunschaerfe * u}px)` : undefined }}>
							{w}
						</span>
						{k < words.length - 1 ? ' ' : null}
					</React.Fragment>
				);
			})}
		</div>
	);
};

/**
 * Reviewer name (privacy-aware, never invented). The surname is NEVER rendered: blurred modes draw a neutral mask of
 * the same length ("Xxxxxx"), so nothing can be recovered by de-blurring and the repo stores only the length.
 */
const ReviewerName: React.FC<{ q: Frage; mode: ReviewCheckProps['layout']['nameModus']; blur: number; u: number }> = ({ q, mode, blur, u }) => {
	if (mode === 'aus') return null;
	const first = q.autorVorname.trim();
	if (!first || mode === 'initialen') return <>{q.autor}</>;
	const mask = (len: number) => 'X' + 'x'.repeat(Math.max(0, len - 1));
	const soft = (text: string) => <span style={{ display: 'inline-block', filter: `blur(${blur * u}px)`, opacity: 0.9 }}>{text}</span>;
	const n = q.autorNachnameLaenge;
	const lastInitial = (q.autor.trim().split(/\s+/).slice(1).pop() ?? '').replace(/\.$/, '');
	if (mode === 'vorname-initial') return <>{first}{lastInitial ? ` ${lastInitial}.` : ''}</>;
	if (mode === 'weich') return <>{soft(mask(first.length))}{n > 0 ? <> {soft(mask(n))}</> : null}</>;
	return <>{first}{n > 0 ? <> {soft(mask(n))}</> : null}</>;
};

// ---------------------------------------------------------------- A · intro
const IntroBlock: React.FC<{ ctx: Ctx; len: number; ueb: number }> = ({ ctx, len, ueb }) => {
	const f = useCurrentFrame();
	const { p, pal, u, W, H, dur } = ctx;
	const c = p.inhalt;
	const fadeIn = ENTER(ramp(f, 0, 10));
	const exit = EXIT(ramp(f, len - dur(10), dur(14)));
	const blurOut = interpolate(f, [len, len + ueb], [0, 12], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
	// The rating itself is never counted up (intermediate values like "2,3" would misinform in a rating format);
	// the number settles in with its final value, only the stars fill and the review count rises.
	const starFill = c.bewertung * ENTER(ramp(f, 26, dur(26)));
	const numIn = ENTER(ramp(f, 22, dur(16)));
	const show = (at: number) => ENTER(ramp(f, at, dur(14)));
	const left = W * p.layout.safeArea;
	return (
		<AbsoluteFill style={{ opacity: fadeIn }}>
			<Background ctx={ctx} src={c.introHintergrund} start={c.introHintergrundStart} blur={Math.max(blurOut, 2.5 * exit)} blockFrames={len + ueb} />
			<Shade ctx={ctx} side="links" amount={1.15} />
			<AbsoluteFill style={{ opacity: 1 - exit, translate: `0 ${-exit * p.timing.distanz * 0.4 * u}px` }}>
				<div style={{ position: 'absolute', left, bottom: H * p.layout.safeAreaUnten, display: 'flex', flexDirection: 'column', gap: 10 * u }}>
					<Kicker ctx={ctx} text={`TASAN · ${c.titel}`} f={f} at={4} />
					<div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 104 * u, letterSpacing: -2.5 * u, lineHeight: 1.02, color: pal.text, opacity: show(10), translate: `0 ${(1 - show(10)) * 30 * u}px`, marginTop: 10 * u }}>{c.ziel}</div>
					<div style={{ fontFamily: INTER, fontWeight: 500, fontSize: 28 * u, color: hexA(pal.text, 0.82), opacity: show(16) }}>{c.ort}</div>
					<div style={{ display: 'flex', alignItems: 'center', gap: 26 * u, marginTop: 26 * u, opacity: show(22) }}>
						<div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 112 * u, letterSpacing: -3 * u, lineHeight: 1, color: pal.text, fontVariantNumeric: 'tabular-nums', opacity: numIn, scale: String(1.06 - 0.06 * numIn), filter: numIn < 1 ? `blur(${(1 - numIn) * 6 * u}px)` : undefined }}>{de(c.bewertung, 1)}</div>
						<div style={{ display: 'flex', flexDirection: 'column', gap: 10 * u }}>
							<Stars value={starFill} size={40 * u} color={STARS_ON_FOOTAGE(pal)} empty={hexA(pal.text, 0.22)} />
							<div style={{ fontFamily: INTER, fontWeight: 600, fontSize: 26 * u, color: pal.text, opacity: show(34) }}>
								{de(Math.round(c.anzahlBewertungen * ENTER(ramp(f, 26, dur(30)))))} {c.quelle}
							</div>
						</div>
					</div>
					<div style={{ fontFamily: INTER, fontWeight: 500, fontSize: 19 * u, color: hexA(pal.text, 0.7), opacity: show(44), marginTop: 4 * u }}>{c.stand}</div>
				</div>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

/** On footage the paper-ink star colour is too dark; use the accent-warm star colour of the palette (light variant). */
const STARS_ON_FOOTAGE = (pal: Palette) => (pal.material === 'papier' ? '#E9A548' : pal.sterne);

/** Text above the review, by `inhalt.darstellung` (falls back to whatever is filled in). */
const headlineOf = (q: Frage, mode: ReviewCheckProps['inhalt']['darstellung']) =>
	mode === 'frage' ? q.frage || q.ueberschrift : mode === 'erkenntnis' ? q.erkenntnis || q.ueberschrift : q.ueberschrift || q.frage;

// ---------------------------------------------------------------- B · one section (headline/question + review)
const QuestionBlock: React.FC<{ ctx: Ctx; q: Frage; i: number; n: number; len: number; ueb: number; last: boolean }> = ({ ctx, q, i, n, len, ueb, last }) => {
	const f = useCurrentFrame();
	const { fps } = useVideoConfig();
	const { p, pal, u, W, H, dur } = ctx;
	const L = p.layout;
	const T = p.timing;
	const v1 = p.stil.kartenAufbau === 'entwurf-v1';
	const mode = p.inhalt.darstellung;
	const k = L.kartenSkalierung;
	const cardSide: 'links' | 'rechts' = q.kartenSeite !== 'auto' ? q.kartenSeite : L.kartenSeite === 'wechselnd' ? (i % 2 === 0 ? 'rechts' : 'links') : L.kartenSeite;
	const qSide: 'links' | 'rechts' = cardSide === 'rechts' ? 'links' : 'rechts';
	const align = qSide === 'links' ? 'left' : 'right';
	const sideSign = cardSide === 'rechts' ? 1 : -1;
	const big = L.variante === 'gross' || (L.variante === 'auto' && q.zitat.length <= 70);
	const cardW = W * (L.kartenBreite + (big ? 0 : 0.06)) * k;
	const quoteSize = L.zitatGroesse * (big ? 1 : 0.82) * u * k;
	const safeX = W * L.safeArea;

	// timeline (frames, local)
	const qIn = Math.round(ueb * 0.5);
	const cardIn = ueb + Math.round(T.frage * fps);
	const exitStart = len - dur(10);
	const fadeIn = ENTER(ramp(f, 0, ueb));
	const exit = EXIT(ramp(f, exitStart, dur(14)));
	const s = spring({ frame: (f - cardIn) * T.geschwindigkeit, fps, config: { damping: T.daempfung, stiffness: 140, mass: 1 } });
	const sPrev = spring({ frame: (f - 1 - cardIn) * T.geschwindigkeit, fps, config: { damping: T.daempfung, stiffness: 140, mass: 1 } });
	const vel = Math.abs(s - sPrev);
	const focus = ENTER(ramp(f, cardIn, dur(20)));
	const blurIn = interpolate(f, [0, ueb], [12, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
	const blurOut = last ? 0 : interpolate(f, [len, len + ueb], [0, 12], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
	const bgBlur = Math.max(blurIn, blurOut, p.hintergrund.unschaerfe * focus * (1 - exit * 0.5));
	const blockProg = clamp01(f / Math.max(1, len + ueb));

	// card material
	const tilt = pal.neigungAktiv ? p.stil.neigung * (i % 2 === 0 ? -1 : 1) : 0;
	const depth = T.tiefe;
	const cardX = sideSign * (1 - s) * T.distanz * 0.7 * u - sideSign * depth * 14 * u * blockProg + exit * sideSign * T.distanz * 0.8 * u;
	const cardY = (1 - s) * T.distanz * u + exit * T.distanz * 0.25 * u;
	const cardRot = tilt + sideSign * 3.2 * (1 - s);
	const cardScale = 1 + T.skalierung * (1 - s);
	const cardBlur = T.bewegungsunschaerfe * Math.min(6, vel * T.distanz * 0.28) + exit * 4 * T.bewegungsunschaerfe;
	const shadow = p.stil.schatten;
	const radius = pal.material === 'glas' ? Math.max(L.kartenRadius, 18) : L.kartenRadius;
	const paperV2: React.CSSProperties = {
		// warm paper with a barely visible top light, a long soft drop shadow and a tight contact shadow
		background: `linear-gradient(172deg, rgba(255,255,255,0.32) 0%, rgba(255,255,255,0) 38%), ${hexA(pal.karte, pal.kartenOpazitaet)}`,
		boxShadow: `0 ${34 * u}px ${80 * u}px rgba(0,0,0,${0.4 * shadow}), 0 ${10 * u}px ${22 * u}px rgba(0,0,0,${0.2 * shadow}), 0 ${2 * u}px ${3 * u}px rgba(0,0,0,${0.16 * shadow})`,
		border: pal.rahmen > 0 ? `${pal.rahmen * u}px solid ${pal.rahmenFarbe}` : undefined,
	};
	const cardBg: React.CSSProperties =
		pal.material === 'papier'
			? v1
				? { background: hexA(pal.karte, pal.kartenOpazitaet), boxShadow: `0 ${26 * u}px ${60 * u}px rgba(0,0,0,${0.42 * shadow}), 0 ${4 * u}px ${12 * u}px rgba(0,0,0,${0.22 * shadow})`, border: pal.rahmen > 0 ? `${pal.rahmen * u}px solid ${pal.rahmenFarbe}` : undefined }
				: paperV2
			: pal.material === 'glas'
				? { background: hexA(pal.karte, pal.kartenOpazitaet), backdropFilter: `blur(${22 * u}px) saturate(1.25)`, border: `${Math.max(1, pal.rahmen) * u}px solid ${pal.rahmenFarbe}`, boxShadow: `0 ${20 * u}px ${50 * u}px rgba(0,0,0,${0.3 * shadow})` }
				: {};
	const onFootage = pal.material !== 'papier';
	const quoteShadow = onFootage ? `0 ${2 * u}px ${14 * u}px rgba(0,0,0,0.55)` : undefined;
	const starsColor = pal.material === 'papier' ? p.stil.sterneFarbe : STARS_ON_FOOTAGE(pal);
	const starIn = (kk: number) => ENTER(ramp(f, cardIn + dur(8) + kk * T.versatz, dur(10)));
	const quoteIn = ENTER(ramp(f, cardIn + dur(6), dur(16)));
	const srcIn = ENTER(ramp(f, cardIn + dur(16), dur(14)));
	const labelIn = ENTER(ramp(f, cardIn + dur(12), dur(14)));
	const ta = L.textAusrichtung === 'zentriert' ? 'center' : 'left';
	const letterbox = pal.letterbox ? ENTER(ramp(f, cardIn - dur(4), dur(18))) * (1 - exit) : 0;

	const qBlockStyle: React.CSSProperties = {
		position: 'absolute',
		[qSide === 'links' ? 'left' : 'right']: safeX,
		...(L.fragePosition === 'unten' ? { bottom: H * L.safeAreaUnten } : { top: H * 0.16 }),
		width: W - 2 * safeX - cardW - W * 0.05,
		display: 'flex', flexDirection: 'column', alignItems: align === 'left' ? 'flex-start' : 'flex-end', gap: 16 * u,
		opacity: 1 - exit, translate: `0 ${-exit * T.distanz * 0.35 * u}px`, filter: exit > 0 ? `blur(${exit * 5 * T.bewegungsunschaerfe * u}px)` : undefined,
	};
	const headline = headlineOf(q, mode);
	const words = headline.split(/\s+/).length;
	const insightAt = qIn + 8 + words * T.versatz + dur(4);
	const srcLine = [p.inhalt.quelleKarte, q.autor, q.datum].filter(Boolean).join(' · ');
	const nn = (x: number) => String(x).padStart(2, '0');
	const kicker = mode === 'frage' ? `Besucherfrage ${nn(i + 1)} / ${nn(n)}` : `${nn(i + 1)} / ${nn(n)}`;
	const sentence = mode === 'erkenntnis';
	const label = L.kennzeichnungZeigen ? q.kennzeichnung.trim() : '';
	const qs = L.quelleGroesse * u * k;

	return (
		<AbsoluteFill style={{ opacity: fadeIn }}>
			<Background ctx={ctx} src={q.hintergrund} start={q.hintergrundStart} blur={bgBlur} blockFrames={len + ueb} />
			<Shade ctx={ctx} side={qSide} top={L.fragePosition === 'oben'} amount={1} />
			{pal.material === 'ohne' && (
				// no card: a soft, borderless darkening behind the quote keeps it legible on bright footage
				<AbsoluteFill style={{ opacity: focus * (1 - exit), background: `radial-gradient(ellipse ${cardW * 0.75}px ${H * 0.3}px at ${cardSide === 'rechts' ? W - safeX - cardW / 2 : safeX + cardW / 2}px ${H * L.kartenHoehe + H * 0.12}px, rgba(6,12,9,${0.55 * p.hintergrund.abdunklung}) 0%, rgba(6,12,9,0) 100%)` }} />
			)}
			{letterbox > 0 && (
				<>
					<div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: H * 0.075 * letterbox, background: '#000' }} />
					<div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: H * 0.075 * letterbox, background: '#000' }} />
				</>
			)}
			{/* headline / question = our voice (Inter) */}
			<div style={qBlockStyle}>
				{L.fortschritt === 'zahl' && (
					<div style={{ display: 'flex', flexDirection: 'column', gap: 12 * u, alignItems: align === 'left' ? 'flex-start' : 'flex-end' }}>
						<Kicker ctx={ctx} text={kicker} f={f} at={qIn} align={align} />
						<Progress ctx={ctx} n={n} i={i} f={f} at={qIn + 4} align={align} />
					</div>
				)}
				{L.fortschritt === 'segmente' && <Segments ctx={ctx} n={n} i={i} f={f} at={qIn + 2} len={len} align={align} />}
				<WordReveal
					ctx={ctx} text={headline} f={f} at={qIn + 8} align={align}
					style={{ fontFamily: INTER, fontWeight: sentence ? 600 : 700, fontSize: L.frageGroesse * (sentence ? 0.62 : 1) * u, lineHeight: sentence ? 1.16 : 1.06, letterSpacing: (sentence ? -0.5 : -1.2) * u, color: pal.text, textShadow: `0 ${2 * u}px ${18 * u}px rgba(0,0,0,0.35)` }}
				/>
				{L.erkenntnisZeigen && !sentence && q.erkenntnis && (
					<div style={{ fontFamily: INTER, fontWeight: 500, fontSize: 27 * u, lineHeight: 1.3, color: hexA(pal.text, 0.88), textAlign: align, textWrap: 'balance', opacity: ENTER(ramp(f, insightAt, dur(14))), translate: `0 ${(1 - ENTER(ramp(f, insightAt, dur(14)))) * 12 * u}px`, maxWidth: 760 * u, textShadow: `0 ${1 * u}px ${10 * u}px rgba(0,0,0,0.45)` }}>
						{q.erkenntnis}
					</div>
				)}
			</div>
			{/* review = visitor voice (serif), shown as evidence */}
			{f >= cardIn - 1 && (
				<div style={{ position: 'absolute', top: H * L.kartenHoehe, [cardSide === 'rechts' ? 'right' : 'left']: safeX, width: cardW, perspective: 1400 * u }}>
					<div
						style={{
							...cardBg,
							borderRadius: radius * u,
							padding: pal.material === 'ohne' ? 0 : L.innenabstand * u * k,
							opacity: clamp01(s * 2.4) * (1 - exit),
							translate: `${cardX}px ${cardY}px`,
							rotate: `${cardRot}deg`,
							scale: String(cardScale),
							transform: depth > 0 ? `rotateY(${-sideSign * depth * 7 * (1 - s)}deg)` : undefined,
							filter: cardBlur > 0.15 ? `blur(${cardBlur * u}px)` : undefined,
							display: 'flex', flexDirection: 'column', gap: L.abstand * u * k, alignItems: ta === 'center' ? 'center' : 'flex-start', textAlign: ta,
							overflow: 'hidden', position: 'relative',
						}}
					>
						{pal.material === 'papier' && <PaperGrain amount={p.stil.papierStruktur} mottle={!v1} />}
						{v1 ? (
							<>
								<Stars value={q.sterne} size={L.sterneGroesse * u * k} color={starsColor} empty={pal.material === 'papier' ? hexA(pal.kartenText, p.stil.sterneLeer) : hexA(pal.text, 0.25)} appear={starIn} gap={L.sterneAbstand} />
								<div style={{ fontFamily: p.stil.zitatSchrift === 'serif' ? SERIF : INTER, fontWeight: p.stil.zitatSchrift === 'serif' ? 400 : 500, fontSize: quoteSize, lineHeight: L.zeilenabstand, color: pal.kartenText, opacity: quoteIn, translate: `0 ${(1 - quoteIn) * 14 * u}px`, textShadow: quoteShadow, letterSpacing: p.stil.zitatSchrift === 'serif' ? -0.2 * u : -0.4 * u }}>
									„{q.zitat}“
								</div>
								<div style={{ display: 'flex', flexDirection: 'column', gap: 4 * u, opacity: srcIn, alignItems: ta === 'center' ? 'center' : 'flex-start' }}>
									<div style={{ fontFamily: INTER, fontWeight: 600, fontSize: L.quelleGroesse * u * k, letterSpacing: '0.06em', textTransform: 'uppercase', color: onFootage ? pal.kartenNeben : pal.kartenNeben, textShadow: quoteShadow }}>{srcLine}</div>
									{q.uebersetzung && <div style={{ fontFamily: SERIF_ITALIC, fontStyle: 'italic', fontSize: (L.quelleGroesse + 1) * u * k, color: pal.kartenNeben, textShadow: quoteShadow }}>{q.uebersetzung}</div>}
								</div>
							</>
						) : (
							<>
								{/* header: stars (primary) + editorial label */}
								<div style={{ display: 'flex', width: '100%', alignItems: 'center', justifyContent: 'space-between', gap: 18 * u * k }}>
									<GoldStars value={q.sterne} size={L.sterneGroesse * u * k} color={starsColor} empty={p.stil.sterneLeer} appear={starIn} gap={L.sterneAbstand} />
									{label && (
										<div style={{ display: 'flex', alignItems: 'center', gap: 8 * u * k, opacity: labelIn, fontFamily: INTER, fontWeight: 700, fontSize: qs * 0.86, letterSpacing: '0.14em', textTransform: 'uppercase', color: pal.akzent, whiteSpace: 'nowrap' }}>
											<div style={{ width: 7 * u * k, height: 7 * u * k, borderRadius: 99, background: pal.akzent }} />
											{label}
										</div>
									)}
								</div>
								<div style={{ fontFamily: p.stil.zitatSchrift === 'serif' ? SERIF : INTER, fontWeight: p.stil.zitatSchrift === 'serif' ? 400 : 500, fontSize: quoteSize, lineHeight: L.zeilenabstand, color: pal.kartenText, opacity: quoteIn, translate: `0 ${(1 - quoteIn) * 14 * u}px`, letterSpacing: p.stil.zitatSchrift === 'serif' ? -0.2 * u : -0.4 * u, textWrap: 'pretty' } as React.CSSProperties}>
									„{q.zitat}“
								</div>
								{/* footer: who (privacy-aware) and where/when from — visible, never dominant */}
								<div style={{ width: '100%', borderTop: `${1 * u}px solid ${hexA(pal.kartenText, 0.14)}`, paddingTop: L.abstand * 0.75 * u * k, display: 'flex', flexDirection: 'column', gap: 4 * u * k, opacity: srcIn, alignItems: ta === 'center' ? 'center' : 'flex-start' }}>
									{L.nameModus !== 'aus' && (
										<div style={{ fontFamily: INTER, fontWeight: 600, fontSize: qs * 1.12, color: hexA(pal.kartenText, 0.86) }}>
											<ReviewerName q={q} mode={L.nameModus} blur={p.stil.nameUnschaerfe} u={u * k} />
										</div>
									)}
									<div style={{ fontFamily: INTER, fontWeight: 500, fontSize: qs, color: pal.kartenNeben }}>
										{[p.inhalt.quelleKarte, q.datum].filter(Boolean).join(' · ')}
										{q.uebersetzung && <span style={{ fontFamily: SERIF_ITALIC, fontStyle: 'italic', fontSize: qs * 1.06 }}> · {q.uebersetzung}</span>}
									</div>
								</div>
							</>
						)}
					</div>
				</div>
			)}
		</AbsoluteFill>
	);
};

/** Subtle paper fibre (deterministic SVG noise) so the note reads as printed paper, not as a UI panel; v2 adds faint mottling. */
const PaperGrain: React.FC<{ amount: number; mottle: boolean }> = ({ amount, mottle }) => (
	<>
		<svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: amount, pointerEvents: 'none' }}>
			<filter id="rc-paper"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" /><feColorMatrix type="saturate" values="0" /></filter>
			<rect width="100%" height="100%" filter="url(#rc-paper)" />
		</svg>
		{mottle && amount > 0 && (
			<svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: amount * 0.7, pointerEvents: 'none', mixBlendMode: 'multiply' }}>
				<filter id="rc-paper-mottle"><feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="3" seed="3" /><feColorMatrix type="matrix" values="0 0 0 0 0.55  0 0 0 0 0.47  0 0 0 0 0.36  0 0 0 0.9 0" /></filter>
				<rect width="100%" height="100%" filter="url(#rc-paper-mottle)" />
			</svg>
		)}
	</>
);

// ---------------------------------------------------------------- C · personal verdict
// Reference drafts only — the Review Check itself has no verdict (§14.4).
const VerdictBlock: React.FC<{ ctx: Ctx; v: NonNullable<ReviewCheckProps['inhalt']['fazit']>; len: number; ueb: number }> = ({ ctx, v, len, ueb }) => {
	const f = useCurrentFrame();
	const { p, pal, u, W, H, dur } = ctx;
	const fadeIn = ENTER(ramp(f, 0, ueb));
	const blurIn = interpolate(f, [0, ueb], [12, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
	const fadeOut = p.timing.ausblenden > 0 ? ramp(f, len - Math.round(p.timing.ausblenden * 30), Math.round(p.timing.ausblenden * 30)) : 0;
	const at = Math.round(ueb * 0.6);
	const recIn = ENTER(ramp(f, at + dur(40), dur(16)));
	const left = W * p.layout.safeArea;
	const PH = '#FF8A2A';
	return (
		<AbsoluteFill style={{ opacity: fadeIn }}>
			<Background ctx={ctx} src={v.hintergrund} start={v.hintergrundStart} blur={blurIn} blockFrames={len} warm />
			<Shade ctx={ctx} side="links" amount={1.1} />
			<div style={{ position: 'absolute', left, bottom: H * p.layout.safeAreaUnten, width: W * 0.58, display: 'flex', flexDirection: 'column', gap: 22 * u }}>
				<Kicker ctx={ctx} text={v.kennung} f={f} at={at} color={pal.text} />
				<div style={{ position: 'relative', padding: v.platzhalter ? 22 * u : 0, border: v.platzhalter ? `${2 * u}px dashed ${PH}` : undefined, borderRadius: 8 * u }}>
					{v.platzhalter && <div style={{ position: 'absolute', top: -13 * u, left: 18 * u, background: PH, color: '#1B1208', fontFamily: INTER, fontWeight: 700, fontSize: 14 * u, letterSpacing: '0.12em', padding: `${3 * u}px ${8 * u}px`, borderRadius: 3 * u }}>PLATZHALTER · NICHT FREIGEGEBEN</div>}
					<WordReveal ctx={ctx} text={v.text} f={f} at={at + 10} align="left" style={{ fontFamily: INTER, fontWeight: 600, fontSize: 46 * u, lineHeight: 1.18, letterSpacing: -0.6 * u, color: pal.text, textShadow: `0 ${2 * u}px ${16 * u}px rgba(0,0,0,0.4)` }} />
				</div>
				{v.empfehlung && (
					<div style={{ display: 'flex', alignItems: 'center', gap: 16 * u, opacity: recIn, translate: `0 ${(1 - recIn) * 12 * u}px` }}>
						<div style={{ width: 12 * u, height: 12 * u, borderRadius: 99, background: pal.akzent }} />
						<div style={{ fontFamily: INTER, fontWeight: 500, fontSize: 28 * u, color: hexA(pal.text, 0.9), textShadow: `0 ${1 * u}px ${10 * u}px rgba(0,0,0,0.45)` }}>{v.empfehlung}</div>
					</div>
				)}
			</div>
			{fadeOut > 0 && <AbsoluteFill style={{ background: '#000', opacity: fadeOut }} />}
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- sound (prepared only; final sound design = phase 6)
const SoundLayer: React.FC<{ p: ReviewCheckProps; starts: number[] }> = ({ p, starts }) => {
	const t = p.ton;
	if (!t.aktiv) return null;
	return (
		<>
			{fileExists(t.musik) && <Audio src={staticFile(t.musik)} volume={t.musikLautstaerke} />}
			{fileExists(t.voiceOver) && <Audio src={staticFile(t.voiceOver)} volume={t.voiceOverLautstaerke} />}
			{fileExists(t.introSound) && <Sequence name="Intro-Sound"><Audio src={staticFile(t.introSound)} volume={t.sfxLautstaerke} /></Sequence>}
			{fileExists(t.uebergangSound) && starts.map((s, k) => (
				<Sequence key={k} from={s} name={`Übergang ${k + 1}`}><Audio src={staticFile(t.uebergangSound)} volume={t.sfxLautstaerke} /></Sequence>
			))}
		</>
	);
};

// ---------------------------------------------------------------- composition
export const ReviewCheck: React.FC<ReviewCheckProps> = (p) => {
	const ctx = useCtx(p);
	const { fps } = useVideoConfig();
	const tl = reviewCheckTimeline(p, fps);
	const fragen = p.inhalt.fragen.slice(0, tl.n);
	const label = p.inhalt.darstellung === 'frage' ? 'Frage' : 'Abschnitt';
	const teil = p.ausgabe.teil;
	const k = Math.min(Math.max(1, p.ausgabe.abschnitt), tl.n) - 1;
	const fazit = p.inhalt.fazit;
	return (
		<AbsoluteFill style={{ backgroundColor: p.hintergrund.modus === 'transparent' ? undefined : '#000' }}>
			{teil === 'intro' && (
				<Sequence name="A · Intro" durationInFrames={tl.total}>
					<IntroBlock ctx={ctx} len={tl.intro} ueb={tl.ueb} />
				</Sequence>
			)}
			{teil === 'abschnitt' && (
				// standalone module: starts with its own fade-in, ends when its exit animation has finished
				<Sequence name={`B · ${label} ${k + 1}`} durationInFrames={tl.total}>
					<QuestionBlock ctx={ctx} q={fragen[k]} i={k} n={tl.n} len={tl.lens[k]} ueb={tl.ueb} last />
				</Sequence>
			)}
			{teil === 'gesamt' && (
				<>
					<Sequence name="A · Intro" durationInFrames={tl.intro + tl.ueb}>
						<IntroBlock ctx={ctx} len={tl.intro} ueb={tl.ueb} />
					</Sequence>
					{fragen.map((q, i) => (
						<Sequence key={i} name={`B · ${label} ${i + 1}`} from={tl.fragenStarts[i]} durationInFrames={tl.lens[i] + tl.ueb}>
							<QuestionBlock ctx={ctx} q={q} i={i} n={tl.n} len={tl.lens[i]} ueb={tl.ueb} last={!fazit && i === tl.n - 1} />
						</Sequence>
					))}
					{fazit && (
						<Sequence name="C · Fazit (nur Referenz)" from={tl.fazitStart} durationInFrames={tl.fazit}>
							<VerdictBlock ctx={ctx} v={fazit} len={tl.fazit} ueb={tl.ueb} />
						</Sequence>
					)}
				</>
			)}
			<SoundLayer p={p} starts={teil === 'gesamt' ? tl.fragenStarts : []} />
			{p.entwurfsHinweis && (
				<div style={{ position: 'absolute', top: 18 * ctx.u, right: 22 * ctx.u, background: 'rgba(255,138,42,0.92)', color: '#1B1208', fontFamily: INTER, fontWeight: 700, fontSize: 15 * ctx.u, letterSpacing: '0.1em', padding: `${4 * ctx.u}px ${10 * ctx.u}px`, borderRadius: 4 * ctx.u }}>
					{p.entwurfsText}
				</div>
			)}
		</AbsoluteFill>
	);
};

export const calculateReviewCheckMetadata: CalculateMetadataFunction<ReviewCheckProps> = ({ props }) => ({
	durationInFrames: reviewCheckTimeline(props, 30).total,
	fps: 30,
});
