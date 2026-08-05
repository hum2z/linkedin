import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {EASE, drift, ramp, springCamera} from '../../anim';
import {WIDTH} from '../../timing';
import {WORKFLOW_STILL} from '../assets';
import {Callout} from '../../explainer/components/Callout';
import {MediaShot} from '../components/MediaShot';
import {NodeSpot} from '../components/NodeSpot';

const STAGE_WIDTH = 1120;
const STAGE_HEIGHT = Math.round(
  (STAGE_WIDTH * WORKFLOW_STILL.height) / WORKFLOW_STILL.width,
);

type Rect = {x: number; y: number; w: number; h: number};

type Props = {
  duration: number;
  node: Rect;
  /** how far in to go */
  scale?: number;
  callout: {index?: string; title: string; subtitle?: string};
};

/** Keeps the frame's own edge out of shot when we are in close. */
const clampX = (x: number, s: number) => {
  const half = WIDTH / 2 / (STAGE_WIDTH * s);
  if (half >= 0.5) return 0.5;
  return Math.min(Math.max(x, half), 1 - half);
};

/**
 * One node, named. The canvas is held still for these — a frozen frame is
 * sharper than a moving one and the ring can sit exactly on the node.
 */
export const JNode: React.FC<Props> = ({duration, node, scale = 2.1, callout}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const d = drift(frame, 4);

  const cam = springCamera({
    frame,
    fps,
    delay: 2,
    from: {x: clampX(node.x, 1.15), y: 0.5, s: 1.15},
    to: {x: clampX(node.x, scale), y: node.y, s: scale},
    stiffness: 40,
  });

  const spot = Math.max(
    0,
    ramp(frame, 10, 18, EASE.out) - ramp(frame, duration - 9, 9, EASE.soft),
  );
  const calloutIn = Math.max(
    0,
    ramp(frame, 20, 14, EASE.out) - ramp(frame, duration - 11, 9, EASE.soft),
  );

  /** where the node ends up on screen, so the callout can sit under it */
  const nodeScreenX = WIDTH / 2 + (node.x - cam.x) * STAGE_WIDTH * cam.s;
  const nodeScreenY = 960 + (node.y - cam.y) * STAGE_HEIGHT * cam.s;
  const calloutTop = nodeScreenY + (node.h / 2) * STAGE_HEIGHT * cam.s + 46;

  return (
    <AbsoluteFill>
      <MediaShot
        media={WORKFLOW_STILL}
        kind="image"
        stageWidth={STAGE_WIDTH}
        cam={cam}
        offsetX={d.x}
        offsetY={d.y}
        glow={0.5}
      >
        <NodeSpot
          {...node}
          layerWidth={STAGE_WIDTH}
          layerHeight={STAGE_HEIGHT}
          progress={spot}
        />
      </MediaShot>

      <div
        style={{
          position: 'absolute',
          left: Math.min(Math.max(nodeScreenX, 320), WIDTH - 320),
          top: Math.min(calloutTop, 1180),
          transform: 'translateX(-50%)',
        }}
      >
        <Callout {...callout} progress={calloutIn} />
      </div>
    </AbsoluteFill>
  );
};
