# Life Admin — product film (Remotion)

A ~25 second vertical (1080 × 1920) product-launch film for **Life Admin**, the
automation that reads your inbox and sends back the part that actually matters.

Problem → overload → product → automation → transformation → value → CTA.

---

## Run it

```bash
cd video
npm install
```

**Preview / scrub in the studio** (best way to tune timing):

```bash
npm run studio
```

**Render the final video:**

```bash
npx remotion render LifeAdmin out/life-admin.mp4
```

That is the whole command — codec, quality and timeouts are already set in
`remotion.config.ts`. Output lands at `video/out/life-admin.mp4`
(H.264, CRF 16, 30 fps, 1080 × 1920, silent audio track so social platforms
accept it).

Other useful ones:

```bash
# a single frame, for checking a composition
npx remotion still LifeAdmin out/frame.png --frame=420

# a slice, while you are iterating on one scene
npx remotion render LifeAdmin out/scene5.mp4 --frames=453-579
```

---

## Replacing the three assets

Everything media-related is behind **one file**. Drop your files into
`public/assets/` using the same names and nothing else changes:

| What | File to replace | Referenced in |
| --- | --- | --- |
| **BEFORE_EMAIL** — the long original email | `public/assets/before-email.jpg` | `src/assets.ts` |
| **AFTER_EMAIL** — the Life Admin summary email | `public/assets/after-email.jpg` | `src/assets.ts` |
| **WORKFLOW_RECORDING** — the screen recording | `public/assets/workflow.mp4` | `src/assets.ts` |

If your replacements have **different dimensions**, update the `width`/`height`
next to each entry in `src/assets.ts`. The camera works in normalised (0–1)
coordinates, so it re-frames itself once the dimensions are right.

Two more things are measured off the current assets and live in
`src/content.ts`:

- `WORKFLOW_STOPS` — the four nodes the camera visits, as normalised positions
  inside the recording (currently *Gmail Trigger → Groq Extract → Parse &
  Validate JSON → Build + Send Notification Email*). Change these if you
  re-record the workflow with a different canvas position or zoom.
- `BEFORE_HIGHLIGHTS` — the two phrases that light up inside the long email
  (the amount and the deadline), as normalised rects on the image.

`src/assets.ts` also carries `startAtSeconds` and `playbackRate` for the
recording — the first two seconds of the current capture are the canvas
settling before the run, so they are skipped.

---

## Changing the timing

`src/timing.ts` is the single source of truth. Every scene start frame is
derived from the durations there, so you can lengthen a beat without touching a
scene:

```ts
export const SCENES = {
  overload:    s(3.9),   // 1 · notifications pile up
  pain:        s(2.4),   // 2 · "Too many emails."
  reveal:      s(2.6),   // 3 · "Meet Life Admin."
  workflow:    s(6.2),   // 4 · the camera tours the real workflow
  beforeAfter: s(4.2),   // 5 · long email → summary
  value:       s(2.6),   // 6 · "Read less. Know more."
  cta:         s(2.8),   // 7 · logo + CTA + fade to black
};
```

Scenes 3 and 4 are deliberately one continuous shot — the tour schedule inside
`S3S4Product` is derived from `workflow`'s length, so the four stops re-space
themselves automatically when you change it.

---

## How it is put together

```
src/
  Root.tsx             registers the <Composition>
  LifeAdminVideo.tsx   the timeline: seven <Sequence>s, no hardcoded frames
  timing.ts            fps, size, every scene duration + derived start frames
  theme.ts             colours, type, radii, safe margins, the embedded font
  content.ts           all copy + the measurements taken off the assets
  assets.ts            the only place that points at your media
  anim.ts              easing curves, ramps, springs, the camera sampler
  components/
    Backdrop           near-black room, one soft light, vignette, grain
    NotificationCard   a believable OS notification
    CameraStage        the virtual camera (centre a point, set a scale)
    WorkflowFrame      the application window the recording lives in
    NodeHighlight      spotlight + ring + label for one node
    DataPulse          one quiet pulse travelling the chain
    EmailWindow        a mail window that clips and scrolls a screenshot
    TextReveal         blur → sharp, rise, settle on a spring
    Tag / Logo         BEFORE/AFTER chips, the mark and wordmark
  scenes/              one file per scene, each takes its duration as a prop
  fonts/inter.ts       GENERATED — Inter inlined as a data URI
```

The font is embedded rather than fetched so a render never depends on the
network or a CDN. To regenerate it after swapping the woff2 in `public/fonts`:

```bash
node -e "const fs=require('fs');const b=fs.readFileSync('public/fonts/inter-latin-variable.woff2').toString('base64');console.log(b)"
```

and paste the output into `src/fonts/inter.ts`.

---

## Sound

No audio is generated. The animation is cut so effects drop straight onto the
visual beats:

| ~time | beat |
| --- | --- |
| 0.0–3.9s | each notification arrival (12 of them, accelerating), then the sweep |
| 3.9–6.3s | three type cuts |
| 6.3–8.9s | the product reveal |
| 8.9–15.1s | node activation ×4 (`NEW EMAIL`, `AI ANALYSIS`, `IMPORTANT DETAILS`, `SUMMARY READY`) |
| 15.1–19.3s | the collapse — the single loudest moment |
| 19.3–21.9s | three statements |
| 21.9–24.7s | CTA, then the fade |

---

## A note on claims

Nothing in the film asserts a speed, a percentage or a time saved. The only
process wording used is "Automatically processed". Every value shown in the
before/after — `AED 12,569`, `Due 2026-08-03`, `Pay outstanding school fee`,
`BILL · HIGH` — is transcribed from the supplied screenshots, and the workflow
footage is the real recording.
