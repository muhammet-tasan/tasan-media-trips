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
 * TASAN Review Check — generic, configurable closing format (ENTWURF v1, not approved).
 * Structure: Intro (format + destination + Google rating) → N visitor questions (question, then a review as a visible
 * piece of evidence over our own footage) → personal verdict. Design 1920×1080 @ 30 fps, final export with --scale=2.
 * Rules: docs/PRODUCTION_STANDARDS.md §13/§14; content per video in src/<slug>/review-check.json.
 * Signature ideas: (1) voice logic — our voice in Inter, visitor voice in Newsreader serif; (2) "Fokuswechsel" —
 * the footage racks out of focus when the review arrives and between sections (focus = attention).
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
	if (a <= 0) return null;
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

const hexA = (hex: string, a: number) => {
	const n = parseInt(hex.slice(1), 16);
	return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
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

// ---------------------------------------------------------------- B · one visitor question
const QuestionBlock: React.FC<{ ctx: Ctx; q: Frage; i: number; n: number; len: number; ueb: number; last: boolean }> = ({ ctx, q, i, n, len, ueb, last }) => {
	const f = useCurrentFrame();
	const { fps } = useVideoConfig();
	const { p, pal, u, W, H, dur } = ctx;
	const L = p.layout;
	const T = p.timing;
	const cardSide: 'links' | 'rechts' = L.kartenSeite === 'wechselnd' ? (i % 2 === 0 ? 'rechts' : 'links') : L.kartenSeite;
	const qSide: 'links' | 'rechts' = cardSide === 'rechts' ? 'links' : 'rechts';
	const align = qSide === 'links' ? 'left' : 'right';
	const sideSign = cardSide === 'rechts' ? 1 : -1;
	const big = L.variante === 'gross' || (L.variante === 'auto' && q.zitat.length <= 70);
	const cardW = W * (L.kartenBreite + (big ? 0 : 0.06));
	const quoteSize = L.zitatGroesse * (big ? 1 : 0.82) * u;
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
	const cardBg: React.CSSProperties =
		pal.material === 'papier'
			? { background: hexA(pal.karte, pal.kartenOpazitaet), boxShadow: `0 ${26 * u}px ${60 * u}px rgba(0,0,0,${0.42 * shadow}), 0 ${4 * u}px ${12 * u}px rgba(0,0,0,${0.22 * shadow})`, border: pal.rahmen > 0 ? `${pal.rahmen * u}px solid ${pal.rahmenFarbe}` : undefined }
			: pal.material === 'glas'
				? { background: hexA(pal.karte, pal.kartenOpazitaet), backdropFilter: `blur(${22 * u}px) saturate(1.25)`, border: `${Math.max(1, pal.rahmen) * u}px solid ${pal.rahmenFarbe}`, boxShadow: `0 ${20 * u}px ${50 * u}px rgba(0,0,0,${0.3 * shadow})` }
				: {};
	const onFootage = pal.material !== 'papier';
	const quoteShadow = onFootage ? `0 ${2 * u}px ${14 * u}px rgba(0,0,0,0.55)` : undefined;
	const starsColor = pal.material === 'papier' ? pal.sterne : STARS_ON_FOOTAGE(pal);
	const starIn = (k: number) => ENTER(ramp(f, cardIn + dur(8) + k * T.versatz, dur(10)));
	const quoteIn = ENTER(ramp(f, cardIn + dur(6), dur(16)));
	const srcIn = ENTER(ramp(f, cardIn + dur(16), dur(14)));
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
	const words = q.frage.split(/\s+/).length;
	const insightAt = qIn + 8 + words * T.versatz + dur(4);
	const srcLine = [p.inhalt.quelleKarte, q.autor, q.datum].filter(Boolean).join(' · ');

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
			{/* question = our voice (Inter) */}
			<div style={qBlockStyle}>
				<div style={{ display: 'flex', flexDirection: 'column', gap: 12 * u, alignItems: align === 'left' ? 'flex-start' : 'flex-end' }}>
					<Kicker ctx={ctx} text={`Besucherfrage ${String(i + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')}`} f={f} at={qIn} align={align} />
					{L.fortschritt && <Progress ctx={ctx} n={n} i={i} f={f} at={qIn + 4} align={align} />}
				</div>
				<WordReveal ctx={ctx} text={q.frage} f={f} at={qIn + 8} align={align} style={{ fontFamily: INTER, fontWeight: 700, fontSize: L.frageGroesse * u, lineHeight: 1.06, letterSpacing: -1.2 * u, color: pal.text, textShadow: `0 ${2 * u}px ${18 * u}px rgba(0,0,0,0.35)` }} />
				{L.erkenntnisZeigen && q.erkenntnis && (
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
							padding: pal.material === 'ohne' ? 0 : L.innenabstand * u,
							opacity: clamp01(s * 2.4) * (1 - exit),
							translate: `${cardX}px ${cardY}px`,
							rotate: `${cardRot}deg`,
							scale: String(cardScale),
							transform: depth > 0 ? `rotateY(${-sideSign * depth * 7 * (1 - s)}deg)` : undefined,
							filter: cardBlur > 0.15 ? `blur(${cardBlur * u}px)` : undefined,
							display: 'flex', flexDirection: 'column', gap: L.abstand * u, alignItems: ta === 'center' ? 'center' : 'flex-start', textAlign: ta,
							overflow: 'hidden', position: 'relative',
						}}
					>
						{pal.material === 'papier' && <PaperGrain />}
						<Stars value={q.sterne} size={L.sterneGroesse * u} color={starsColor} empty={pal.material === 'papier' ? hexA(pal.kartenText, 0.12) : hexA(pal.text, 0.25)} appear={starIn} />
						<div style={{ fontFamily: p.stil.zitatSchrift === 'serif' ? SERIF : INTER, fontWeight: p.stil.zitatSchrift === 'serif' ? 400 : 500, fontSize: quoteSize, lineHeight: L.zeilenabstand, color: pal.kartenText, opacity: quoteIn, translate: `0 ${(1 - quoteIn) * 14 * u}px`, textShadow: quoteShadow, letterSpacing: p.stil.zitatSchrift === 'serif' ? -0.2 * u : -0.4 * u }}>
							„{q.zitat}“
						</div>
						<div style={{ display: 'flex', flexDirection: 'column', gap: 4 * u, opacity: srcIn, alignItems: ta === 'center' ? 'center' : 'flex-start' }}>
							<div style={{ fontFamily: INTER, fontWeight: 600, fontSize: L.quelleGroesse * u, letterSpacing: '0.06em', textTransform: 'uppercase', color: onFootage ? pal.kartenNeben : pal.kartenNeben, textShadow: quoteShadow }}>{srcLine}</div>
							{q.uebersetzung && <div style={{ fontFamily: SERIF_ITALIC, fontStyle: 'italic', fontSize: (L.quelleGroesse + 1) * u, color: pal.kartenNeben, textShadow: quoteShadow }}>{q.uebersetzung}</div>}
						</div>
					</div>
				</div>
			)}
		</AbsoluteFill>
	);
};

/** Very subtle paper fibre (deterministic SVG noise) so the note reads as printed paper, not as a UI panel. */
const PaperGrain: React.FC = () => (
	<svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.07, pointerEvents: 'none' }}>
		<filter id="rc-paper"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" /><feColorMatrix type="saturate" values="0" /></filter>
		<rect width="100%" height="100%" filter="url(#rc-paper)" />
	</svg>
);

// ---------------------------------------------------------------- C · personal verdict
const VerdictBlock: React.FC<{ ctx: Ctx; len: number; ueb: number }> = ({ ctx, len, ueb }) => {
	const f = useCurrentFrame();
	const { p, pal, u, W, H, dur } = ctx;
	const v = p.inhalt.fazit;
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
	return (
		<AbsoluteFill style={{ backgroundColor: '#000' }}>
			<Sequence name="A · Intro" durationInFrames={tl.intro + tl.ueb}>
				<IntroBlock ctx={ctx} len={tl.intro} ueb={tl.ueb} />
			</Sequence>
			{fragen.map((q, i) => (
				<Sequence key={i} name={`B · Frage ${i + 1}`} from={tl.fragenStarts[i]} durationInFrames={tl.frage + tl.ueb}>
					<QuestionBlock ctx={ctx} q={q} i={i} n={tl.n} len={tl.frage} ueb={tl.ueb} last={false} />
				</Sequence>
			))}
			<Sequence name="C · Fazit" from={tl.fazitStart} durationInFrames={tl.fazit}>
				<VerdictBlock ctx={ctx} len={tl.fazit} ueb={tl.ueb} />
			</Sequence>
			<SoundLayer p={p} starts={tl.fragenStarts} />
			{p.entwurfsHinweis && (
				<div style={{ position: 'absolute', top: 18 * ctx.u, right: 22 * ctx.u, background: 'rgba(255,138,42,0.92)', color: '#1B1208', fontFamily: INTER, fontWeight: 700, fontSize: 15 * ctx.u, letterSpacing: '0.1em', padding: `${4 * ctx.u}px ${10 * ctx.u}px`, borderRadius: 4 * ctx.u }}>
					ENTWURF v1 · NICHT FREIGEGEBEN
				</div>
			)}
		</AbsoluteFill>
	);
};

export const calculateReviewCheckMetadata: CalculateMetadataFunction<ReviewCheckProps> = ({ props }) => ({
	durationInFrames: reviewCheckTimeline(props, 30).total,
	fps: 30,
});
