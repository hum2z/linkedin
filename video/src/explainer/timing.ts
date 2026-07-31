import {SPEECH_ENDS_AT, TRANSCRIPT_DURATION, cutFrameFor, sec} from './transcript';

/**
 * ─────────────────────────────────────────────────────────────────────────────
 * ONE PLACE FOR THE WHOLE EDIT
 * ─────────────────────────────────────────────────────────────────────────────
 * Scenes are not given durations. Each one is anchored to the words it belongs
 * to, and runs until the next scene's words begin. Re-record the voiceover,
 * regenerate the transcript, and every cut in the video moves with it.
 *
 * To change what a scene covers, move its anchor — the phrase must appear in
 * scripts/narration.txt.
 */
const SCENE_ANCHORS = [
  {id: 'HOOK', anchor: 'Let me show you'},
  {id: 'PROBLEM', anchor: 'You probably get dozens'},
  {id: 'BURIED', anchor: "And it's usually buried"},
  {id: 'INTRO', anchor: 'So I built Life Admin'},
  {id: 'EMAIL_TRIGGER', anchor: 'The workflow checks the inbox'},
  {id: 'AI_PROCESSING', anchor: 'It sends the email through'},
  {id: 'EXTRACTION', anchor: 'Instead of keeping all the'},
  {id: 'SUMMARY', anchor: "Once that's extracted"},
  {id: 'BEFORE_AFTER', anchor: 'And this is the part'},
  {id: 'COMPARISON', anchor: 'So this is the original'},
  {id: 'FINAL', anchor: "The goal isn't to replace"},
  {id: 'CLOSING', anchor: "And that's basically what Life Admin"},
] as const;

export type SceneId = (typeof SCENE_ANCHORS)[number]['id'] | 'CTA';

export type SceneSlot = {from: number; duration: number};

const starts = SCENE_ANCHORS.map((s) => cutFrameFor(s.anchor));
/** the end card comes up just after the last word */
const ctaStart = sec(SPEECH_ENDS_AT + 0.2);
const total = sec(TRANSCRIPT_DURATION);

export const SCENES = SCENE_ANCHORS.reduce(
  (acc, scene, i) => {
    const from = starts[i];
    const next = i + 1 < starts.length ? starts[i + 1] : ctaStart;
    acc[scene.id] = {from, duration: next - from};
    return acc;
  },
  {CTA: {from: ctaStart, duration: total - ctaStart}} as Record<
    SceneId,
    SceneSlot
  >,
);

export const TOTAL_DURATION = total;

/** First frame of the film is black-ish; the picture fades up over this. */
export const OPENING_FADE = sec(0.5);
