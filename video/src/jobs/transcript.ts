import data from '../data/jobs-transcript.json';
import {createTranscript} from '../lib/transcript';

export type {Word, SubtitleLine} from '../lib/transcript';
export {sec} from '../lib/transcript';

/** Words worth leaning on. */
const EMPHASIS = [
  'follow',
  'following',
  'follow-up',
  'nobody',
  'remembers',
  'remembering',
  'one',
  'form',
  'n8n',
  'groq',
  'sheet',
  'telegram',
  'draft',
  'written',
  'forgetting',
  'automatic',
];

const transcript = createTranscript(data, EMPHASIS);

export const {
  WORDS,
  SPEECH_ENDS_AT,
  TRANSCRIPT_DURATION,
  VOICEOVER_FILE,
  SUBTITLE_LINES,
  timeOfPhrase,
  cutFrameFor,
  isEmphasised,
} = transcript;
