import {SPEECH_ENDS_AT, TRANSCRIPT_DURATION, cutFrameFor, sec} from './transcript';

/**
 * ─────────────────────────────────────────────────────────────────────────────
 * ONE PLACE FOR THE WHOLE EDIT
 * ─────────────────────────────────────────────────────────────────────────────
 * No scene is given a duration. Each is anchored to the words it belongs to and
 * runs until the next scene's words begin, so re-recording the narration
 * re-cuts the film.
 */
const SCENE_ANCHORS = [
  {id: 'HOOK', anchor: 'Applying for jobs'},
  {id: 'PROBLEM', anchor: 'You apply on a Tuesday'},
  {id: 'BUILD', anchor: 'So I built the thing'},
  {id: 'FORM', anchor: 'When I apply'},
  {id: 'N8N', anchor: 'Everything after it runs'},
  {id: 'GROQ', anchor: 'It sends the application'},
  {id: 'SHEET', anchor: 'Then it appends the row'},
  {id: 'DAILY', anchor: 'Every morning at nine'},
  {id: 'REMINDER', anchor: "If something's due"},
  {id: 'SEND', anchor: 'I read it'},
  {id: 'LIMITS', anchor: "It doesn't apply for me"},
  {id: 'STACK', anchor: "It's n8n, one Google"},
] as const;

export type SceneId = (typeof SCENE_ANCHORS)[number]['id'] | 'CTA';
export type SceneSlot = {from: number; duration: number};

const starts = SCENE_ANCHORS.map((s) => cutFrameFor(s.anchor));
/** the end card comes up on the last line, not after it */
const ctaStart = cutFrameFor('If you want the workflow');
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
export const SPEECH_ENDS = SPEECH_ENDS_AT;
export const OPENING_FADE = sec(0.4);
