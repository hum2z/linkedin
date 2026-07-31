import {Config} from '@remotion/cli/config';

Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(95);
Config.setOverwriteOutput(true);
Config.setChromiumOpenGlRenderer('angle');

// The composition is 1080x1920. Rendering at scale 1 is already full HD vertical.
Config.setScale(1);
Config.setCodec('h264');
Config.setCrf(16);

// The font is decoded once per render tab; on a busy machine that can take
// longer than the 30s default before the first frame is allowed through.
Config.setDelayRenderTimeoutInMilliseconds(120_000);
