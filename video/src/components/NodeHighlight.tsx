import React from 'react';
import {hexA, theme} from '../theme';
import {useCameraScale} from './CameraStage';
import {FRAME} from './WorkflowFrame';

type Props = {
  /** normalised rect inside the recording */
  x: number;
  y: number;
  w: number;
  h: number;
  /** omit when something else (a Callout) is doing the labelling */
  label?: string;
  /** 0 → off, 1 → fully lit */
  progress: number;
  labelSide?: 'above' | 'below';
};

/**
 * Lights one part of the system and pushes everything else back: a spotlight
 * dim, a soft accent bloom over the node, a thin ring and a label that never
 * covers the thing it is pointing at.
 */
export const NodeHighlight: React.FC<Props> = ({
  x,
  y,
  w,
  h,
  label,
  progress,
  labelSide = 'below',
}) => {
  const camScale = useCameraScale();
  if (progress <= 0.001) return null;

  const p = Math.max(0, Math.min(1, progress));
  const left = (x - w / 2) * FRAME.width;
  const top = (y - h / 2) * FRAME.videoHeight;
  const width = w * FRAME.width;
  const height = h * FRAME.videoHeight;
  const radius = 14;

  return (
    <>
      {/* everything outside the rect falls away */}
      <div
        style={{
          position: 'absolute',
          left,
          top,
          width,
          height,
          borderRadius: radius,
          boxShadow: `0 0 0 4000px rgba(5, 6, 10, ${(0.78 * p).toFixed(3)})`,
          pointerEvents: 'none',
        }}
      />
      {/* the node reads brighter */}
      <div
        style={{
          position: 'absolute',
          left: left - width * 0.35,
          top: top - height * 0.35,
          width: width * 1.7,
          height: height * 1.7,
          borderRadius: '50%',
          background: `radial-gradient(50% 50% at 50% 50%, ${hexA(
            theme.color.accentSoft,
            0.22 * p,
          )} 0%, rgba(0,0,0,0) 70%)`,
          mixBlendMode: 'screen',
          pointerEvents: 'none',
        }}
      />
      {/* ring — constant optical weight whatever the camera is doing */}
      <div
        style={{
          position: 'absolute',
          left,
          top,
          width,
          height,
          borderRadius: radius,
          border: `${(1.6 / camScale).toFixed(3)}px solid ${hexA(
            theme.color.accentSoft,
            0.75 * p,
          )}`,
          boxShadow: `0 0 ${28 / camScale}px ${hexA(
            theme.color.accent,
            0.5 * p,
          )}`,
          transform: `scale(${(1 + 0.05 * (1 - p)).toFixed(4)})`,
          opacity: p,
          pointerEvents: 'none',
        }}
      />
      {/* label */}
      {label ? (
      <div
        style={{
          position: 'absolute',
          left: left + width / 2,
          top: labelSide === 'below' ? top + height + 10 / camScale : top,
          transform: `translate(-50%, ${
            labelSide === 'below' ? '0' : '-100%'
          }) scale(${(1 / camScale).toFixed(4)}) translateY(${
            (1 - p) * 6
          }px)`,
          transformOrigin: labelSide === 'below' ? 'top center' : 'bottom center',
          opacity: p,
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            whiteSpace: 'nowrap',
            padding: '10px 18px',
            borderRadius: 999,
            background: 'rgba(10, 12, 20, 0.86)',
            border: `1px solid ${hexA(theme.color.accentSoft, 0.32)}`,
            boxShadow: `0 10px 30px rgba(0,0,0,0.5), 0 0 24px ${hexA(
              theme.color.accent,
              0.22,
            )}`,
            fontFamily: theme.font,
            fontSize: 22,
            fontWeight: 600,
            letterSpacing: 1.6,
            color: theme.color.text,
          }}
        >
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: 999,
              background: theme.color.accentSoft,
              boxShadow: `0 0 12px ${hexA(theme.color.accentSoft, 0.9)}`,
            }}
          />
          {label}
        </div>
      </div>
      ) : null}
    </>
  );
};
