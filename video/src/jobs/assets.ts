import {staticFile} from 'remotion';

/**
 * ─────────────────────────────────────────────────────────────────────────────
 * THE ONLY PLACE THAT POINTS AT THE JOB-TRACKER MEDIA
 * ─────────────────────────────────────────────────────────────────────────────
 * Every one of these is a real capture of the running automation, lifted out of
 * the source recording. Nothing here is generated, staged or stock — if a claim
 * is made in the narration, it is on screen in one of these files.
 */

/** The n8n canvas, panning across both branches. Cropped clean of captions. */
export const WORKFLOW_CLIP = {
  src: staticFile('assets/jobs/workflow.mp4'),
  width: 1080,
  height: 748,
  /** ping-pongs, so it loops without a jump */
  seconds: 7.0,
};

/** One frame of the same canvas, held still so a node can be pointed at. */
export const WORKFLOW_STILL = {
  src: staticFile('assets/jobs/workflow-still.png'),
  width: 1080,
  height: 748,
};

/** The intake form being filled in — Company, Role, Job Link, Notes. */
export const FORM_CLIP = {
  src: staticFile('assets/jobs/form.mp4'),
  width: 744,
  height: 1000,
  seconds: 3.4,
};

/** The row landing in the Google Sheet, with the drafted follow-up in it. */
export const SHEET_CLIP = {
  src: staticFile('assets/jobs/sheet.mp4'),
  width: 1080,
  height: 442,
  /** ping-pongs, so it loops without a jump */
  seconds: 4.0,
};

/** The reminder the workflow sends on day seven, draft already written. */
export const REMINDER_CARD = {
  src: staticFile('assets/jobs/reminder.png'),
  width: 940,
  height: 634,
};
