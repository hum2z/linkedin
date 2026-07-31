import React from 'react';
import {interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {EASE, springAt} from '../anim';
import {hexA, theme} from '../theme';

type Props = {
  children: React.ReactNode;
  delay?: number;
  /** frame (relative to the enclosing Sequence) at which it starts leaving */
  exitAt?: number;
  exitLen?: number;
  /** px of vertical travel on the way in — keep it small */
  travel?: number;
  blurAmount?: number;
  scaleFrom?: number;
  glowColor?: string;
  glowStrength?: number;
  style?: React.CSSProperties;
};

/**
 * Type never simply appears: it resolves out of a blur, rises a few pixels and
 * settles on a spring. Exits do the reverse, upward.
 */
export const TextReveal: React.FC<Props> = ({
  children,
  delay = 0,
  exitAt,
  exitLen = 10,
  travel = 26,
  blurAmount = 14,
  scaleFrom = 0.965,
  glowColor,
  glowStrength = 0,
  style,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const enter = springAt({frame, fps, delay, damping: 200, stiffness: 90});
  const exit =
    exitAt === undefined
      ? 0
      : interpolate(frame, [exitAt, exitAt + exitLen], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: EASE.in,
        });

  const y = interpolate(enter, [0, 1], [travel, 0]) - exit * travel * 0.7;
  const blur =
    interpolate(enter, [0, 1], [blurAmount, 0]) + exit * blurAmount * 0.9;
  const scale = interpolate(enter, [0, 1], [scaleFrom, 1]) - exit * 0.02;
  const opacity = Math.min(enter, 1 - exit);

  return (
    <div
      style={{
        transform: `translateY(${y.toFixed(2)}px) scale(${scale.toFixed(4)})`,
        filter: blur > 0.15 ? `blur(${blur.toFixed(2)}px)` : undefined,
        opacity,
        color: theme.color.text,
        fontFamily: theme.font,
        textShadow:
          glowStrength > 0
            ? `0 0 ${60 * glowStrength}px ${hexA(
                glowColor ?? theme.color.accent,
                0.55 * glowStrength,
              )}`
            : undefined,
        willChange: 'transform, opacity, filter',
        ...style,
      }}
    >
      {children}
    </div>
  );
};
