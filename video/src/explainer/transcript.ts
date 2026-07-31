import data from '../data/transcript.json';
import {FPS} from '../timing';

export type Word = {word: string; start: number; end: number};

export const WORDS: Word[] = data.words;
export const SPEECH_ENDS_AT: number = data.speechEndsAt;
export const TRANSCRIPT_DURATION: number = data.duration;
export const VOICEOVER_FILE: string = data.audio;
export const IS_ESTIMATED: boolean = data.estimated === true;

export const sec = (seconds: number) => Math.round(seconds * FPS);

const normalise = (s: string) =>
  s
    .toLowerCase()
    .replace(/[‘’]/g, "'")
    .replace(/[^a-z0-9' ]/g, '');

const NORMALISED = WORDS.map((w) => normalise(w.word));

/**
 * Index of the first word of a phrase. Everything in the video is anchored to
 * the narration this way, so re-timing the voice re-times the edit.
 */
export const findPhrase = (phrase: string): number => {
  const needle = normalise(phrase).split(' ').filter(Boolean);
  for (let i = 0; i <= NORMALISED.length - needle.length; i++) {
    let hit = true;
    for (let j = 0; j < needle.length; j++) {
      if (NORMALISED[i + j] !== needle[j]) {
        hit = false;
        break;
      }
    }
    if (hit) return i;
  }
  throw new Error(
    `Phrase "${phrase}" is not in the transcript. Scene anchors in src/explainer/timing.ts must match scripts/narration.txt.`,
  );
};

/** The second a phrase starts being spoken. */
export const timeOfPhrase = (phrase: string) => WORDS[findPhrase(phrase)].start;

/**
 * The frame a scene should cut on. Picture leads sound by a beat — the cut
 * lands just before the words that go with it.
 */
export const cutFrameFor = (phrase: string, lead = 0.34) =>
  Math.max(0, sec(timeOfPhrase(phrase) - lead));

/** ── Subtitles ──────────────────────────────────────────────────────────── */

export type SubtitleLine = {
  words: Word[];
  start: number;
  end: number;
};

const MAX_WORDS = 5;
const MIN_WORDS_FOR_SOFT_BREAK = 3;

const buildLines = (words: Word[]): SubtitleLine[] => {
  const lines: SubtitleLine[] = [];
  let current: Word[] = [];

  const flush = () => {
    if (current.length === 0) return;
    lines.push({
      words: current,
      start: current[0].start,
      end: current[current.length - 1].end,
    });
    current = [];
  };

  words.forEach((word, i) => {
    current.push(word);
    const next = words[i + 1];
    const endsSentence = /[.!?]["']?$/.test(word.word);
    const endsClause = /[,;:—-]$/.test(word.word);
    const bigGap = next ? next.start - word.end > 0.42 : true;

    if (
      endsSentence ||
      bigGap ||
      current.length >= MAX_WORDS ||
      (endsClause && current.length >= MIN_WORDS_FOR_SOFT_BREAK)
    ) {
      flush();
    }
  });
  flush();

  // A line stays up until the next one starts, so there is never a blank beat
  // in the middle of a sentence.
  return lines.map((line, i) => ({
    ...line,
    end: lines[i + 1] ? Math.min(lines[i + 1].start, line.end + 0.6) : line.end + 0.4,
  }));
};

export const SUBTITLE_LINES = buildLines(WORDS);

/** Words worth leaning on. Matched case-insensitively, punctuation ignored. */
export const EMPHASIS = new Set([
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
]);

export const isEmphasised = (word: string) => EMPHASIS.has(normalise(word).trim());
