import React from 'react';
import {Audio, staticFile} from 'remotion';
import {VOICEOVER_FILE} from '../transcript';

/**
 * The narration. Swap `public/audio/voiceover.mp3` for a real recording and
 * regenerate the transcript — nothing else in the project needs to change.
 *
 * Music and sound effects can be layered by adding more <Audio> tags here;
 * keep them well under the voice.
 */
/**
 * The clip is mono and gets split across two channels on the way out, which
 * costs 3 dB — 1.41 puts it back where `loudnorm` left it (-16 LUFS, peaks
 * just under -1.5 dBTP).
 */
const MONO_TO_STEREO_GAIN = 1.41;

export const Voiceover: React.FC<{volume?: number}> = ({volume = 1}) => (
  <Audio src={staticFile(VOICEOVER_FILE)} volume={volume * MONO_TO_STEREO_GAIN} />
);
