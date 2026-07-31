import {BEFORE_HIGHLIGHTS} from '../content';

/**
 * Where things are on the two screenshots, as normalised rects on the image.
 * Measured off the supplied assets — if you swap a screenshot, re-measure here.
 */
export const BEFORE_MARKS = {
  subject: {x: 0.108, y: 0.108, w: 0.704, h: 0.04},
  amount: BEFORE_HIGHLIGHTS[0],
  deadline: BEFORE_HIGHLIGHTS[1],
};

export const AFTER_MARKS = {
  amount: {x: 0.098, y: 0.424, w: 0.155, h: 0.042},
  due: {x: 0.098, y: 0.468, w: 0.215, h: 0.042},
  action: {x: 0.098, y: 0.556, w: 0.34, h: 0.042},
};

/**
 * The four nodes the tour visits, in the recording's normalised space.
 * These are the real nodes in the workflow — nothing here is invented.
 */
export const NODES = {
  trigger: {x: 0.044, y: 0.261, w: 0.062, h: 0.086},
  ai: {x: 0.525, y: 0.223, w: 0.036, h: 0.086},
  extract: {x: 0.559, y: 0.222, w: 0.036, h: 0.086},
  send: {x: 0.952, y: 0.184, w: 0.072, h: 0.086},
};
