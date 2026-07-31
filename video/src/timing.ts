/**
 * Every duration in the film lives here. Change a number, the whole timeline
 * re-flows — no scene component hardcodes a start frame.
 */
export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;

/** seconds → frames */
export const s = (seconds: number) => Math.round(seconds * FPS);

export const SCENES = {
  /** 1 — notifications pile up until it is too much */
  overload: s(3.9),
  /** 2 — the pain, stated in three beats */
  pain: s(2.4),
  /** 3 — "Meet Life Admin" (shares a continuous camera with the workflow) */
  reveal: s(2.6),
  /** 4 — the camera tours the real workflow */
  workflow: s(6.2),
  /** 5 — long email collapses into the summary */
  beforeAfter: s(4.2),
  /** 6 — value proposition */
  value: s(2.6),
  /** 7 — logo + CTA + fade to black */
  cta: s(2.8),
} as const;

/** Scenes 3 and 4 are one continuous camera move through one mounted frame. */
export const PRODUCT_DURATION = SCENES.reveal + SCENES.workflow;

export const START = {
  overload: 0,
  pain: SCENES.overload,
  product: SCENES.overload + SCENES.pain,
  beforeAfter: SCENES.overload + SCENES.pain + PRODUCT_DURATION,
  value:
    SCENES.overload + SCENES.pain + PRODUCT_DURATION + SCENES.beforeAfter,
  cta:
    SCENES.overload +
    SCENES.pain +
    PRODUCT_DURATION +
    SCENES.beforeAfter +
    SCENES.value,
} as const;

export const TOTAL_DURATION = START.cta + SCENES.cta;
