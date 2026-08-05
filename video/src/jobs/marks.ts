/**
 * Measured off `workflow-still.png` (1080 × 748), as normalised rects.
 * Re-measure if the still is replaced.
 *
 * These are the real node names in the canvas — the video never labels a step
 * the workflow does not have.
 */
export const NODES = {
  /** branch one: what happens the moment the form is submitted */
  submitted: {x: 0.082, y: 0.3, w: 0.15, h: 0.3},
  groq: {x: 0.605, y: 0.3, w: 0.155, h: 0.3},
  parse: {x: 0.866, y: 0.28, w: 0.155, h: 0.26},
  /** branch two: what happens every morning */
  dailyCheck: {x: 0.082, y: 0.67, w: 0.15, h: 0.26},
  due: {x: 0.605, y: 0.67, w: 0.155, h: 0.26},
  reminder: {x: 0.866, y: 0.69, w: 0.155, h: 0.3},
};

/** What the form asks for, in the order the fields appear. */
export const FORM_FIELDS = ['COMPANY', 'ROLE', 'JOB LINK', 'NOTES'];

/** Columns visible in the sheet, in the order they sit in the row. */
export const SHEET_COLUMNS = [
  'applied_date',
  'follow_up_date',
  'status',
  'follow_up_draft',
];

/** The row on screen. Transcribed from the capture — do not embellish. */
export const SHEET_ROW = {
  company: 'Apple',
  role: 'Technician',
  applied: '2026-08-04',
  followUp: '2026-08-11',
  status: 'Applied',
};

/** The stack, as it actually is. */
export const STACK = ['n8n', 'Google Sheets', 'Groq'];
