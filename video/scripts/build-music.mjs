/**
 * Writes the music bed for the job-tracker film.
 *
 *   public/audio/jobs-music.mp3
 *
 * It is synthesised here rather than licensed or generated: a slow three-chord
 * pad (Am → F → C), each chord a stack of sine partials with its own slow
 * tremolo rate so the texture drifts instead of sitting still. Low-passed hard, so it
 * lives underneath a voice and never competes with it. No rhythm on purpose —
 * a pulse would fight the edit.
 *
 * Usage: npm run music
 */
import {execFileSync} from 'node:child_process';
import {mkdirSync, rmSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const workDir = join(here, '.music-build');
const out = join(root, 'public/audio/jobs-music.mp3');

/** Long enough to cover the film with room to spare. */
const TOTAL = 86;
const CROSSFADE = 4;
const SAMPLE_RATE = 44100;

/**
 * Am → F → C. Each voice is [frequency, level, tremolo rate].
 * The top partials are quieter: it should read as warmth, not as notes.
 */
const CHORDS = [
  {
    name: 'Am',
    seconds: 40,
    voices: [
      [110.0, 0.5, 0.11],
      [164.81, 0.34, 0.14],
      [220.0, 0.26, 0.17],
      [329.63, 0.12, 0.1],
    ],
  },
  {
    name: 'F',
    seconds: 26,
    voices: [
      [87.31, 0.5, 0.12],
      [174.61, 0.32, 0.16],
      [220.0, 0.24, 0.1],
      [261.63, 0.12, 0.13],
    ],
  },
  {
    name: 'C',
    seconds: 28,
    voices: [
      [130.81, 0.46, 0.1],
      [196.0, 0.3, 0.15],
      [261.63, 0.22, 0.12],
      [329.63, 0.1, 0.18],
    ],
  },
];

const ffmpeg = (await import('ffmpeg-static')).default;
const run = (args) =>
  execFileSync(ffmpeg, ['-hide_banner', '-loglevel', 'error', '-y', ...args]);

rmSync(workDir, {recursive: true, force: true});
mkdirSync(workDir, {recursive: true});
mkdirSync(dirname(out), {recursive: true});

// ── one file per chord ──────────────────────────────────────────────────────

const chordFiles = CHORDS.map((chord, index) => {
  const inputs = [];
  const filters = [];

  chord.voices.forEach(([frequency, level, rate], i) => {
    inputs.push(
      '-f',
      'lavfi',
      '-i',
      `sine=frequency=${frequency}:duration=${chord.seconds}:sample_rate=${SAMPLE_RATE}`,
    );
    // each partial breathes at its own rate, so the stack never phase-locks
    filters.push(
      `[${i}:a]tremolo=f=${rate}:d=0.34,volume=${level}[v${i}]`,
    );
  });

  const mix = chord.voices.map((_, i) => `[v${i}]`).join('');
  const file = join(workDir, `chord-${index}.wav`);

  run([
    ...inputs,
    '-filter_complex',
    [
      ...filters,
      // sum, take the top off it, and give it a little space
      `${mix}amix=inputs=${chord.voices.length}:normalize=0[sum]`,
      `[sum]lowpass=f=1500,aecho=0.8:0.85:220|470:0.28|0.18,volume=0.6[outa]`,
    ].join(';'),
    '-map',
    '[outa]',
    '-ar',
    String(SAMPLE_RATE),
    '-ac',
    '1',
    '-c:a',
    'pcm_s16le',
    file,
  ]);
  return file;
});

// ── crossfade them into one bed ─────────────────────────────────────────────

let current = chordFiles[0];
for (let i = 1; i < chordFiles.length; i++) {
  const next = join(workDir, `join-${i}.wav`);
  run([
    '-i',
    current,
    '-i',
    chordFiles[i],
    '-filter_complex',
    `[0:a][1:a]acrossfade=d=${CROSSFADE}:c1=tri:c2=tri[outa]`,
    '-map',
    '[outa]',
    '-c:a',
    'pcm_s16le',
    next,
  ]);
  current = next;
}

// ── top and tail, and set the level ─────────────────────────────────────────

run([
  '-i',
  current,
  '-af',
  [
    `atrim=0:${TOTAL}`,
    'afade=t=in:st=0:d=2.5',
    `afade=t=out:st=${TOTAL - 4}:d=4`,
    // -18 LUFS in the file; the composition then sits it ~15 dB under the voice
    'loudnorm=I=-18:TP=-3:LRA=11',
  ].join(','),
  '-c:a',
  'libmp3lame',
  '-q:a',
  '3',
  out,
]);

rmSync(workDir, {recursive: true, force: true});
console.log(
  `music bed: ${CHORDS.map((c) => c.name).join(' → ')} · ${TOTAL}s · ${out}`,
);
