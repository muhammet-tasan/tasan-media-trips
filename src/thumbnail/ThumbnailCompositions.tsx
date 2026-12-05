import React from 'react';
import { Folder, Still } from 'remotion';
import { ThumbnailScene } from './ThumbnailScene';
import { Layer, ThumbnailProps, thumbnailSchema } from './schema';
import naturoparc from '../naturoparc/thumbnails.json';
import naturoparcR1 from '../naturoparc/thumbnails_runde1.json';

/**
 * Registers every thumbnail variant of every video as a Still (3840x2160, YouTube's recommended size).
 * Per video: src/<slug>/thumbnails.json = { "<id>": { name, hintergrund, ebenen: [...] } } — layers may omit
 * fields; DEFAULTS fill them so the JSON stays short and the Inspector still gets the full schema.
 * Export + feed previews: python3 scripts/thumbnail/export.py <slug>.
 */
const GRADE = { helligkeit: 1, kontrast: 1, saettigung: 1, waerme: 0, abwedeln: 0, abwedelnX: 0.5, abwedelnY: 0.5 };
const DEFAULTS: Record<Layer['type'], Record<string, unknown>> = {
	photo: { x: 0, y: 0, w: 1, h: 1, fokusX: 0.5, fokusY: 0.5, ankerX: 0.5, ankerY: 0.5, zoom: 1, spiegeln: false, form: 'rechteck', radius: 0, pins: [], pinFarbe: '#FFF4DE', pinGroesse: 90, pinStil: 'ring', imgW: 3840, imgH: 2160, unschaerfe: 0, drehung: 0, rand: 0, randFarbe: '#FFFFFF', schatten: 0 },
	cutout: { cx: 0.5, cy: 0.5, breite: 1600, drehung: 0, spiegeln: false, schatten: 0.45, schattenBlur: 60, schattenX: 0, schattenY: 30, rand: 0, randFarbe: '#FFFFFF' },
	fill: { x: 0, y: 0, w: 1, h: 1, farbe: '#193B2B', deckkraft: 1, papier: false, verlauf: '', mischung: 'normal' },
	text: { x: 0.05, y: 0.05, w: 0.9, ausrichtung: 'left', schrift: 'sans', gewicht: 800, kursiv: false, groesse: 200, zeilenhoehe: 0.95, laufweite: -0.02, versal: false, farbe: '#FFF4DE', akzentFarbe: '#C45E32', schatten: 0, kontur: 0, konturFarbe: '#111111', hartSchatten: 0, hartFarbe: '#111111', drehung: 0, box: '', boxPadding: 40, boxRadius: 24, zipfel: -1, zipfelRichtung: 0 },
	ring: { cx: 0.1, cy: 0.15, r: 120, text: '', groesse: 34, laufweite: 0.18, farbe: '#FFF4DE', strich: 3, textAbstand: 40, start: 0, punkt: true },
	line: { punkte: [], farbe: '#FFF4DE', breite: 4, gestrichelt: false },
	arrow: { von: [0.3, 0.3], kurve: [0.4, 0.2], nach: [0.5, 0.4], farbe: '#FFFFFF', breite: 22, kontur: 0, konturFarbe: '#111111' },
	grain: { staerke: 0.06, frequenz: 0.9 },
};

type Raw = { name: string; hintergrund?: string; ebenen: Array<Partial<Layer> & { type: Layer['type'] }> };
export const withDefaults = (raw: Raw): ThumbnailProps => ({
	name: raw.name,
	hintergrund: raw.hintergrund ?? '#111111',
	ebenen: raw.ebenen.map((l) => {
		const base = { ...DEFAULTS[l.type], ...l } as Record<string, unknown>;
		if (l.type === 'photo' || l.type === 'cutout') base.grade = { ...GRADE, ...((l as { grade?: object }).grade ?? {}) };
		return base as Layer;
	}),
});

/** key = folder/id prefix; archived (rejected) rounds stay renderable under their own key. */
const VIDEOS: Record<string, Record<string, Raw>> = {
	naturoparc: naturoparc as Record<string, Raw>,
	'naturoparc-runde1': naturoparcR1 as Record<string, Raw>,
};

export const ThumbnailCompositions: React.FC = () => (
	<Folder name="Thumbnails">
		{Object.entries(VIDEOS).map(([slug, variants]) => (
			<Folder key={slug} name={`Thumb-${slug}`}>
				{Object.entries(variants).map(([id, raw]) => (
					<Still key={id} id={`Thumb-${slug}-${id}`} component={ThumbnailScene} schema={thumbnailSchema}
						width={3840} height={2160} defaultProps={withDefaults(raw)} />
				))}
			</Folder>
		))}
	</Folder>
);
