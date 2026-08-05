import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {EASE, drift, ramp, sampleCamera} from '../../anim';
import {Tag} from '../../components/Tag';
import {WORKFLOW_CLIP} from '../assets';
import {MediaShot} from '../components/MediaShot';

type Props = {
  duration: number;
  /** where in the capture to start, in seconds */
  startAt?: number;
  from?: number;
  to?: number;
  tag?: string;
};

/**
 * The canvas itself, wide, with its own pan still running. Used for the two
 * beats that are about the system as a whole rather than one node.
 */
export const JWorkflow: React.FC<Props> = ({
  duration,
  startAt = 0,
  from = 0.92,
  to = 1.0,
  tag,
}) => {
  const frame = useCurrentFrame();
  const d = drift(frame, 5);

  const cam = sampleCamera(frame, [
    {at: 0, x: 0.5, y: 0.5, s: from},
    {at: duration, x: 0.5, y: 0.5, s: to, easing: EASE.soft},
  ]);

  return (
    <AbsoluteFill>
      <MediaShot
        media={WORKFLOW_CLIP}
        stageWidth={1120}
        trimBefore={Math.round(startAt * 30)}
        cam={cam}
        offsetX={d.x}
        offsetY={-120 + d.y}
        tilt={3.5}
        glow={0.7}
      />

      {tag ? (
        <AbsoluteFill
          style={{
            alignItems: 'center',
            justifyContent: 'flex-start',
            paddingTop: 300,
            opacity: ramp(frame, 8, 14, EASE.out),
          }}
        >
          <Tag tone="accent" size={26}>
            {tag}
          </Tag>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};
