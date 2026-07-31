/**
 * Turns scripts/narration.txt into:
 *
 *   src/data/transcript.json    word-level timings the video is built from
 *   public/audio/voiceover.mp3  a silent placeholder of the right length
 *
 * The timings are ESTIMATED from a speaking rate — good enough to build and
 * judge the edit before a voice exists. Once you have a real recording, drop it
 * in as public/audio/voiceover.mp3 and replace transcript.json with real word
 * timings (see README). Every scene boundary and every subtitle in the video is
 * derived from that file, so the whole edit re-times itself.
 *
 * Usage: npm run transcript
 */
import {execFileSync} from 'node:child_process';
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');

/** how long the spoken part should last, in seconds */
const SPEECH_SECONDS = 85.5;
/** silence before the first word */
const LEAD_IN = 1.0;
/** how long the end card holds after the last word */
const TAIL = 3.2;

/** relative time weights — longer words take longer to say */
const wordWeight = (word) => 1.6 + word.replace(/[^\w']/g, '').length * 0.55;
/** and we breathe at punctuation */
const pauseWeight = (word, isParagraphEnd) => {
  if (isParagraphEnd) return 6.5;
  if (/[.!?]"?$/.test(word)) return 4.4;
  if (/[,;:—-]$/.test(word)) return 2.1;
  return 0;
};

const raw = readFileSync(join(here, 'narration.txt'), 'utf8');

const paragraphs = raw
  .split('\n')
  .filter((line) => !line.trimStart().startsWith('#'))
  .join('\n')
  .split(/\n\s*\n/)
  .map((p) => p.replace(/\s+/g, ' ').trim())
  .filter(Boolean);

// Flatten to words, remembering where sentences and paragraphs end.
const tokens = [];
paragraphs.forEach((paragraph, pIndex) => {
  const words = paragraph.split(' ');
  words.forEach((word, i) => {
    tokens.push({
      word,
      paragraph: pIndex,
      isParagraphEnd: i === words.length - 1 && pIndex < paragraphs.length - 1,
    });
  });
});

const totalWeight = tokens.reduce(
  (sum, t) => sum + wordWeight(t.word) + pauseWeight(t.word, t.isParagraphEnd),
  0,
);
const secondsPerWeight = SPEECH_SECONDS / totalWeight;

let cursor = LEAD_IN;
const words = tokens.map((t) => {
  const duration = wordWeight(t.word) * secondsPerWeight;
  const entry = {
    word: t.word,
    start: Number(cursor.toFixed(3)),
    end: Number((cursor + duration).toFixed(3)),
  };
  cursor += duration + pauseWeight(t.word, t.isParagraphEnd) * secondsPerWeight;
  return entry;
});

const lastWordEnd = words[words.length - 1].end;
const transcript = {
  /**
   * ESTIMATED — regenerate from a real recording once you have one.
   * See README ("Replacing the voiceover").
   */
  estimated: true,
  audio: 'audio/voiceover.mp3',
  speechEndsAt: lastWordEnd,
  duration: Number((lastWordEnd + TAIL).toFixed(3)),
  words,
};

mkdirSync(join(root, 'src/data'), {recursive: true});
writeFileSync(
  join(root, 'src/data/transcript.json'),
  JSON.stringify(transcript, null, 2) + '\n',
);

// A silent stand-in so the composition renders before a voice exists.
mkdirSync(join(root, 'public/audio'), {recursive: true});
const ffmpeg = (await import('ffmpeg-static')).default;
execFileSync(ffmpeg, [
  '-hide_banner',
  '-loglevel',
  'error',
  '-y',
  '-f',
  'lavfi',
  '-i',
  'anullsrc=r=44100:cl=mono',
  '-t',
  String(transcript.duration.toFixed(2)),
  '-c:a',
  'libmp3lame',
  '-q:a',
  '9',
  join(root, 'public/audio/voiceover.mp3'),
]);

const wordsPerMinute = (words.length / (lastWordEnd - LEAD_IN)) * 60;
console.log(
  `${words.length} words · ${wordsPerMinute.toFixed(0)} wpm · speech ends ${lastWordEnd.toFixed(
    1,
  )}s · video ${transcript.duration.toFixed(1)}s`,
);
