import {staticFile} from 'remotion';

/**
 * ─────────────────────────────────────────────────────────────────────────────
 * THE ONLY PLACE THAT POINTS AT YOUR MEDIA
 * ─────────────────────────────────────────────────────────────────────────────
 * Drop replacements into `public/assets/` with the same three filenames and
 * nothing else in the project needs to change. If your new files have different
 * dimensions, update the numbers below — the camera works in normalised
 * coordinates, so it re-frames itself.
 */

/** The long, original email. `public/assets/before-email.jpg` */
export const BEFORE_EMAIL = {
  src: staticFile('assets/before-email.jpg'),
  width: 660,
  height: 584,
};

/** The Life Admin summary email. `public/assets/after-email.jpg` */
export const AFTER_EMAIL = {
  src: staticFile('assets/after-email.jpg'),
  width: 650,
  height: 396,
};

/** The workflow screen recording. `public/assets/workflow.mp4` */
export const WORKFLOW_RECORDING = {
  src: staticFile('assets/workflow.mp4'),
  width: 1860,
  height: 710,
  /**
   * Where in the recording the tour starts, in seconds. The first ~2s of this
   * capture is the canvas settling before the run, so we skip it.
   */
  startAtSeconds: 2.0,
  /** Gentle speed-up so the whole run fits the scene and reads as brisk. */
  playbackRate: 1.5,
};
