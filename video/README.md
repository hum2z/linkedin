# Life Admin — video (Remotion)

Two vertical (1080 × 1920) videos for **Life Admin**, the automation that reads
your inbox and sends back the part that actually matters. Both are built from
the same three assets and share one visual system.

| Composition id | Length | What it is |
| --- | --- | --- |
| `LifeAdminExplainer` | ~89s | Narrated breakdown: the problem, the workflow, what happens to an email, before/after, why it's useful |
| `LifeAdmin` | ~25s | Short product film — no voice, cut for a feed |

---

## Run it

```bash
cd video
npm install
```

**Render the explainer:**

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

## Replacing the voiceover

The explainer ships with a **silent placeholder** at
`public/audio/voiceover.mp3` and *estimated* word timings, so it renders and can
be judged before a voice exists. Two steps to make it real:

**1. Record or generate the narration.** The script is
`scripts/narration.txt` — that file is the source of truth for the words. Save
the result as `public/audio/voiceover.mp3`.

**2. Replace the word timings.** Every cut, callout and subtitle in the video is
derived from `src/data/transcript.json`, so this is the only other thing to
update. With [Whisper](https://github.com/openai/whisper) locally:

```bash
whisper public/audio/voiceover.mp3 --model small --word_timestamps True --output_format json
```

Then reshape it into the format below (any tool that gives you per-word start
and end times will do — the file is deliberately simple):

```json
{
  "estimated": false,
  "audio": "audio/voiceover.mp3",
  "speechEndsAt": 86.14,
  "duration": 89.34,
  "words": [
    {"word": "Let", "start": 1.0, "end": 1.26},
    {"word": "me", "start": 1.26, "end": 1.48}
  ]
}
```

- `speechEndsAt` — when the last word finishes. The end card comes up just after.
- `duration` — total video length. `durationInFrames` is read from this.
- `words` — in order, with punctuation kept on the word (`"day,"`, `"works."`).
  Punctuation is what breaks the subtitles into lines and paces the cuts.

Nothing else needs to change. The scenes are anchored to *phrases*, not
timestamps: `timing.ts` looks up "So I built Life Admin" in the transcript and
starts the intro scene there. A slower or faster read simply moves every cut
with it.

To go back to estimated timings after editing the script:

```bash
npm run transcript          # rewrites transcript.json + the silent placeholder
```

Adjust `SPEECH_SECONDS` in `scripts/make-transcript.mjs` to change the assumed
speaking rate (currently 233 words over 85.5s ≈ 164 wpm).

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

Only the voiceover is played. The video carries a silent AAC track when the
placeholder is in place, and the edit leaves obvious holes for effects:

| beat | roughly |
| --- | --- |
| notification / email arrivals | 0–19s |
| cut to the product | 22s |
| node activation ×4 | 26s · 34s · 40s · 49s |
| the compression into the summary | 56s |
| panels landing side by side | 64–70s |
| the flow chain building | 73–78s |
| end card | 86s |

Add them as extra `<Audio>` tags in `components/Voiceover.tsx` and keep them
well under the voice.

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
