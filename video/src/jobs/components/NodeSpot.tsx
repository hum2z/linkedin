import React from 'react';
import {useCameraScale} from '../../components/CameraStage';
import {hexA, theme} from '../../theme';

type Props = {
  /** normalised rect inside the capture it is drawn over */
  x: number;
  y: number;
  w: number;
  h: number;
  /** the size of that capture, in stage px */
  layerWidth: number;
  layerHeight: number;
  /** 0 → off, 1 → fully lit */
  progress: number;
};

/**
 * Lights one node and pushes the rest of the canvas back. No label — a Callout
 * does the naming, out where there is room for it.
 */
export const NodeSpot: React.FC<Props> = ({
  x,
  y,
  w,
  h,
  layerWidth,
  layerHeight,
  progress,
}) => {
  const camScale = useCameraScale();
  const p = Math.max(0, Math.min(1, progress));
  if (p <= 0.001) return null;

  const left = (x - w / 2) * layerWidth;
  const top = (y - h / 2) * layerHeight;
  const width = w * layerWidth;
  const height = h * layerHeight;

  return (
    <>
      <div
        style={{
          position: 'absolute',
          left,
          top,
          width,
          height,
          borderRadius: 18,
          boxShadow: `0 0 0 4000px rgba(5, 6, 10, ${(0.74 * p).toFixed(3)})`,
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: left - width * 0.3,
          top: top - height * 0.3,
          width: width * 1.6,
          height: height * 1.6,
          borderRadius: '50%',
          background: `radial-gradient(50% 50% at 50% 50%, ${hexA(
            theme.color.accentSoft,
            0.2 * p,
          )} 0%, rgba(0,0,0,0) 70%)`,
          mixBlendMode: 'screen',
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left,
          top,
          width,
          height,
          borderRadius: 18,
          border: `${(1.8 / camScale).toFixed(3)}px solid ${hexA(
            theme.color.accentSoft,
            0.8 * p,
          )}`,
          boxShadow: `0 0 ${30 / camScale}px ${hexA(theme.color.accent, 0.5 * p)}`,
          transform: `scale(${(1 + 0.05 * (1 - p)).toFixed(4)})`,
          opacity: p,
          pointerEvents: 'none',
        }}
      />
    </>
  );
};
