import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {EASE, drift, ramp, springCamera} from '../../anim';
import {CameraStage} from '../../components/CameraStage';
import {TextReveal} from '../../components/TextReveal';
import {FRAME, WorkflowFrame} from '../../components/WorkflowFrame';
import {theme} from '../../theme';
import {sec} from '../transcript';

/**
 * The name gets about a second and a half, then gets out of the way. The
 * workflow is what the video is about.
 */
export const E4Intro: React.FC<{duration: number}> = ({duration}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const cam = springCamera({
    frame,
    fps,
    delay: sec(0.7),
    from: {x: 0.5, y: 0.5, s: 0.34},
    to: {x: 0.5, y: 0.5, s: 0.86},
    stiffness: 34,
  });
  const d = drift(frame, 4);

  const titleOut = ramp(frame, sec(1.1), sec(0.6), EASE.in);
  const framePresence = interpolate(frame, [0, sec(1.4)], [0.2, 1], {
    extrapolateRight: 'clamp',
    easing: EASE.soft,
  });

  return (
    <AbsoluteFill>
      <CameraStage
        stageWidth={FRAME.width}
        stageHeight={FRAME.height}
        cam={cam}
        offsetX={d.x}
        offsetY={d.y}
        tilt={interpolate(cam.s, [0.34, 0.86], [6, 3.5], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })}
      >
        <WorkflowFrame
          trimBefore={sec(2.0)}
          playbackRate={1}
          presence={framePresence}
          blur={interpolate(frame, [0, sec(1.2)], [14, 0], {
            extrapolateRight: 'clamp',
            easing: EASE.soft,
          })}
        />
      </CameraStage>

      <AbsoluteFill
        style={{
          alignItems: 'center',
          justifyContent: 'center',
          opacity: 1 - titleOut,
        }}
      >
        <AbsoluteFill
          style={{backgroundColor: theme.color.bg, opacity: 0.55}}
        />
        <div style={{transform: `scale(${(1 + titleOut * 0.04).toFixed(4)})`}}>
          <TextReveal
            delay={0}
            travel={22}
            blurAmount={16}
            glowStrength={0.9}
            style={{
              fontSize: 104,
              fontWeight: 700,
              letterSpacing: -3,
              textAlign: 'center',
            }}
          >
            Life Admin
          </TextReveal>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
