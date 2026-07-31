/**
 * All copy and all coordinates that describe the supplied assets.
 *
 * RULE: everything in `summary` is transcribed verbatim from the supplied
 * "after" screenshot, and everything in `sourceEmail` from the "before"
 * screenshot. Nothing here is invented, and no performance claim is made
 * anywhere in the film.
 */

export const PRODUCT = {
  name: 'Life Admin',
  tagline: 'Your inbox, without the noise.',
  ctaLine: 'Turn your inbox into actions.',
  cta: 'DM me for the workflow.',
};

/** Scene 1 — the pile-up. Order is the order they arrive in. */
export const NOTIFICATIONS = [
  {sender: 'Billing', subject: 'Payment Due — Electricity Bill', time: 'now', tint: '#FFB86B', mark: 'B'},
  {sender: 'School Accounts', subject: 'School Fees — Payment Reminder', time: 'now', tint: '#6E7BFF', mark: 'S'},
  {sender: 'Calendar', subject: 'Event Reminder — Tomorrow', time: '1m', tint: '#5BE49B', mark: 'C'},
  {sender: 'Immigration Desk', subject: 'Important: Document Required', time: '2m', tint: '#FF7B92', mark: 'I'},
  {sender: 'Clinic', subject: 'Your appointment is confirmed', time: '4m', tint: '#5BE49B', mark: 'A'},
  {sender: 'Telecom', subject: 'Payment deadline approaching', time: '6m', tint: '#FFB86B', mark: 'T'},
  {sender: 'Landlord', subject: 'Tenancy renewal — action needed', time: '9m', tint: '#A5A9FF', mark: 'L'},
  {sender: 'Insurance', subject: 'Policy expires in 7 days', time: '11m', tint: '#FF7B92', mark: 'P'},
  {sender: 'Bank', subject: 'Statement ready — 3 items due', time: '14m', tint: '#6E7BFF', mark: 'B'},
  {sender: 'Nursery', subject: 'Form submission reminder', time: '18m', tint: '#FFB86B', mark: 'N'},
  {sender: 'Municipality', subject: 'Renewal notice — final week', time: '22m', tint: '#A5A9FF', mark: 'M'},
  {sender: 'Workshop', subject: 'Service due — book a slot', time: '26m', tint: '#5BE49B', mark: 'W'},
];

/** Scene 2 */
export const PAIN_LINES = [
  'Too many emails.',
  'Too many things\nto remember.',
  'Too much to\nkeep track of.',
];

/** Scene 6 */
export const VALUE_LINES = ['Read less.', 'Know more.', 'Do what matters.'];

/**
 * Scene 4 — the tour. Positions are normalised (0–1) coordinates inside the
 * recording, measured from the capture. `w`/`h` are the size of the highlight
 * box in the same normalised space.
 */
export const WORKFLOW_STOPS = [
  {
    label: 'NEW EMAIL',
    node: 'Gmail Trigger → Extract Email Metadata',
    x: 0.044,
    y: 0.261,
    w: 0.062,
    h: 0.086,
    labelSide: 'below' as const,
  },
  {
    label: 'AI ANALYSIS',
    node: 'Groq Extract',
    x: 0.525,
    y: 0.223,
    w: 0.036,
    h: 0.086,
    labelSide: 'below' as const,
  },
  {
    label: 'IMPORTANT DETAILS',
    node: 'Parse & Validate JSON',
    x: 0.559,
    y: 0.222,
    w: 0.036,
    h: 0.086,
    labelSide: 'below' as const,
  },
  {
    label: 'SUMMARY READY',
    node: 'Build + Send Notification Email',
    x: 0.952,
    y: 0.184,
    w: 0.072,
    h: 0.086,
    labelSide: 'below' as const,
  },
];

/** The line the data pulse travels along, in the recording's normalised space. */
export const FLOW_LINE = {y: 0.222, from: 0.03, to: 0.97};

/** Scene 5 — what to point at inside the long email, normalised to the image. */
export const BEFORE_HIGHLIGHTS = [
  {x: 0.107, y: 0.377, w: 0.133, h: 0.03}, // "AED 12,569"
  {x: 0.503, y: 0.443, w: 0.204, h: 0.03}, // "before 3rd August"
];

/** Transcribed from the supplied summary email. Do not embellish. */
export const SUMMARY = {
  priority: 'HIGH',
  type: 'BILL',
  title: 'Outstanding School Fee Payment',
  amount: 'AED 12,569',
  due: 'Due 2026-08-03',
  action: 'Pay outstanding school fee',
};

export const SOURCE_EMAIL = {
  subject: 'Outstanding School Fee Payment – AED 12,569',
  sender: 'Ayaan Ansari',
};
