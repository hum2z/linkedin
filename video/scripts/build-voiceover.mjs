/**
 * Assembles the narration from one audio clip per sentence, and writes the
 * word timings the whole video is built from.
 *
 *   scripts/voice-clips/001.mp3 … NNN.mp3   one clip per line of narration.txt
 *          ↓
 *   public/audio/voiceover.mp3              trimmed, paced, joined
 *   src/data/transcript.json                real per-sentence timings
 *
 * Why per sentence: it makes every scene cut land exactly on the words it
 * belongs to without needing a forced aligner, and it lets the pacing between
 * sentences be set here rather than being whatever the voice happened to do.
 *
 * Usage:
 *   npm run voiceover            the Life Admin explainer
 *   npm run voiceover:jobs       the job-tracker explainer
 *
 * or directly, for any other set:
 *   node scripts/build-voiceover.mjs --dir=scripts/jobs \
 *        --audio=audio/jobs-voiceover.mp3 --transcript=jobs-transcript.json \
 *        --target=82
 *
 * To change the voice, regenerate the clips with any TTS (one file per
 * sentence, in order) and run this again. Nothing else changes.
 */
import {execFileSync} from 'node:child_process';
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');

const arg = (name, fallback) => {
  const hit = process.argv.find((a) => a.startsWith(`--${name}=`));
  return hit ? hit.slice(name.length + 3) : fallback;
};

/** Which narration is being built. */
const sourceDir = join(root, arg('dir', 'scripts'));
const clipsDir = join(sourceDir, 'voice-clips');
const narrationFile = join(sourceDir, 'narration.txt');
const audioOut = join(root, 'public', arg('audio', 'audio/voiceover.mp3'));
const transcriptOut = join(root, 'src/data', arg('transcript', 'transcript.json'));
const workDir = join(root, 'scripts/.voiceover-build');

/** How long the finished video should be, in seconds. */
const TARGET_TOTAL = Number(arg('target', '89'));
/** Silence before the first word. */
const LEAD_IN = 1.0;
/** How long the end card holds after the last word. */
const TAIL = 3.2;
/** Breath between sentences, and between paragraphs. */
const GAP_SENTENCE = 0.22;
const GAP_PARAGRAPH = 0.5;

/** Anything quieter than this at the head or tail of a clip is cut. */
const TRIM =
  'silenceremove=start_periods=1:start_silence=0:start_threshold=-45dB:detection=peak,' +
  'areverse,' +
  'silenceremove=start_periods=1:start_silence=0:start_threshold=-45dB:detection=peak,' +
  'areverse';

const SAMPLE_RATE = 44100;
const BYTES_PER_SECOND = SAMPLE_RATE * 2; // mono, s16le

const ffmpeg = (await import('ffmpeg-static')).default;
const run = (args) =>
  execFileSync(ffmpeg, ['-hide_banner', '-loglevel', 'error', '-y', ...args]);

/** Sample-accurate: read it off the size of the PCM data. */
const wavSeconds = (file) => (statSync(file).size - 44) / BYTES_PER_SECOND;

// ── the script ──────────────────────────────────────────────────────────────

const raw = readFileSync(narrationFile, 'utf8');
const paragraphs = raw
  .split('\n')
  .filter((line) => !line.trimStart().startsWith('#'))
  .join('\n')
  .split(/\n\s*\n/)
  .map((p) => p.trim())
  .filter(Boolean);

/** One entry per sentence, in the order the clips are numbered. */
const sentences = [];
paragraphs.forEach((paragraph, pIndex) => {
  paragraph
    .split('\n')
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .forEach((text) => sentences.push({text, paragraph: pIndex}));
});

const clips = readdirSync(clipsDir)
  .filter((f) => /\.(mp3|wav|m4a|ogg)$/i.test(f))
  .sort();

if (clips.length !== sentences.length) {
  throw new Error(
    `${narrationFile} has ${sentences.length} sentences but its voice-clips folder has ${clips.length} clips. There must be exactly one clip per sentence, named so they sort in order.`,
  );
}

// ── pass 1: trim each clip and measure it ───────────────────────────────────

rmSync(workDir, {recursive: true, force: true});
mkdirSync(workDir, {recursive: true});

const measured = sentences.map((sentence, i) => {
  const out = join(workDir, `raw-${String(i).padStart(3, '0')}.wav`);
  run([
    '-i',
    join(clipsDir, clips[i]),
    '-af',
    TRIM,
    '-ar',
    String(SAMPLE_RATE),
    '-ac',
    '1',
    '-c:a',
    'pcm_s16le',
    out,
  ]);
  return {...sentence, clip: clips[i], rawSeconds: wavSeconds(out), file: out};
});

const rawSpeech = measured.reduce((sum, s) => sum + s.rawSeconds, 0);

// ── work out the pace ───────────────────────────────────────────────────────

const gaps = measured
  .slice(1)
  .map((s, i) =>
    s.paragraph === measured[i].paragraph ? GAP_SENTENCE : GAP_PARAGRAPH,
  );
const gapTotal = gaps.reduce((a, b) => a + b, 0);

const budget = TARGET_TOTAL - LEAD_IN - TAIL - gapTotal;
/** >1 speeds the voice up, <1 slows it down. atempo is pitch-preserving. */
const tempo = Math.min(Math.max(rawSpeech / budget, 0.5), 2);

// ── pass 2: pace each clip and lay out the timeline ─────────────────────────

let cursor = LEAD_IN;
const timeline = measured.map((sentence, i) => {
  const out = join(workDir, `pace-${String(i).padStart(3, '0')}.wav`);
  run(['-i', sentence.file, '-filter:a', `atempo=${tempo.toFixed(6)}`, '-c:a', 'pcm_s16le', out]);
  const seconds = wavSeconds(out);
  const entry = {...sentence, file: out, seconds, start: cursor, end: cursor + seconds};
  cursor = entry.end + (gaps[i] ?? 0);
  return entry;
});

const speechEndsAt = timeline[timeline.length - 1].end;
const total = speechEndsAt + TAIL;

// ── join it all together ────────────────────────────────────────────────────

const silence = (seconds, name) => {
  const out = join(workDir, name);
  run([
    '-f',
    'lavfi',
    '-i',
    `anullsrc=r=${SAMPLE_RATE}:cl=mono`,
    '-t',
    seconds.toFixed(4),
    '-c:a',
    'pcm_s16le',
    out,
  ]);
  return out;
};

const parts = [silence(LEAD_IN, 'lead.wav')];
timeline.forEach((entry, i) => {
  parts.push(entry.file);
  if (gaps[i] !== undefined) parts.push(silence(gaps[i], `gap-${i}.wav`));
});
parts.push(silence(TAIL, 'tail.wav'));

const listFile = join(workDir, 'concat.txt');
writeFileSync(
  listFile,
  parts.map((p) => `file '${p.replace(/'/g, "'\\''")}'`).join('\n') + '\n',
);

mkdirSync(dirname(audioOut), {recursive: true});
run([
  '-f',
  'concat',
  '-safe',
  '0',
  '-i',
  listFile,
  '-af',
  'loudnorm=I=-16:TP=-1.5:LRA=11',
  '-c:a',
  'libmp3lame',
  '-q:a',
  '2',
  audioOut,
]);

// ── word timings ────────────────────────────────────────────────────────────

/**
 * Within a sentence the words are spread by how long they take to say, with a
 * little extra held at commas. The sentence boundaries themselves are measured,
 * so this only ever has to be right over a few seconds at a time.
 */
const wordWeight = (word) => 1.6 + word.replace(/[^\w']/g, '').length * 0.55;
const pauseWeight = (word) => (/[,;:—-]$/.test(word) ? 2.1 : 0);

const words = [];
timeline.forEach((sentence) => {
  const tokens = sentence.text.split(' ');
  const weights = tokens.map(
    (word, i) =>
      wordWeight(word) + (i < tokens.length - 1 ? pauseWeight(word) : 0),
  );
  const totalWeight = weights.reduce((a, b) => a + b, 0);
  const perWeight = sentence.seconds / totalWeight;

  let t = sentence.start;
  tokens.forEach((word, i) => {
    const spoken = wordWeight(word) * perWeight;
    words.push({
      word,
      start: Number(t.toFixed(3)),
      end: Number((t + spoken).toFixed(3)),
    });
    t += weights[i] * perWeight;
  });
});

mkdirSync(dirname(transcriptOut), {recursive: true});
writeFileSync(
  transcriptOut,
  JSON.stringify(
    {
      estimated: false,
      audio: arg('audio', 'audio/voiceover.mp3'),
      speechEndsAt: Number(speechEndsAt.toFixed(3)),
      duration: Number(total.toFixed(3)),
      words,
    },
    null,
    2,
  ) + '\n',
);

rmSync(workDir, {recursive: true, force: true});

const wpm = (words.length / (speechEndsAt - LEAD_IN)) * 60;
console.log(
  `${sentences.length} lines · ${words.length} words · tempo ${tempo.toFixed(
    3,
  )} · ${wpm.toFixed(0)} wpm · speech ends ${speechEndsAt.toFixed(
    1,
  )}s · video ${total.toFixed(1)}s`,
);
