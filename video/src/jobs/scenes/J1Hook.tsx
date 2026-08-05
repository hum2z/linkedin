import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {EASE, ramp, sampleCamera} from '../../anim';
import {FORM_CLIP} from '../assets';
import {MediaShot} from '../components/MediaShot';
import {SCENES} from '../timing';
import {sec, timeOfPhrase} from '../transcript';

/**
 * Open on the easy half: a form being filled in. Then the colour drains out of
 * it on the words "falls apart", and it sinks out of the frame.
 */
export const J1Hook: React.FC<{duration: number}> = ({duration}) => {
  const frame = useCurrentFrame();
  const local = (seconds: number) => sec(seconds) - SCENES.HOOK.from;

  const turn = local(timeOfPhrase('Following up is where'));

  const cam = sampleCamera(frame, [
    {at: 0, x: 0.5, y: 0.5, s: 0.96},
    {at: turn, x: 0.5, y: 0.5, s: 1.03, easing: EASE.soft},
    {at: duration, x: 0.5, y: 0.46, s: 1.08, easing: EASE.soft},
  ]);

  /** the moment it stops being the easy part */
  const fall = ramp(frame, turn, sec(1.1), EASE.soft);

  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{
          filter: `saturate(${(1 - fall * 0.85).toFixed(3)}) brightness(${(
            1 - fall * 0.42
          ).toFixed(3)}) blur(${(fall * 3).toFixed(2)}px)`,
          transform: `translateY(${(fall * 70).toFixed(1)}px)`,
          opacity: 1 - fall * 0.35,
        }}
      >
        <MediaShot
          media={FORM_CLIP}
          stageWidth={604}
          cam={cam}
          offsetY={-150}
          glow={interpolate(fall, [0, 1], [0.7, 0])}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
