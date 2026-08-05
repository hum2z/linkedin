# Life Admin — video (Remotion)

Three vertical (1080 × 1920) films for two automations, sharing one visual
system, one camera, and one way of building an edit: the narration is written
first, the voice is generated from it, and every cut in the film is anchored to
the words rather than to a timecode.

| Composition id | Length | What it is |
| --- | --- | --- |
| `JobTracker` | 81.8s | Job-application follow-up tracker: the form, the n8n canvas, the sheet, the day-7 reminder. Narrated, with music |
| `LifeAdminExplainer` | 88.7s | Life Admin: the problem, the workflow, before/after, why it's useful. Narrated |
| `LifeAdmin` | ~25s | Short Life Admin product film — no voice, cut for a feed |

---

## Run it

```bash
cd video
npm install
```

**Render the job tracker:**

```bash
npx remotion render JobTracker out/job-tracker.mp4
```

**Render the Life Admin explainer:**

```bash
npx remotion render LifeAdminExplainer out/life-admin-explainer.mp4
```

**Render the short film:**

```bash
npx remotion render LifeAdmin out/life-admin.mp4
```

Those are the whole commands — codec, quality and timeouts are set in
`remotion.config.ts`. Output is H.264, CRF 16, 30 fps, 1080 × 1920.

**Preview and scrub** (the fastest way to tune anything):

```bash
npm run studio
```

Useful while iterating on one scene:

```bash
npx remotion still LifeAdminExplainer out/frame.png --frame=1350
npx remotion render LifeAdminExplainer out/scene.mp4 --frames=1200-1480
```


---

## The job-tracker film

A ~82s explainer for the job-application follow-up tracker.

**Everything on screen is a real capture of the thing running.** No stock, no
generated footage, nothing staged. The four assets in `public/assets/jobs/` were
lifted out of the source recording (`scripts/jobs/README.md` has the exact
crops):

| File | What it is |
| --- | --- |
| `workflow.mp4` | the n8n canvas, panning across both branches (ping-pongs so it loops without a jump) |
| `workflow-still.png` | one frame of the same canvas, held still so a node can be pointed at |
| `form.mp4` | the intake form being filled in — Company, Role, Job Link, Notes |
| `sheet.mp4` | the row landing in the Google Sheet, follow-up draft and all |
| `reminder.png` | the day-7 reminder, with the message already written |

Every claim in the narration is visible in one of those: the form fields, the
node names (`Groq - Draft Follow-up & Analyze`, `Daily 9AM Check`,
`Send Follow-up Reminder`, `Update Status to Reminder Sent`), the sheet columns
(`applied_date`, `follow_up_date`, `status`, `follow_up_draft`) and the row
itself — applied 2026-08-04, follow-up due 2026-08-11, exactly seven days.

Its narration lives in `scripts/jobs/`, built the same way as the other film:

```bash
npm run voiceover:jobs     # clips → public/audio/jobs-voiceover.mp3 + word timings
npm run music              # writes public/audio/jobs-music.mp3
npm run build:jobs         # renders it
```

### The music

`scripts/build-music.mjs` synthesises the bed rather than licensing one: a slow
three-chord pad (Am → F → C), each chord a stack of sine partials with its own
tremolo rate so the texture drifts instead of sitting still, low-passed hard so
it lives under a voice. No rhythm on purpose — a pulse would fight the edit.

It is written at −18 LUFS and the composition sits it ~12 dB under the
narration. Change `MUSIC_GAIN` in `JobTrackerVideo.tsx` to taste, or swap
`public/audio/jobs-music.mp3` for a track of your own.

---

## The Life Admin voiceover

The narration is already generated and in the repo:

- **Voice:** *Youthful Male Narrator* (Fish Audio public library, voice id
  `7e5102e4f5ff4339bc8ad0692279436c`) — young, conversational, narration/
  educational. Not a cloned voice of anyone.
- **Pace:** 233 words at **165 wpm**, which is the raw voice slowed to 0.878×
  (it reads at ~197 wpm on its own). Pitch is preserved.
- `public/audio/voiceover.mp3` — the assembled track, loudness-normalised to
  −16 LUFS.
- `src/data/transcript.json` — real per-sentence timings, `"estimated": false`.

### How it was built, and how to redo it

`scripts/narration.txt` is the source of truth for the words. One audio clip per
sentence lives in `scripts/voice-clips/` (`001.mp3` … `019.mp3`, sorted in
order), and:

```bash
npm run voiceover
```

trims the silence off each clip, paces them to hit the target length, joins them
with a measured breath between sentences and a longer one between paragraphs,
normalises the result, and writes both the mp3 and the word timings.

Per-sentence clips rather than one long take is what makes every scene cut land
exactly on the words it belongs to — no forced aligner needed, and the pauses
are set here rather than being whatever the voice happened to do.

**To change the voice:** regenerate the clips with any TTS (one file per line of
`narration.txt`, named so they sort in order), drop them in `scripts/voice-clips/`
and run `npm run voiceover` again. Nothing else in the project changes.

**To change the words:** edit `scripts/narration.txt`, regenerate the clips for
the lines you changed, and run `npm run voiceover`.

Knobs at the top of `scripts/build-voiceover.mjs`:

```js
const TARGET_TOTAL   = 89;    // finished video length in seconds
const LEAD_IN        = 1.0;   // silence before the first word
const TAIL           = 3.2;   // how long the end card holds
const GAP_SENTENCE   = 0.22;  // breath between sentences
const GAP_PARAGRAPH  = 0.5;   // breath between paragraphs
```

The speaking rate is derived, not set: the clips are stretched or compressed by
whatever it takes to fit `TARGET_TOTAL`. Raise the target and the voice slows
down. The script prints the resulting words-per-minute so you can see where it
landed.

### Using your own recording instead

Record the script in one take, save it as `public/audio/voiceover.mp3`, and
replace `src/data/transcript.json` with real word timings — e.g. with
[Whisper](https://github.com/openai/whisper):

```bash
whisper public/audio/voiceover.mp3 --model small --word_timestamps True --output_format json
```

reshaped into:

```json
{
  "estimated": false,
  "audio": "audio/voiceover.mp3",
  "speechEndsAt": 85.5,
  "duration": 88.7,
  "words": [
    {"word": "Let", "start": 1.0, "end": 1.26},
    {"word": "me", "start": 1.26, "end": 1.44}
  ]
}
```

- `speechEndsAt` — when the last word finishes; the end card comes up just after.
- `duration` — total video length; `durationInFrames` is read from this.
- `words` — in order, punctuation kept on the word (`"day,"`, `"works."`).
  Punctuation is what breaks the subtitles into lines.

Every cut, callout and subtitle is derived from that file. The scenes are
anchored to *phrases*, not timestamps — `timing.ts` looks up "So I built Life
Admin" in the transcript and starts the intro scene there — so a slower or faster
read simply moves every cut with it.

`npm run transcript` regenerates *estimated* timings and a silent placeholder
from `narration.txt` alone, if you ever want to work without audio again.

---

## Replacing the three assets

Everything media-related is behind **one file**, `src/assets.ts`. Drop
replacements into `public/assets/` with the same names:

| | File | Note |
| --- | --- | --- |
| **BEFORE_EMAIL** | `public/assets/before-email.jpg` | update `width`/`height` in `src/assets.ts` if the dimensions change |
| **AFTER_EMAIL** | `public/assets/after-email.jpg` | same |
| **WORKFLOW_RECORDING** | `public/assets/workflow.mp4` | same |

Two files hold measurements taken off those assets — re-measure only if you
re-shoot them:

- `src/explainer/marks.ts` — the four nodes the tour visits (in the recording's
  normalised space) and the lines to highlight on each screenshot.
- `src/explainer/tour.ts` — which second of the recording each section of the
  tour plays from, and the camera moves for it.

---

## How the explainer is put together

```
src/explainer/
  ExplainerVideo.tsx    the timeline — twelve slots, no hardcoded frames
  timing.ts             scene boundaries, derived from narration anchors
  transcript.ts         loads the word timings; builds the subtitle lines
  marks.ts              where things are on the screenshots and the recording
  tour.ts               the four workflow sections and their camera moves
  components/
    Voiceover           the audio track (add music/SFX here)
    AnimatedSubtitle    2–5 words at a time, current word lifted out
    Callout / MiniChip  "2 · AI ANALYSIS / Understands the email", and the small labels
    WorkflowSection     recording + camera + node highlight + callout (scenes 5–8)
    EmailShot           a screenshot the camera can move over
    BeforeAfterCompare  the two messages side by side at the same width
    FlowDiagram         EMAIL → AI → IMPORTANT INFORMATION → SUMMARY
    EndCard             the close
  scenes/               one file per scene, each takes its duration as a prop
```

and shared with the short film:

```
src/
  theme.ts         colours, type, radii, safe margins, the embedded font
  anim.ts          easing curves, ramps, springs, the camera samplers
  components/      Backdrop · CameraStage · WorkflowFrame · NodeHighlight
                   EmailWindow · DataPulse · TextReveal · Tag · Logo
  fonts/inter.ts   GENERATED — Inter inlined as a data URI
```

The recording is 16 seconds and the tour is nearly forty, so it is cut into four
sections that run *forwards* through the footage — the execution log behind the
nodes keeps moving in the right direction across the cuts.

The font is embedded rather than fetched so a render never depends on the
network. To regenerate it after swapping the woff2 in `public/fonts`:

```bash
node -e "const fs=require('fs');console.log(fs.readFileSync('public/fonts/inter-latin-variable.woff2').toString('base64'))"
```

and paste the output into `src/fonts/inter.ts`.

---

## Sound

The narration is mixed at −16 LUFS with peaks just under −1.5 dBTP, which is
where social platforms want it. Nothing else is played, and the edit leaves
obvious holes for effects:

| beat | roughly (Life Admin explainer) |
| --- | --- |
| notification / email arrivals | 0–19s |
| cut to the product | 22s |
| node activation ×4 | 26s · 34s · 40s · 49s |
| the compression into the summary | 56s |
| panels landing side by side | 64–70s |
| the flow chain building | 73–78s |
| end card | 86s |

Add them as extra `<Audio>` tags in `components/Voiceover.tsx` and keep them
well under the voice. That component also carries a 1.41× gain — the clip is
mono and Remotion splits it across two channels on the way out, which costs
exactly 3 dB.

---

## A note on claims

Nothing in either video asserts a speed, a percentage or a time saved, and no
workflow step is described that isn't visible in the recording. The four nodes
named on screen are the real ones — *Gmail Trigger → Extract Email Metadata*,
*Groq Extract*, *Parse & Validate JSON*, *Build + Send Notification Email*.
Every value shown in the before/after (`AED 12,569`, `Due: 2026-08-03`,
`Pay outstanding school fee`, `[HIGH] BILL`) is transcribed from the supplied
screenshots. The category chips in the problem scene ("PAYMENT DEADLINE",
"EVENT", "APPOINTMENT", "DOCUMENT") illustrate the narration's list of the kinds
of email that arrive — they are not claims about the message on screen.
