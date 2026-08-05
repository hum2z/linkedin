import React from 'react';
import {Img, Loop, OffthreadVideo} from 'remotion';
import type {CamState} from '../../anim';
import {CameraStage} from '../../components/CameraStage';
import {hexA, theme} from '../../theme';

export type Media = {
  src: string;
  width: number;
  height: number;
  /** length of the capture — how often it loops */
  seconds?: number;
};

type Props = {
  media: Media;
  kind?: 'video' | 'image';
  trimBefore?: number;
  playbackRate?: number;
  /**
   * The captures are a few seconds each and the beats they cover are longer, so
   * they run on a loop. The pan clips ping-pong in the file itself, which means
   * the loop point is a held frame rather than a jump.
   */
  loopFrames?: number;
  /** how wide the capture is drawn, in stage px */
  stageWidth: number;
  cam: CamState;
  offsetX?: number;
  offsetY?: number;
  tilt?: number;
  glow?: number;
  /** drawn on top of the capture, inside the camera */
  children?: React.ReactNode;
};

/**
 * A real capture, framed and put under the camera. The frame is deliberately
 * plain — a hairline, a shadow and a little bloom — because the thing inside it
 * is the point.
 */
export const MediaShot: React.FC<Props> = ({
  media,
  kind = 'video',
  trimBefore,
  playbackRate = 1,
  loopFrames,
  stageWidth,
  cam,
  offsetX = 0,
  offsetY = 0,
  tilt = 0,
  glow = 0.6,
  children,
}) => {
  const stageHeight = Math.round((stageWidth * media.height) / media.width);

  return (
    <CameraStage
      stageWidth={stageWidth}
      stageHeight={stageHeight}
      cam={cam}
      offsetX={offsetX}
      offsetY={offsetY}
      tilt={tilt}
    >
      <div
        style={{
          position: 'absolute',
          inset: -70,
          borderRadius: 140,
          background: `radial-gradient(50% 55% at 50% 50%, ${hexA(
            theme.color.accent,
            0.2 * glow,
          )} 0%, rgba(0,0,0,0) 72%)`,
        }}
      />
      <div
        style={{
          position: 'relative',
          width: stageWidth,
          height: stageHeight,
          borderRadius: theme.radius.md,
          overflow: 'hidden',
          border: `1px solid ${theme.color.lineStrong}`,
          boxShadow: theme.shadow.window,
          background: '#000',
        }}
      >
        {kind === 'video' ? (
          <Loop durationInFrames={loopFrames ?? Math.round((media.seconds ?? 4) * 30)}>
            <OffthreadVideo
              src={media.src}
              trimBefore={trimBefore}
              playbackRate={playbackRate}
              muted
              style={{width: '100%', height: '100%', display: 'block'}}
            />
          </Loop>
        ) : (
          <Img
            src={media.src}
            style={{width: '100%', height: '100%', display: 'block'}}
          />
        )}
        {children}
      </div>
    </CameraStage>
  );
};
