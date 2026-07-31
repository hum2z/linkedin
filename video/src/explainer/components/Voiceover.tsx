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
export const Voiceover: React.FC<{volume?: number}> = ({volume = 1}) => (
  <Audio src={staticFile(VOICEOVER_FILE)} volume={volume} />
);
