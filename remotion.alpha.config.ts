// Config for TRANSPARENT overlay exports (ProRes 4444 with alpha). The default remotion.config.ts sets CRF/yuv420p
// for opaque H.264 and would make the prores codec fail, so alpha renders pass this file with --config:
//   npx remotion render TasanLogo out/brand/logo/<name>.mov --config=remotion.alpha.config.ts --props='{"variant":"frost"}' --scale=2
import { Config } from '@remotion/cli/config';

Config.setCodec('prores');
Config.setProResProfile('4444');
Config.setPixelFormat('yuva444p10le');
Config.setVideoImageFormat('png');
Config.setOverwriteOutput(true);
