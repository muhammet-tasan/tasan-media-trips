// PROVISIONAL "TASAN Comic" V3 tokens (pilot, NOT an approved standard). Own lively palette, independent of the Route Check.
// Design basis 1920x1080 @ 30 fps. Rationale: analysis/naturoparc/COMIC_STYLE_V3_DRAFT.md
export const V3 = {
	color: {
		ink: '#35264F', // deep plum: all contours (never pure black)
		coral: '#FF6A55',
		coralDark: '#E24D45',
		sun: '#FFC93C',
		sunDark: '#F2A81D',
		teal: '#16B3A3',
		tealDark: '#0E8F86',
		sky: '#69CCF6',
		skyDark: '#3FAEE0',
		pink: '#FF8FAE',
		cream: '#FFF3D6',
		wood: '#C98B54',
		woodDark: '#A56D3E',
		dust: '#E6D6B8',
	},
	stroke: 5, // contour width in the 360-unit character viewBox (about 4 px on screen at 300 px width)
	fps: 30,
} as const;

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const prog = (frame: number, from: number, to: number) => clamp01((frame - from) / (to - from));
export const easeOutCubic = (t: number) => 1 - (1 - clamp01(t)) ** 3;
export const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - 2 ** (-10 * clamp01(t)));
export const easeInCubic = (t: number) => clamp01(t) ** 3;
export const easeInQuad = (t: number) => clamp01(t) ** 2;
export const easeInOut = (t: number) => (clamp01(t) < 0.5 ? 2 * clamp01(t) ** 2 : 1 - (-2 * clamp01(t) + 2) ** 2 / 2);
/** Bell 0 -> 1 -> 0 between two frames. */
export const bell = (frame: number, from: number, to: number) => Math.sin(Math.PI * prog(frame, from, to));
/** Damped oscillation starting at `start` (frames): amp * e^(-decay t) * cos(2 pi f t). Overlapping action / follow-through. */
export const osc = (frame: number, start: number, amp: number, freq: number, decay: number) => {
	const t = (frame - start) / 30;
	return t < 0 ? 0 : amp * Math.exp(-decay * t) * Math.cos(2 * Math.PI * freq * t);
};
/** Overshooting pop 0 -> ~1.2 -> 1 (back-out style, analytic so it is deterministic). */
export const popBack = (frame: number, start: number, dur = 10, overshoot = 1.9) => {
	const t = clamp01((frame - start) / dur);
	if (frame < start) return 0;
	const c1 = overshoot;
	const c3 = c1 + 1;
	return 1 + c3 * (t - 1) ** 3 + c1 * (t - 1) ** 2;
};
