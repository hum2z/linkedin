import {Easing, interpolate, spring} from 'remotion';

/** The four curves the whole film uses. Nothing moves linearly. */
export const EASE = {
  /** entrances — quick off the line, long settle */
  out: Easing.bezier(0.16, 1, 0.3, 1),
  /** exits — leaves with intent */
  in: Easing.bezier(0.7, 0, 0.84, 0),
  /** camera moves — heavy body, slow to start and stop */
  camera: Easing.bezier(0.5, 0.0, 0.12, 1),
  soft: Easing.bezier(0.33, 0, 0.15, 1),
};

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** 0 → 1 over [from, from+len], eased. */
export const ramp = (
  frame: number,
  from: number,
  len: number,
  easing = EASE.out,
) =>
  interpolate(frame, [from, from + len], [0, 1], {
    easing,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

/** Fade a scene in at its head and out at its tail. */
export const sceneFade = (
  frame: number,
  duration: number,
  inLen = 6,
  outLen = 8,
) =>
  Math.min(
    interpolate(frame, [0, inLen], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: EASE.soft,
    }),
    interpolate(frame, [duration - outLen, duration], [1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: EASE.soft,
    }),
  );

export const springAt = ({
  frame,
  fps,
  delay = 0,
  damping = 200,
  stiffness = 110,
  mass = 1,
}: {
  frame: number;
  fps: number;
  delay?: number;
  damping?: number;
  stiffness?: number;
  mass?: number;
}) =>
  spring({
    frame: frame - delay,
    fps,
    config: {damping, stiffness, mass},
  });

/** ── Virtual camera ──────────────────────────────────────────────────────── */

export type CamKey = {
  /** frame this keyframe is reached on */
  at: number;
  /** normalised point in the stage that should sit at the centre of frame */
  x: number;
  y: number;
  /** stage scale */
  s: number;
  easing?: (n: number) => number;
};

export type CamState = {x: number; y: number; s: number};

/** Samples a camera path. Holds the first/last keyframe outside the range. */
export const sampleCamera = (frame: number, keys: CamKey[]): CamState => {
  const first = keys[0];
  if (frame <= first.at) return {x: first.x, y: first.y, s: first.s};

  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i];
    const b = keys[i + 1];
    if (frame <= b.at) {
      const t = interpolate(frame, [a.at, b.at], [0, 1], {
        easing: b.easing ?? EASE.camera,
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
      return {x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), s: lerp(a.s, b.s, t)};
    }
  }

  const last = keys[keys.length - 1];
  return {x: last.x, y: last.y, s: last.s};
};

/**
 * A spring-driven move between two shots. Heavy and slow to settle, so the
 * camera always feels like it has mass.
 */
export const springCamera = ({
  frame,
  fps,
  from,
  to,
  delay = 0,
  damping = 200,
  stiffness = 42,
  mass = 1.1,
}: {
  frame: number;
  fps: number;
  from: CamState;
  to: CamState;
  delay?: number;
  damping?: number;
  stiffness?: number;
  mass?: number;
}): CamState => {
  const p = spring({
    frame: frame - delay,
    fps,
    config: {damping, stiffness, mass},
  });
  return {
    x: lerp(from.x, to.x, p),
    y: lerp(from.y, to.y, p),
    s: lerp(from.s, to.s, p),
  };
};

/**
 * A camera is never perfectly still — a few pixels of drift keeps the frame
 * alive without anyone noticing why.
 */
export const drift = (frame: number, amount = 5, speed = 0.014) => ({
  x: Math.sin(frame * speed) * amount,
  y: Math.cos(frame * speed * 0.73) * amount * 0.6,
});
