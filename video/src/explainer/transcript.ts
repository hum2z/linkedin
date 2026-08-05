import data from '../data/transcript.json';
import {createTranscript} from '../lib/transcript';

export type {Word, SubtitleLine} from '../lib/transcript';
export {sec} from '../lib/transcript';

/** Words worth leaning on. Matched case-insensitively, punctuation ignored. */
const EMPHASIS = [
  'automation',
  'automatically',
  'ai',
  'extracts',
  'summary',
  'important',
  'noise',
  'act',
  'life',
  'admin',
  'buried',
  'deadline',
];

const transcript = createTranscript(data, EMPHASIS);

export const {
  WORDS,
  SPEECH_ENDS_AT,
  TRANSCRIPT_DURATION,
  VOICEOVER_FILE,
  IS_ESTIMATED,
  SUBTITLE_LINES,
  findPhrase,
  timeOfPhrase,
  cutFrameFor,
  isEmphasised,
} = transcript;
