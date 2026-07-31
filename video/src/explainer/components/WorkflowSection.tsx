import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {EASE, drift, ramp, springCamera} from '../../anim';
import {WORKFLOW_RECORDING} from '../../assets';
import {CameraStage} from '../../components/CameraStage';
import {DataPulse} from '../../components/DataPulse';
import {NodeHighlight} from '../../components/NodeHighlight';
import {FRAME, WorkflowFrame, videoToStage} from '../../components/WorkflowFrame';
import {HEIGHT, WIDTH} from '../../timing';
import {sec} from '../transcript';
import {Callout, MiniChip} from './Callout';

export type VideoPoint = {x: number; y: number; s: number};
export type NodeRect = {x: number; y: number; w: number; h: number};

type Props = {
  duration: number;
  /** where in the recording this section of footage starts, in seconds */
  startAtSeconds: number;
  /** the shot the camera comes from and the shot it settles on */
  from: VideoPoint;
  to: VideoPoint;
  /** the node being explained, in the recording's normalised space */
  node?: NodeRect;
  callout?: {index?: string; title: string; subtitle?: string};
  /** small labels that pop around the node */
  chips?: string[];
  /** a pulse of light entering the chain */
  pulse?: boolean;
  /** how long after the cut the camera starts moving */
  cameraDelay?: number;
};

/** Keeps the window's own edge out of shot during a close-up. */
const clampX = (x: number, s: number) => {
  const half = WIDTH / 2 / (FRAME.width * s);
  if (half >= 0.5) return 0.5;
  return Math.min(Math.max(x, half), 1 - half);
};

const toCam = (p: VideoPoint) => {
  const stage = videoToStage(p.x, p.y);
  return {x: clampX(stage.x, p.s), y: stage.y, s: p.s};
};

/**
 * One beat of the workflow tour: a piece of the real recording, a camera that
 * moves to the node being talked about, that node lit while the rest falls
 * back, and a callout placed clear of it.
 *
 * Scenes 5 to 8 are all this component with different props.
 */
export const WorkflowSection: React.FC<Props> = ({
  duration,
  startAtSeconds,
  from,
  to,
  node,
  callout,
  chips,
  pulse,
  cameraDelay = 2,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const cam = springCamera({
    frame,
    fps,
    delay: cameraDelay,
    from: toCam(from),
    to: toCam(to),
  });
  const d = drift(frame, 5);

  // The node lights up as the camera closes in, and lets go before the cut.
  const highlight = Math.max(
    0,
    ramp(frame, 10, 18, EASE.out) - ramp(frame, duration - 10, 10, EASE.soft),
  );
  const calloutIn = Math.max(
    0,
    ramp(frame, 20, 14, EASE.out) - ramp(frame, duration - 12, 10, EASE.soft),
  );

  // Where the node ends up on screen, so the callout can sit under it.
  const nodeStage = node ? videoToStage(node.x, node.y) : {x: 0.5, y: 0.5};
  const nodeScreenX = WIDTH / 2 + (nodeStage.x - cam.x) * FRAME.width * cam.s;
  const nodeScreenY = HEIGHT / 2 + (nodeStage.y - cam.y) * FRAME.height * cam.s;
  const nodeHalfHeight = node
    ? (node.h / 2) * FRAME.videoHeight * cam.s
    : 0;

  const calloutTop = nodeScreenY + nodeHalfHeight + 54;
  const calloutLeft = Math.min(Math.max(nodeScreenX, 300), WIDTH - 300);

  return (
    <AbsoluteFill>
      <CameraStage
        stageWidth={FRAME.width}
        stageHeight={FRAME.height}
        cam={cam}
        offsetX={d.x}
        offsetY={d.y}
      >
        <WorkflowFrame
          trimBefore={sec(startAtSeconds)}
          playbackRate={1}
          presence={1}
        >
          {pulse ? (
            <DataPulse
              progress={ramp(frame, 6, 40, EASE.soft)}
              opacity={
                Math.min(1, ramp(frame, 6, 8)) *
                (1 - ramp(frame, 44, 12, EASE.soft))
              }
            />
          ) : null}
          {node ? (
            <NodeHighlight
              x={node.x}
              y={node.y}
              w={node.w}
              h={node.h}
              progress={highlight}
            />
          ) : null}
        </WorkflowFrame>
      </CameraStage>

      {callout ? (
        <div
          style={{
            position: 'absolute',
            left: calloutLeft,
            top: calloutTop,
            transform: 'translateX(-50%)',
          }}
        >
          <Callout {...callout} progress={calloutIn} />
        </div>
      ) : null}

      {chips && chips.length > 0 ? (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: Math.max(calloutTop + 150, 1130),
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: 16,
            padding: '0 90px',
          }}
        >
          {chips.map((chip, i) => (
            <MiniChip
              key={chip}
              label={chip}
              progress={Math.max(
                0,
                ramp(frame, 34 + i * 11, 12, EASE.out) -
                  ramp(frame, duration - 12, 10, EASE.soft),
              )}
            />
          ))}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
