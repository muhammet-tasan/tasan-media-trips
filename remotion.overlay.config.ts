// Config for TRANSPARENT GRAPHIC OVERLAYS (e.g. the TASAN Review Check), used by scripts/review-check/export.py.
// Separate from remotion.alpha.config.ts on purpose: that file is shared with the brand intro and stays unchanged.
// Difference to it: the ProRes alpha plane is coded with 8 bits instead of 16 (prores_ks `-alpha_bits 8`) — plenty for
// anti-aliased edges and soft shadows (measured: max alpha error 2/255), about 16 % smaller files.
// Colour tags: Remotion writes none for ProRes (not even with --color-space); export.py adds Rec. 709 afterwards with a
// lossless remux (`-c copy -movflags +write_colr`). Comparison and rules: docs/REMOTION_LIBRARY.md, PRODUCTION_STANDARDS §10/§14.6.
import { Config } from '@remotion/cli/config';

Config.setCodec('prores');
Config.setProResProfile('4444');
Config.setPixelFormat('yuva444p10le');
Config.setVideoImageFormat('png');
Config.setOverwriteOutput(true);
Config.overrideFfmpegCommand(({ type, args }) => {
	if (type !== 'stitcher') return args;
	return [...args.slice(0, -1), '-alpha_bits', '8', args[args.length - 1]];
});
