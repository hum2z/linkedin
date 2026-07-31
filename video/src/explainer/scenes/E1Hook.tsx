import React from 'react';
import {useCurrentFrame} from 'remotion';
import {EASE, ramp, sampleCamera} from '../../anim';
import {BEFORE_EMAIL} from '../../assets';
import {SOURCE_EMAIL} from '../../content';
import {EmailShot, focusShot} from '../components/EmailShot';
import {BEFORE_MARKS} from '../marks';
import {sec} from '../transcript';

/**
 * We open inside the email, already too close to read comfortably, and drift
 * down it. Two things light up on the way — the amount and the date — because
 * those are the two things in this message that actually matter.
 */
export const E1Hook: React.FC<{duration: number}> = ({duration}) => {
  const frame = useCurrentFrame();

  const cam = sampleCamera(frame, [
    {at: 0, ...focusShot(BEFORE_EMAIL, 0.26, 1.06)},
    {at: sec(2.6), ...focusShot(BEFORE_EMAIL, 0.34, 1.14), easing: EASE.soft},
    {at: duration, ...focusShot(BEFORE_EMAIL, 0.44, 1.26), easing: EASE.soft},
  ]);

  return (
    <EmailShot
      image={BEFORE_EMAIL}
      title={SOURCE_EMAIL.subject}
      cam={cam}
      highlights={[
        {...BEFORE_MARKS.subject, progress: ramp(frame, sec(0.9), 12, EASE.out)},
        {...BEFORE_MARKS.amount, progress: ramp(frame, sec(2.9), 12, EASE.out)},
        {
          ...BEFORE_MARKS.deadline,
          progress: ramp(frame, sec(4.3), 12, EASE.out),
        },
      ]}
    />
  );
};
