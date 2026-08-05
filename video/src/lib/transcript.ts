import {FPS} from '../timing';

export type Word = {word: string; start: number; end: number};

export type TranscriptData = {
  estimated?: boolean;
  audio: string;
  speechEndsAt: number;
  duration: number;
  words: Word[];
};

export type SubtitleLine = {
  words: Word[];
  start: number;
  end: number;
};

export const sec = (seconds: number) => Math.round(seconds * FPS);

const normalise = (s: string) =>
  s
    .toLowerCase()
    .replace(/[‘’]/g, "'")
    .replace(/[^a-z0-9' ]/g, '');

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
    end: lines[i + 1]
      ? Math.min(lines[i + 1].start, line.end + 0.6)
      : line.end + 0.4,
  }));
};

/**
 * Everything a film needs to hang itself off a narration: the words, the
 * subtitle lines, and the ability to ask "what frame is this phrase spoken on".
 *
 * Both films use this. Re-record the voice, regenerate the transcript, and
 * every cut moves with it.
 */
export const createTranscript = (data: TranscriptData, emphasis: string[] = []) => {
  const words = data.words;
  const normalised = words.map((w) => normalise(w.word));
  const emphasised = new Set(emphasis.map((w) => normalise(w).trim()));

  const findPhrase = (phrase: string): number => {
    const needle = normalise(phrase).split(' ').filter(Boolean);
    for (let i = 0; i <= normalised.length - needle.length; i++) {
      let hit = true;
      for (let j = 0; j < needle.length; j++) {
        if (normalised[i + j] !== needle[j]) {
          hit = false;
          break;
        }
      }
      if (hit) return i;
    }
    throw new Error(
      `Phrase "${phrase}" is not in the transcript. Scene anchors must match the narration.`,
    );
  };

  const timeOfPhrase = (phrase: string) => words[findPhrase(phrase)].start;

  return {
    WORDS: words,
    SPEECH_ENDS_AT: data.speechEndsAt,
    TRANSCRIPT_DURATION: data.duration,
    VOICEOVER_FILE: data.audio,
    IS_ESTIMATED: data.estimated === true,
    SUBTITLE_LINES: buildLines(words),
    findPhrase,
    timeOfPhrase,
    /** Picture leads sound: the cut lands just before the words that go with it. */
    cutFrameFor: (phrase: string, lead = 0.34) =>
      Math.max(0, sec(timeOfPhrase(phrase) - lead)),
    isEmphasised: (word: string) => emphasised.has(normalise(word).trim()),
  };
};
