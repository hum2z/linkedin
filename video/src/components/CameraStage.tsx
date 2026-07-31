import React, {createContext, useContext} from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import type {CamState} from '../anim';

/** Children can read the live camera scale to keep strokes/labels constant. */
const CameraContext = createContext<number>(1);
export const useCameraScale = () => useContext(CameraContext);

type Props = {
  /** the size of the world the camera flies through */
  stageWidth: number;
  stageHeight: number;
  /** x/y are the normalised point of the stage to centre on */
  cam: CamState;
  /** degrees — a hair of perspective, never more than ~4 */
  tilt?: number;
  pan?: number;
  offsetX?: number;
  offsetY?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
};

/**
 * A virtual camera. Instead of animating the artwork, we move a lens over a
 * fixed world: give it a point and a scale and it frames it.
 */
export const CameraStage: React.FC<Props> = ({
  stageWidth,
  stageHeight,
  cam,
  tilt = 0,
  pan = 0,
  offsetX = 0,
  offsetY = 0,
  children,
  style,
}) => {
  const {width, height} = useVideoConfig();

  const left = width / 2 - cam.x * stageWidth * cam.s + offsetX;
  const top = height / 2 - cam.y * stageHeight * cam.s + offsetY;

  return (
    <AbsoluteFill style={{perspective: 2600, ...style}}>
      <AbsoluteFill
        style={{
          transform: `rotateX(${tilt}deg) rotateY(${pan}deg)`,
          transformOrigin: '50% 50%',
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: stageWidth,
            height: stageHeight,
            transformOrigin: '0 0',
            transform: `translate(${left.toFixed(2)}px, ${top.toFixed(
              2,
            )}px) scale(${cam.s.toFixed(4)})`,
            willChange: 'transform',
          }}
        >
          <CameraContext.Provider value={cam.s}>
            {children}
          </CameraContext.Provider>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
