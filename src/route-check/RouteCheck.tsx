import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AbsoluteFill, continueRender, delayRender, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { LngLat, LngLatBounds, Map as MapLibreMap, config as maplibreConfig } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { AnimatedTitle } from '../components/AnimatedTitle';
import { DarkPanel, GlassPanel, PlainText } from '../components/GlassPanel';
import { MarkerPulse } from '../components/MarkerPulse';
import { RouteDraw } from '../components/RouteDraw';
import { TextReveal } from '../components/TextReveal';
import { Icon, IconName } from '../components/Icons';
import { CLAMP, FONT, easeOutCubic } from '../components/shared';
import { loadFont } from '@remotion/google-fonts/Inter';

// Editorial theme font (Inter); loadFont registers the delayRender itself.
const { fontFamily: INTER } = loadFont('normal', { weights: ['500', '600', '700'], subsets: ['latin', 'latin-ext'] });

// ---------------------------------------------------------------------
// Generic, config-driven Route Check. Visual design, timing logic, map
// style and animation follow the reference implementation
// src/mulhouse-automobile-museum/MulhouseRouteCheck.tsx 1:1 (that file
// stays untouched so video 1 renders exactly as before). Per video only
// a RouteCheckConfig JSON (src/<slug>/route-check.json) and the cached
// routes file public/geo/<slug>-routes.geojson (scripts/fetch-routes.py)
// are needed. Reusable parts live in src/components/ (AnimatedTitle, TextReveal,
// GlassPanel/DarkPanel, RouteDraw, MarkerPulse). Basemap: MapLibre + OpenFreeMap; borders: Natural Earth
// (public/geo/country-borders.geojson); routes: OSRM, cached locally.
// ---------------------------------------------------------------------

maplibreConfig.WORKER_URL = staticFile('maplibre/maplibre-gl-worker.mjs');

const CANVAS_WIDTH = 1920;
const CANVAS_HEIGHT = 1080;

export type Coords = { lon: number; lat: number };
export type RouteCheckOrigin = {
	key: string;
	label: string;
	country?: string; // 'FR' | 'DE' | 'CH' ...
	time: string; // on-screen label, e.g. '50 Min.'
	emphasis?: boolean; // primary origin: bigger line/label
	coords: Coords;
	labelOffset?: { x: number; y: number }; // override default label position (px from marker)
	/** Reveal time in s (default: firstOriginAt + index * originStep). */
	at?: number;
};
export type RouteCheckConfig = {
	heading: string;
	subtitle: string;
	destination: { name: string; tagline?: string; /** where it is, e.g. 'in Hunawihr · bei Colmar' */ location?: string; country?: string; coords: Coords };
	origins: RouteCheckOrigin[];
	/** Optional practical info on the plate, revealed after the last route (e.g. parking, public transport). */
	infoLines?: { text: string; size?: 'main' | 'detail'; /** line icon (editorial theme) */ icon?: IconName; /** reveal time in s (default: with the title) */ at?: number; /** fade duration in s */ fade?: number }[];
	countryLabels?: { code: string; lon: number; lat: number }[];
	cameraPadding?: { top: number; bottom: number; left: number; right: number };
	/** 'editorial' (default = standard design: Editorial Travel Map: Inter, forest green/terracotta, left-aligned info block without container, SVG icons, softened map), 'light' (cream/green with glass plate) or 'dark' (TASAN dark/gold as in video 1). */
	theme?: 'dark' | 'light' | 'editorial';
	/** Vertical shift of the destination info plate in px (default -55 = as reference). */
	plateOffsetY?: number;
	/** Horizontal shift (px, negative = left) and width of the info plate (default 0 / 660). */
	plateOffsetX?: number;
	plateWidth?: number;
	/** Editorial theme: left edge of the info block in px (default 8 % of the canvas width). Larger = closer to the map centre. */
	infoLeft?: number;
	/** Editorial theme: curved terracotta arrow from the destination title to the destination marker (draws on with the title). Omitted = no arrow. */
	destArrow?: { /** start delay after the title reveal in s (default 0.3) */ delay?: number; /** draw duration in s (default 1) */ seconds?: number; /** bow of the curve as fraction of the length, negative = other side (default 0.16) */ bow?: number; /** gap to the marker centre in px (default 40) */ gapEnd?: number; /** gap after the title text in px (default 26) */ gapStart?: number; width?: number };
	/** Map background colour (default: theme). */
	mapBackground?: string;
	/** Frosted-glass plate: fill colour incl. alpha, blur radius (px), saturation, border, shadow. All optional (default: theme). */
	plate?: { /** false = no container at all (no fill, glass, border, shadow): text sits directly on the map with a text shadow. Default true. */ enabled?: boolean; /** text-shadow used when enabled=false (default: theme label shadow) */ textShadow?: string; background?: string; blur?: number; saturate?: number; border?: string; shadow?: string };
	/** Timing in SECONDS: sync the reveals to the voice-over here, no code changes needed. */
	timing?: RouteCheckTiming;
	/** Optional geographic emphasis (all widths in px at the resting zoom, scaled with zoom). Omitted = map exactly as before.
	 * Hierarchy (bottom -> top): rivers < motorways < country borders < animated routes. */
	mapEmphasis?: MapEmphasis;
};
export type MapEmphasis = {
	borders?: { color?: string; width?: number; dash?: number[] };
	rivers?: { color?: string; width?: number; /** width of minor waterways (default width * 0.35) */ minorWidth?: number; /** colour of minor waterways (default: colour) */ minorColor?: string; /** waterway names drawn at full emphasis (e.g. the Rhine); all others use minorWidth/minorColor. Empty = by waterway class (river/canal). */ highlightNames?: string[] };
	motorways?: { color?: string; casingColor?: string; width?: number };
};
/** at = reveal time (s), fade = fade-in duration (s). */
export type TextTiming = { at?: number; fade?: number };
export type RouteCheckTiming = {
	/** Destination marker (default 2). */
	destinationAt?: number;
	/** First origin route starts (default 4); next origins follow every `originStep` s (default 62/30). */
	/** Map + heading only until then; the camera push-in ends here (default 2). Keep <= first text reveal so the plate does not drift. */
	establishSeconds?: number;
	firstOriginAt?: number;
	originStep?: number;
	/** Route draw duration per origin in s (default 0.8). */
	originDrawSeconds?: number;
	/** Origin label (place + driving time): start after the route start and fade duration in s (defaults 16/30 + 16/30). */
	labelDelaySeconds?: number;
	labelFadeSeconds?: number;
	/** Ease the route draw (easeInOutCubic) instead of linear (default false). */
	smoothRoutes?: boolean;
	/** Default fade-in duration of all text blocks (default 0.6) incl. a small upward move. */
	fadeSeconds?: number;
	/** Start of the static end image; total duration = endImageAt + holdSeconds (default: after the last reveal). */
	endImageAt?: number;
	/** Info plate itself (default: with the title). */
	plate?: TextTiming;
	title?: TextTiming;
	tagline?: TextTiming;
	location?: TextTiming;
};
export type RouteCheckProps = { holdSeconds: number };

type Theme = {
	style: string; bg: string; accent: string; accentSoft: string; tag: string;
	heading: string; subheading: string; headingShadow: string;
	border: string; countryLabel: string;
	routeCasing: string; routeMain: string; routeSecondary: string;
	marker: string; label: string; labelShadow: string;
	plateBg: string; plateBlur: number; plateSaturate: number; plateBorder?: string; plateShadow?: string; plateName: string; plateTagline: string; plateDetail: string; attribution: string; attributionBg: string; timeText: string;
	/** editorial look: font, softened map, light text outline, left-aligned container-free info block */
	editorial?: { font: string; mapFilter: string; halo: string; haloStroke: string; icon: string; ink: string; muted: string; hideSmallTowns: boolean };
};
// 'dark' = exact values of the reference (video 1). 'light' = cream/green family look.
const THEMES: Record<'dark' | 'light' | 'editorial', Theme> = {
	dark: {
		style: 'geo/tasan-map-style.json', bg: '#0a0d13', accent: '#d4a24e', accentSoft: '#f4d78a', tag: 'rgba(220,220,220,0.55)',
		heading: '#f5f5f5', subheading: 'rgba(255,255,255,0.5)', headingShadow: '0 2px 14px rgba(0,0,0,0.8)',
		border: 'rgba(195,205,215,0.55)', countryLabel: 'rgba(255,255,255,0.22)',
		routeCasing: 'rgba(6,8,12,0.55)', routeMain: 'rgba(220,172,90,0.95)', routeSecondary: 'rgba(212,162,78,0.75)',
		marker: '#ffffff', label: '#ffffff', labelShadow: '0 2px 10px rgba(0,0,0,0.7)',
		plateBg: 'rgba(8,10,15,0.65)', plateBlur: 0, plateSaturate: 1, plateName: '#ffffff', plateTagline: '#e4e4e4', plateDetail: 'rgba(255,255,255,0.68)',
		attribution: 'rgba(255,255,255,0.55)', attributionBg: 'transparent', timeText: '#d4a24e',
	},
	light: {
		style: 'geo/tasan-map-style-light.json', bg: '#f6f1e3', accent: '#d9622b', accentSoft: '#b8460f', tag: 'rgba(60,80,65,0.6)',
		heading: '#1f3d2b', subheading: 'rgba(31,61,43,0.7)', headingShadow: '0 1px 10px rgba(246,241,227,0.95)',
		border: 'rgba(70,95,85,0.5)', countryLabel: 'rgba(31,61,43,0.28)',
		routeCasing: 'rgba(255,255,255,0.9)', routeMain: 'rgba(217,98,43,1)', routeSecondary: 'rgba(217,98,43,0.88)',
		marker: '#1f3d2b', label: '#1f3d2b', labelShadow: '0 1px 8px rgba(246,241,227,0.95)',
		plateBg: 'rgba(250,247,235,0.24)', plateBlur: 5, plateSaturate: 1.15, plateBorder: '1.5px solid rgba(255,255,255,0.7)', plateShadow: '0 6px 28px rgba(31,61,43,0.10)', plateName: '#1f3d2b', plateTagline: '#2f5a40', plateDetail: 'rgba(31,61,43,0.75)',
			attribution: 'rgba(31,61,43,0.75)', attributionBg: 'rgba(246,241,227,0.85)', timeText: '#b8460f',
	},
	editorial: {
		style: 'geo/tasan-map-style-light.json', bg: '#f6f1e3', accent: '#C45E32', accentSoft: '#193B2B', tag: '#526457',
		heading: '#193B2B', subheading: '#526457', headingShadow: '0 0 10px rgba(246,241,227,0.9)',
		border: 'rgba(82,100,87,0.4)', countryLabel: 'rgba(25,59,43,0.5)',
		routeCasing: 'rgba(255,255,255,0.85)', routeMain: '#C45E32', routeSecondary: 'rgba(196,94,50,0.88)',
		marker: '#193B2B', label: '#193B2B', labelShadow: '0 0 8px rgba(246,241,227,0.9)',
		plateBg: 'transparent', plateBlur: 0, plateSaturate: 1, plateName: '#193B2B', plateTagline: '#526457', plateDetail: '#526457',
		attribution: 'rgba(25,59,43,0.75)', attributionBg: 'rgba(246,241,227,0.85)', timeText: '#C45E32',
		editorial: {
			font: INTER, mapFilter: 'contrast(0.9) saturate(0.85) brightness(1.04)', icon: '#193B2B', ink: '#193B2B', muted: '#526457', hideSmallTowns: true,
			halo: '0 0 3px rgba(246,241,227,0.95), 0 0 10px rgba(246,241,227,0.9), 0 0 20px rgba(246,241,227,0.65)',
			haloStroke: '3px rgba(246,241,227,0.7)',
		},
	},
};

// Timeline (30 fps), all times configurable in seconds via config.timing (defaults below):
// 2 s establish (map + heading) -> origins in config order (each: route draw + marker + label)
// -> title / tagline / location / every infoLine fade in at their own `at` -> static end image
// (`endImageAt` + `holdSeconds`). The plate keeps its final size from the start, so nothing shifts.
const ORIGIN_DRAW = 24;
const LABEL_IN = 32; // marker + label fully visible this many frames after an origin starts
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

type Block = { at: number; dur: number };

export const routeCheckTimeline = (cfg: RouteCheckConfig, holdSeconds: number, fps = 30) => {
	const t = cfg.timing ?? {};
	const f = (sec: number) => Math.round(sec * fps);
	const destSec = t.destinationAt ?? 2;
	const fadeDef = t.fadeSeconds ?? 0.6;
	const block = (tt: TextTiming | undefined, fallbackAt: number, fallbackFade = fadeDef): Block => ({
		at: f(tt?.at ?? fallbackAt),
		dur: Math.max(1, f(tt?.fade ?? fallbackFade)),
	});
	const establish = f(t.establishSeconds ?? 2);
	const firstOrigin = f(t.firstOriginAt ?? 4);
	const step = f(t.originStep ?? 62 / 30);
	const draw = Math.max(1, t.originDrawSeconds !== undefined ? f(t.originDrawSeconds) : ORIGIN_DRAW);
	const labelDelay = t.labelDelaySeconds !== undefined ? f(t.labelDelaySeconds) : LABEL_IN / 2;
	const labelFade = Math.max(1, t.labelFadeSeconds !== undefined ? f(t.labelFadeSeconds) : LABEL_IN / 2);
	const phases = cfg.origins.map((o, i) => {
		const start = o.at !== undefined ? f(o.at) : firstOrigin + i * step;
		return { key: o.key, start, drawEnd: start + draw, labelAt: start + labelDelay, labelFade, end: start + labelDelay + labelFade };
	});
	const title = block(t.title, destSec);
	const tagline = block(t.tagline, destSec);
	const location = block(t.location, destSec);
	const plate = block(t.plate, t.title?.at ?? destSec, t.title?.fade ?? fadeDef);
	const info = (cfg.infoLines ?? []).map((l) => block({ at: l.at, fade: l.fade }, destSec));
	const blocks = [title, tagline, location, plate, ...info];
	const lastEnd = Math.max(phases[phases.length - 1].end, ...blocks.map((x) => x.at + x.dur));
	const endImage = Math.max(lastEnd, t.endImageAt !== undefined ? f(t.endImageAt) : 0);
	const duration = Math.round(endImage + holdSeconds * fps);
	return { establish, phases, destReveal: f(destSec), title, tagline, location, plate, info, endImage, duration };
};


type RouteCollection = {
	type: 'FeatureCollection';
	features: { type: 'Feature'; properties: { origin: string }; geometry: { type: 'LineString'; coordinates: [number, number][] } }[];
};
type BorderCollection = {
	type: 'FeatureCollection';
	features: { type: 'Feature'; properties: { left: string; right: string }; geometry: { type: 'MultiLineString'; coordinates: [number, number][][] } }[];
};
type Camera = { lng: number; lat: number; zoom: number };

const cameraAt = (frame: number, start: Camera, end: Camera, establish: number): Camera => {
	const t = easeOutCubic(interpolate(frame, [0, establish], [0, 1], CLAMP));
	return { lng: start.lng + (end.lng - start.lng) * t, lat: start.lat + (end.lat - start.lat) * t, zoom: start.zoom + (end.zoom - start.zoom) * t };
};

export const RouteCheck: React.FC<{ config: RouteCheckConfig; routesFile: string } & RouteCheckProps> = ({
	config,
	routesFile,
	holdSeconds,
}) => {
	const frame = useCurrentFrame();
	const { fps } = useVideoConfig();
	const tl = routeCheckTimeline(config, holdSeconds, fps);
	const { phases } = tl;
	const th = { ...THEMES[config.theme ?? 'editorial'] };
	if (config.mapBackground) th.bg = config.mapBackground;
	const ed = th.editorial;
	const FONT_FAMILY = ed?.font ?? FONT;
	const ps = ed ? { ...config.plate, enabled: false } : (config.plate ?? {});
	const plateBlur = ps.blur ?? th.plateBlur;
	const dest = config.destination;
	const infoLines = config.infoLines ?? [];
	const plateWidth = config.plateWidth ?? 660;
	const cameraPadding = config.cameraPadding ?? { top: 160, bottom: 320, left: 460, right: 160 };

	const containerRef = useRef<HTMLDivElement>(null);
	const mapRef = useRef<MapLibreMap | null>(null);
	const endCameraRef = useRef<Camera | null>(null);
	const startCameraRef = useRef<Camera | null>(null);
	const lastCameraKeyRef = useRef<string>('');
	const initialHandleRef = useRef<number | null>(null);
	const titleRef = useRef<HTMLSpanElement>(null);
	const [titleBox, setTitleBox] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
	const frameRef = useRef(frame); // frame this tab starts on (renders can begin mid-video)
	frameRef.current = frame;

	const [ready, setReady] = useState(false);
	const [, forceRerender] = useState(0);
	const [routes, setRoutes] = useState<RouteCollection | null>(null);
	const [borders, setBorders] = useState<BorderCollection | null>(null);

	// One-time setup: map, routes, resting camera from real geometry, and a
	// delayRender until the first frame's tiles are in.
	useEffect(() => {
		if (!containerRef.current) return;
		initialHandleRef.current = delayRender('Loading MapLibre map + routes');

		fetch(staticFile(routesFile))
			.then((res) => res.json())
			.then(setRoutes)
			.catch((err) => console.error('Failed to load routes', err));
		fetch(staticFile('geo/country-borders.geojson'))
			.then((res) => res.json())
			.then(setBorders)
			.catch((err) => console.error('Failed to load country-borders.geojson', err));

		const lons = [dest.coords.lon, ...config.origins.map((o) => o.coords.lon)];
		const lats = [dest.coords.lat, ...config.origins.map((o) => o.coords.lat)];
		const bounds = new LngLatBounds([Math.min(...lons), Math.min(...lats)], [Math.max(...lons), Math.max(...lats)]);

		const map = new MapLibreMap({
			container: containerRef.current,
			style: staticFile(th.style),
			center: [dest.coords.lon, dest.coords.lat],
			zoom: 9,
			interactive: false,
			attributionControl: false,
			canvasContextAttributes: { preserveDrawingBuffer: true },
		});
		mapRef.current = map;

		map.once('load', () => {
			map.resize();
			if (ed?.hideSmallTowns) {
				for (const id of ['place_town', 'place_city', 'place_city_large', 'place_state']) if (map.getLayer(id)) map.setLayoutProperty(id, 'visibility', 'none');
			}
			if (config.mapEmphasis) {
				const zoomScaled = (w: number) => ['interpolate', ['linear'], ['zoom'], 6, w * 0.5, 9, w, 12, w * 1.6] as unknown as number;
				const me = config.mapEmphasis;
				if (me.rivers && map.getLayer('waterway')) {
					const w = me.rivers.width ?? 3.2;
					const mw = me.rivers.minorWidth ?? w * 0.35;
					if (me.rivers.color) map.setPaintProperty('waterway', 'line-color', me.rivers.minorColor ? (['case', me.rivers.highlightNames?.length ? ['in', ['coalesce', ['get', 'name'], ''], ['literal', me.rivers.highlightNames]] : ['in', ['get', 'class'], ['literal', ['river', 'canal']]], me.rivers.color, me.rivers.minorColor] as never) : me.rivers.color);
					const hl = me.rivers.highlightNames;
					const isMajor = hl?.length ? ['in', ['coalesce', ['get', 'name'], ''], ['literal', hl]] : ['in', ['get', 'class'], ['literal', ['river', 'canal']]];
					const byClass = (major: number, minor: number) => ['case', isMajor, major, minor];
					map.setPaintProperty('waterway', 'line-width', ['interpolate', ['linear'], ['zoom'], 6, byClass(w * 0.5, mw * 0.5), 9, byClass(w, mw), 12, byClass(w * 1.6, mw * 1.6)] as never);
				}
				if (me.motorways) {
					const w = me.motorways.width ?? 3.4;
					for (const id of ['highway_motorway_casing', 'highway_motorway_inner']) if (map.getLayer(id)) map.setLayerZoomRange(id, 5, 24);
					if (map.getLayer('highway_motorway_casing')) {
						map.setPaintProperty('highway_motorway_casing', 'line-color', me.motorways.casingColor ?? '#b9a574');
						map.setPaintProperty('highway_motorway_casing', 'line-width', zoomScaled(w + 2.5));
					}
					if (map.getLayer('highway_motorway_inner')) {
						map.setPaintProperty('highway_motorway_inner', 'line-color', me.motorways.color ?? '#fff3cf');
						map.setPaintProperty('highway_motorway_inner', 'line-width', zoomScaled(w));
					}
				}
			}
			if (config.mapBackground) {
				const bgLayer = map.getStyle().layers.find((l) => l.type === 'background');
				if (bgLayer) map.setPaintProperty(bgLayer.id, 'background-color', config.mapBackground);
			}
			const cam = map.cameraForBounds(bounds, { padding: cameraPadding });
			const camCenter = cam?.center ? LngLat.convert(cam.center) : null;
			const end: Camera = { lng: camCenter?.lng ?? dest.coords.lon, lat: camCenter?.lat ?? dest.coords.lat, zoom: cam?.zoom ?? 9.5 };
			// Very subtle cinematic push-in (~4% scale), no pan — same as reference.
			const start: Camera = { lng: end.lng, lat: end.lat, zoom: end.zoom - 0.057 };
			endCameraRef.current = end;
			startCameraRef.current = start;
			// Start on the camera of the CURRENT frame, not always the start camera: a render tab
			// that begins mid-video would otherwise show one zoomed-out frame (camera effect ran too early).
			const first = cameraAt(frameRef.current, start, end, tl.establish);
			map.jumpTo({ center: [first.lng, first.lat], zoom: first.zoom });
			lastCameraKeyRef.current = JSON.stringify(first);
			map.once('idle', () => {
				setReady(true);
				if (initialHandleRef.current !== null) continueRender(initialHandleRef.current);
			});
		});
		map.once('error', (e) => {
			console.error('MapLibre error', e.error);
			if (initialHandleRef.current !== null) continueRender(initialHandleRef.current);
		});

		return () => map.remove();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	// Camera moves only during the establish phase; afterwards it is identical
	// every frame, so no jump/idle-wait is needed.
	useEffect(() => {
		const map = mapRef.current;
		const start = startCameraRef.current;
		const end = endCameraRef.current;
		if (!map || !start || !end) return;

		const camera = cameraAt(frame, start, end, tl.establish);
		const key = JSON.stringify(camera);
		if (key === lastCameraKeyRef.current) return;

		const handle = delayRender(`Camera settle for frame ${frame}`);
		map.jumpTo({ center: [camera.lng, camera.lat], zoom: camera.zoom });
		lastCameraKeyRef.current = key;
		map.once('idle', () => {
			continueRender(handle);
			forceRerender((n) => n + 1);
		});
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [frame]);

	const DEST_REVEAL = tl.destReveal;

	// Measure the destination title (layout box, unaffected by the reveal transform) for the arrow start.
	useLayoutEffect(() => {
		const el = titleRef.current;
		if (!el) return;
		const b = { x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight };
		setTitleBox((old) => (old && old.x === b.x && old.y === b.y && old.w === b.w && old.h === b.h ? old : b));
	}, [frame, ready]);

	const map = mapRef.current;
	const destPx = ready && map ? map.project([dest.coords.lon, dest.coords.lat]) : null;

	return (
		<AbsoluteFill style={{ backgroundColor: th.bg }}>
			{/* Always mounted so the ref exists for MapLibre */}
			<div ref={containerRef} style={{ position: 'absolute', top: 0, left: 0, width: CANVAS_WIDTH, height: CANVAS_HEIGHT, filter: ed?.mapFilter }} />

			{!ready || !map || !destPx ? null : (
				<>
					{/* Section heading — fades in once, stays for the whole scene */}
					<AnimatedTitle title={config.heading} subtitle={config.subtitle} color={th.heading} subtitleColor={th.subheading} shadow={th.headingShadow}
							{...(ed ? { fontFamily: ed.font, top: 62, titleSize: 43, titleSpacing: 2.5, subtitleSize: 22, subtitleSpacing: 1.2, titleWeight: 700 } : {})} />

					{/* International borders: real Natural Earth lines, subtle light gray, below the gold routes in the hierarchy */}
					<svg width="100%" height="100%" style={{ position: 'absolute', top: 0, left: 0, pointerEvents: 'none' }}>
						{borders?.features.map((feature, i) => {
							const d = feature.geometry.coordinates
								.map((line) => {
									const pts = line.map(([lon, lat]) => map.project([lon, lat]));
									return `M ${pts.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' L ')}`;
								})
								.join(' ');
							return <path key={i} d={d} fill="none" stroke={config.mapEmphasis?.borders?.color ?? th.border} strokeWidth={config.mapEmphasis?.borders?.width ?? 2.3} strokeDasharray={config.mapEmphasis?.borders?.dash?.join(' ')} strokeLinecap="round" strokeLinejoin="round" />;
						})}
					</svg>

					{/* Large secondary country labels (background context only) */}
					{(config.countryLabels ?? []).map((c) => {
						const p = map.project([c.lon, c.lat]);
						return (
							<div key={c.code} style={{ position: 'absolute', left: p.x, top: p.y, transform: 'translate(-50%, -50%)', fontFamily: FONT_FAMILY, fontSize: 30, fontWeight: ed ? 700 : 600, letterSpacing: 7, color: th.countryLabel, textShadow: ed ? '0 0 6px rgba(246,241,227,0.9)' : undefined, whiteSpace: 'nowrap' }}>
								{c.code}
							</div>
						);
					})}

					{/* Route lines: real OSRM road geometry, drawn on with a reveal */}
					{config.origins.map((origin, i) => {
						const feature = routes?.features.find((f) => f.properties.origin === origin.key);
						if (!feature) return null;
						return (
							<RouteDraw
								key={origin.key}
								points={feature.geometry.coordinates.map(([lon, lat]) => map.project([lon, lat]))}
								start={phases[i].start}
								end={phases[i].drawEnd}
								color={origin.emphasis ? th.routeMain : th.routeSecondary}
								casingColor={th.routeCasing}
								width={origin.emphasis ? 4 : 3}
								easing={config.timing?.smoothRoutes ? easeInOutCubic : undefined}
							/>
						);
					})}

					{/* Origin markers + labels */}
					{config.origins.map((origin, i) => {
						const phase = phases[i];
						const px = map.project([origin.coords.lon, origin.coords.lat]);
						const labelP = interpolate(frame, [phase.labelAt, phase.labelAt + phase.labelFade], [0, 1], CLAMP);
						const labelE = config.timing?.smoothRoutes ? easeOutCubic(labelP) : labelP;
						const labelOpacity = labelE;
						const labelY = (1 - labelE) * 10;
						const radius = origin.emphasis ? 10 : 7;
						const off = origin.labelOffset ?? (ed ? { x: origin.emphasis ? 26 : 30, y: origin.emphasis ? -16 : -14 } : { x: origin.emphasis ? 100 : 30, y: origin.emphasis ? 46 : -14 });
						return (
							<React.Fragment key={origin.key}>
								<MarkerPulse x={px.x} y={px.y} at={phase.start} color={th.marker} radius={radius} pulse={false} fadeInFrames={10} springDelay={4} haloGap={8} haloOpacity={0.4} haloWidth={1.5} />
								<div style={{ position: 'absolute', left: Math.round(px.x + off.x), top: Math.round(px.y + off.y), fontFamily: FONT_FAMILY, opacity: labelOpacity, transform: `translateY(${labelY}px)`, textShadow: ed ? ed.halo : th.labelShadow, ...(ed ? { WebkitTextStroke: ed.haloStroke, paintOrder: 'stroke fill' } : {}), whiteSpace: 'nowrap' }}>
									<div style={{ fontSize: origin.emphasis ? 30 : 26, fontWeight: origin.emphasis ? 700 : 600, color: th.label }}>
										{origin.label}{' '}
										{origin.country && <span style={{ color: th.tag, fontWeight: 500, fontSize: ed ? 13 : origin.emphasis ? 22 : 19, letterSpacing: ed ? 1 : undefined, opacity: ed ? 0.85 : undefined }}>{origin.country}</span>}{' '}
										<span style={{ color: th.tag, fontWeight: 500, fontSize: ed ? 20 : undefined }}>· Auto</span>{' '}
										<span style={{ color: th.timeText, fontWeight: ed ? 600 : 500 }}>≈ {origin.time}</span>
									</div>
								</div>
							</React.Fragment>
						);
					})}

					{/* Destination marker */}
					<MarkerPulse x={destPx.x} y={destPx.y} at={DEST_REVEAL} color={th.accent} />

					{/* Destination arrow: title -> marker, draws on organically right after the title appears */}
					{ed && config.destArrow && titleBox && (() => {
						const da = config.destArrow!;
						const left = Math.round(config.infoLeft ?? CANVAS_WIDTH * 0.08);
						const top = Math.round(Math.min(CANVAS_HEIGHT - 380, destPx.y + (config.plateOffsetY ?? -55)));
						const sx = left + titleBox.x + titleBox.w + (da.gapStart ?? 26);
						const sy = top + titleBox.y + titleBox.h * 0.52;
						const dx = destPx.x - sx, dy = destPx.y - sy;
						const len = Math.hypot(dx, dy);
						const gap = da.gapEnd ?? 40;
						const bow = (da.bow ?? 0.16) * len;
						// control point: midpoint pushed to the upper-right normal -> gentle curve
						const nx = dy / len, ny = -dx / len;
						const cx = sx + dx * 0.5 + nx * bow, cy = sy + dy * 0.5 + ny * bow;
						// end point: on the line from the control point towards the marker, `gap` px short of it
						const ux = (destPx.x - cx), uy = (destPx.y - cy), ul = Math.hypot(ux, uy);
						const ex = destPx.x - (ux / ul) * gap, ey = destPx.y - (uy / ul) * gap;
						const start = tl.title.at + Math.round((da.delay ?? 0.3) * fps);
						const dur = Math.max(1, Math.round((da.seconds ?? 1) * fps));
						const prog = easeOutCubic(interpolate(frame, [start, start + dur], [0, 1], CLAMP));
						const w = da.width ?? 3.2;
						const tx = (ex - cx), ty = (ey - cy), tl2 = Math.hypot(tx, ty);
						const tdx = tx / tl2, tdy = ty / tl2;
						const head = 15;
						const hp = (a: number) => {
							const c = Math.cos(a), sn = Math.sin(a);
							return `${(ex - head * (tdx * c - tdy * sn)).toFixed(1)} ${(ey - head * (tdx * sn + tdy * c)).toFixed(1)}`;
						};
						const headOpacity = interpolate(frame, [start + dur * 0.78, start + dur], [0, 1], CLAMP);
						const d = `M ${sx.toFixed(1)} ${sy.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`;
						const headD = `M ${hp(0.5)} L ${ex.toFixed(1)} ${ey.toFixed(1)} L ${hp(-0.5)}`;
						return (
							<svg width="100%" height="100%" style={{ position: 'absolute', top: 0, left: 0, pointerEvents: 'none' }}>
								<path d={d} fill="none" stroke={ed.halo ? 'rgba(246,241,227,0.85)' : '#fff'} strokeWidth={w + 4} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - prog} />
								<path d={d} fill="none" stroke={th.accent} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - prog} />
								<g opacity={headOpacity}>
									<path d={headD} fill="none" stroke="rgba(246,241,227,0.85)" strokeWidth={w + 4} strokeLinecap="round" strokeLinejoin="round" />
									<path d={headD} fill="none" stroke={th.accent} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
								</g>
							</svg>
						);
					})()}

					{/* Destination info plate: glass layer (own opacity) + fully opaque text blocks on top; final size from frame 0 */}
					{ed && (
						<div
							style={{
								position: 'absolute',
								left: Math.round(config.infoLeft ?? CANVAS_WIDTH * 0.08),
								top: Math.round(Math.min(CANVAS_HEIGHT - 380, destPx.y + (config.plateOffsetY ?? -55))),
								width: plateWidth,
								textAlign: 'left',
								fontFamily: ed.font,
								textShadow: ed.halo,
								WebkitTextStroke: ed.haloStroke,
								paintOrder: 'stroke fill',
							}}
						>
							<TextReveal at={tl.title.at} duration={tl.title.dur} style={{ fontSize: 50, fontWeight: 700, color: ed.ink, letterSpacing: -0.5, lineHeight: 1.1 }}>
								<span ref={titleRef} style={{ display: 'inline-block' }}>
									{dest.name}
									{dest.country && <span style={{ color: ed.muted, fontWeight: 500, fontSize: 15, letterSpacing: 1.2, marginLeft: 12, verticalAlign: 'middle' }}>{dest.country}</span>}
								</span>
							</TextReveal>
							{dest.tagline && (
								<TextReveal at={tl.tagline.at} duration={tl.tagline.dur} style={{ fontSize: 30, fontWeight: 500, color: ed.muted, marginTop: 8 }}>
									{dest.tagline}
								</TextReveal>
							)}
							{dest.location && (
								<TextReveal at={tl.location.at} duration={tl.location.dur} style={{ fontSize: 24, fontWeight: 500, color: ed.muted, marginTop: 4 }}>
									{dest.location}
								</TextReveal>
							)}
							{infoLines.map((line, i) => {
								const detail = line.size === 'detail';
								const ICON = 32;
								const GAP = 12;
								return (
									<TextReveal
										key={i}
										at={tl.info[i].at}
										duration={tl.info[i].dur}
										style={{
											display: 'flex',
											alignItems: 'center',
											gap: GAP,
											paddingLeft: detail ? ICON + GAP : 0,
											fontSize: detail ? 24 : 30,
											fontWeight: detail ? 500 : 600,
											color: detail ? ed.muted : ed.ink,
											marginTop: i === 0 ? 38 : detail ? 4 : 26,
										}}
									>
										{!detail && line.icon && <Icon name={line.icon} size={ICON} color={ed.icon} />}
										<span>{line.text}</span>
									</TextReveal>
								);
							})}
						</div>
					)}
					{!ed && (() => {
						const Panel = ps.enabled === false ? PlainText : plateBlur > 0 ? GlassPanel : DarkPanel;
						return (
							<Panel
								style={{
									position: 'absolute',
									left: Math.round(Math.max(40, destPx.x - 40 - plateWidth + (config.plateOffsetX ?? 0))),
									top: Math.round(Math.min(CANVAS_HEIGHT - 380, destPx.y + (config.plateOffsetY ?? -55))),
									width: plateWidth,
									textAlign: 'right',
									fontFamily: FONT,
								}}
								background={ps.background ?? th.plateBg}
								blur={plateBlur}
								saturate={ps.saturate ?? th.plateSaturate}
								border={plateBlur > 0 ? (ps.border ?? th.plateBorder) : undefined}
								shadow={plateBlur > 0 ? (ps.shadow ?? th.plateShadow) : undefined}
								fadeIn={{ at: tl.plate.at, duration: tl.plate.dur }}
								textShadow={ps.textShadow ?? th.labelShadow}
							>
								<TextReveal at={tl.title.at} duration={tl.title.dur} style={{ fontSize: 59, fontWeight: 700, color: th.plateName, letterSpacing: 0.5 }}>
									{dest.name}{' '}
									{dest.country && <span style={{ color: th.tag, fontWeight: 500, fontSize: 30 }}>{dest.country}</span>}
								</TextReveal>
								{dest.tagline && (
									<TextReveal at={tl.tagline.at} duration={tl.tagline.dur} style={{ fontSize: 38, fontWeight: 500, color: th.plateTagline, marginTop: 11 }}>
										{dest.tagline}
									</TextReveal>
								)}
								{dest.location && (
									<TextReveal at={tl.location.at} duration={tl.location.dur} style={{ fontSize: 30, fontWeight: 500, color: th.plateDetail, marginTop: 8 }}>
										📍 {dest.location}
									</TextReveal>
								)}
								{infoLines.map((line, i) => (
									<TextReveal
										key={i}
										at={tl.info[i].at}
										duration={tl.info[i].dur}
										style={{
											fontSize: line.size === 'detail' ? 24 : 32,
											fontWeight: line.size === 'detail' ? 400 : 500,
											color: line.size === 'detail' ? th.plateDetail : th.accentSoft,
											marginTop: i === 0 ? 22 : line.size === 'detail' ? 8 : 26,
										}}
									>
										{line.text}
									</TextReveal>
								))}
							</Panel>
						);
					})()}

					{/* Required attribution, permanently visible */}
					<div style={{ position: 'absolute', right: 24, bottom: 18, background: th.attributionBg, padding: '2px 8px', borderRadius: 6, fontFamily: FONT_FAMILY, fontSize: 15, color: th.attribution, textShadow: th.headingShadow }}>
						OpenFreeMap · © OpenMapTiles · © OpenStreetMap contributors
					</div>
				</>
			)}
		</AbsoluteFill>
	);
};
