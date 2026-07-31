import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {EASE, drift, ramp, sampleCamera} from '../../anim';
import {CameraStage} from '../../components/CameraStage';
import {FRAME, WorkflowFrame} from '../../components/WorkflowFrame';
import {FlowDiagram} from '../components/FlowDiagram';
import {sec} from '../transcript';

const STEPS = [
  {label: 'EMAIL', hint: 'arrives in the inbox'},
  {label: 'AI', hint: 'reads it'},
  {label: 'IMPORTANT INFORMATION', hint: 'gets extracted'},
  {label: 'SUMMARY', hint: 'lands in your inbox'},
];

type Props = {
  duration: number;
  /** frame at which the closing line starts */
  closingAt: number;
};

/**
 * The last look at the whole thing: the workflow pulled all the way back, with
 * the four words for what it does stacked underneath. Nothing new happens here
 * — it is the recap the viewer needs to hold on to.
 */
export const E11System: React.FC<Props> = ({duration, closingAt}) => {
  const frame = useCurrentFrame();

  const cam = sampleCamera(frame, [
    {at: 0, x: 0.5, y: 0.5, s: 0.94},
    {at: sec(2.2), x: 0.5, y: 0.5, s: 0.84, easing: EASE.soft},
    {at: duration, x: 0.5, y: 0.5, s: 0.8, easing: EASE.soft},
  ]);
  const d = drift(frame, 5);

  // the recording steps back so the words in front of it can be read
  const recede = interpolate(frame, [sec(1.2), sec(3.2)], [1, 0.5], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EASE.soft,
  });

  const stepProgress = STEPS.map((_, i) =>
    ramp(frame, sec(1.0 + i * 0.55), 14, EASE.out),
  );

  // the final step lifts as the closing line lands
  const land = ramp(frame, closingAt + sec(1.4), sec(0.8), EASE.out);

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{opacity: recede}}>
        <CameraStage
          stageWidth={FRAME.width}
          stageHeight={FRAME.height}
          cam={cam}
          offsetX={d.x}
          offsetY={-420 + d.y}
          tilt={4}
        >
          <WorkflowFrame
            trimBefore={sec(8.5)}
            playbackRate={0.5}
            presence={1}
          />
        </CameraStage>
      </AbsoluteFill>

      <AbsoluteFill
        style={{
          alignItems: 'center',
          justifyContent: 'flex-start',
          paddingTop: 790,
        }}
      >
        <div
          style={{
            transform: `scale(${(1 + land * 0.02).toFixed(4)})`,
          }}
        >
          <FlowDiagram steps={STEPS} progress={stepProgress} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
