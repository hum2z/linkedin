import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {EASE, ramp, sampleCamera} from '../../anim';
import {BEFORE_EMAIL} from '../../assets';
import {SOURCE_EMAIL} from '../../content';
import {hexA, theme} from '../../theme';
import {Callout} from '../components/Callout';
import {EmailShot, wideShot} from '../components/EmailShot';

/**
 * The whole message at once. No highlight, no crop — the point is the volume
 * of it, so the only thing added is a label naming what you are looking at.
 */
export const E3Buried: React.FC<{duration: number}> = ({duration}) => {
  const frame = useCurrentFrame();

  const wide = wideShot(BEFORE_EMAIL);
  const cam = sampleCamera(frame, [
    {at: 0, x: wide.x, y: wide.y, s: wide.s * 1.06},
    {at: duration, x: wide.x, y: wide.y, s: wide.s * 0.96, easing: EASE.soft},
  ]);

  const label = ramp(frame, 8, 14, EASE.out);

  return (
    <EmailShot
      image={BEFORE_EMAIL}
      title={SOURCE_EMAIL.subject}
      cam={cam}
      glow={0.5}
    >
      <AbsoluteFill
        style={{
          alignItems: 'center',
          justifyContent: 'flex-start',
          paddingTop: 1195,
        }}
      >
        <Callout
          title="TOO MUCH INFORMATION"
          subtitle="The useful part is in there somewhere"
          progress={label}
          align="center"
          style={{
            borderLeft: 'none',
            border: `1px solid ${hexA(theme.color.warn, 0.3)}`,
          }}
        />
      </AbsoluteFill>
    </EmailShot>
  );
};
