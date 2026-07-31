import React from 'react';
import {FLOW_LINE} from '../content';
import {hexA, theme} from '../theme';
import {FRAME} from './WorkflowFrame';

type Props = {
  /** 0 → start of the chain, 1 → the end of it */
  progress: number;
  opacity?: number;
};

/**
 * One quiet pulse of light travelling the length of the chain. It says
 * "something is moving through here" and nothing else.
 */
export const DataPulse: React.FC<Props> = ({progress, opacity = 1}) => {
  if (opacity <= 0.001) return null;

  const x =
    (FLOW_LINE.from + (FLOW_LINE.to - FLOW_LINE.from) * progress) * FRAME.width;
  const y = FLOW_LINE.y * FRAME.videoHeight;
  const tail = 260;

  return (
    <div
      style={{
        position: 'absolute',
        left: x - tail,
        top: y - 2,
        width: tail,
        height: 4,
        opacity,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: 999,
          background: `linear-gradient(90deg, rgba(0,0,0,0) 0%, ${hexA(
            theme.color.accentSoft,
            0.55,
          )} 100%)`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          right: -4,
          top: -3,
          width: 10,
          height: 10,
          borderRadius: 999,
          background: '#EAECFF',
          boxShadow: `0 0 22px ${hexA(theme.color.accentSoft, 0.95)}`,
        }}
      />
    </div>
  );
};
