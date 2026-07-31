import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {EASE, springAt} from '../anim';
import {Backdrop} from '../components/Backdrop';
import {NotificationCard} from '../components/NotificationCard';
import {NOTIFICATIONS} from '../content';

/**
 * Where each card lands and which edge it comes from. Hand-placed rather than
 * random so the pile-up composes instead of scattering.
 */
const LAYOUT: {x: number; y: number; rot: number; from: 'l' | 'r' | 't' | 'b'}[] =
  [
    {x: 216, y: 884, rot: -0.6, from: 'r'},
    {x: 196, y: 1042, rot: 0.8, from: 'l'},
    {x: 244, y: 726, rot: -1.1, from: 'r'},
    {x: 146, y: 1188, rot: 1.2, from: 'l'},
    {x: 292, y: 578, rot: 0.6, from: 't'},
    {x: 118, y: 1332, rot: -0.9, from: 'b'},
    {x: 322, y: 452, rot: 1.4, from: 't'},
    {x: 84, y: 962, rot: -1.5, from: 'l'},
    {x: 356, y: 1108, rot: 1.0, from: 'r'},
    {x: 56, y: 668, rot: 0.9, from: 'l'},
    {x: 306, y: 1258, rot: -1.3, from: 'r'},
    {x: 172, y: 508, rot: -0.7, from: 't'},
  ];

/** Arrivals: unhurried, then relentless. */
const ARRIVALS = [0, 17, 31, 42, 51, 58, 64, 69, 73, 77, 80, 83];

const FREEZE = 88;
const SWEEP = 95;

const enterOffset = (from: 'l' | 'r' | 't' | 'b') => {
  switch (from) {
    case 'l':
      return {x: -360, y: 26};
    case 'r':
      return {x: 360, y: 26};
    case 't':
      return {x: 0, y: -220};
    default:
      return {x: 0, y: 220};
  }
};

export const S1Overload: React.FC<{duration: number}> = ({duration}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  // The room lights up as the noise arrives.
  const ambient = interpolate(frame, [0, 12, 70, FREEZE], [0, 0.25, 1, 1], {
    extrapolateRight: 'clamp',
    easing: EASE.soft,
  });

  // One breath in at the peak, then the whole pile is pulled away from us.
  const sweep = interpolate(frame, [SWEEP, duration - 4], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EASE.in,
  });
  const camScale =
    interpolate(frame, [0, FREEZE], [1.05, 1.0], {
      extrapolateRight: 'clamp',
      easing: EASE.soft,
    }) *
    interpolate(frame, [FREEZE, SWEEP, duration], [1, 1.03, 0.86], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: EASE.in,
    });

  return (
    <AbsoluteFill>
      <Backdrop intensity={ambient} lightY={0.46} />

      <AbsoluteFill
        style={{
          transform: `scale(${camScale.toFixed(4)})`,
          transformOrigin: '50% 50%',
          opacity: 1 - sweep * 0.15,
        }}
      >
        {NOTIFICATIONS.map((n, i) => {
          const delay = ARRIVALS[i] ?? i * 4;
          const enter = springAt({
            frame,
            fps,
            delay,
            damping: 200,
            stiffness: 130,
          });
          if (enter <= 0.0001 && frame < delay) return null;

          const off = enterOffset(LAYOUT[i].from);
          // Last in, first out — the stack unwinds the way it built.
          const outDelay = (NOTIFICATIONS.length - 1 - i) * 0.9;
          const out = interpolate(
            frame,
            [SWEEP + outDelay, SWEEP + outDelay + 14],
            [0, 1],
            {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
              easing: EASE.in,
            },
          );

          const x = interpolate(enter, [0, 1], [off.x, 0]);
          const y = interpolate(enter, [0, 1], [off.y, 0]);
          const blur = interpolate(enter, [0, 1], [12, 0]) + out * 16;
          const scale =
            interpolate(enter, [0, 1], [0.93, 1]) * (1 - out * 0.42);
          // Depth: later arrivals sit a touch closer to the lens.
          const depth = 1 + i * 0.004;

          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: LAYOUT[i].x,
                top: LAYOUT[i].y,
                opacity: Math.min(enter, 1 - out),
                filter: blur > 0.2 ? `blur(${blur.toFixed(2)}px)` : undefined,
                transform: `translate(${x.toFixed(1)}px, ${y.toFixed(
                  1,
                )}px) rotate(${LAYOUT[i].rot}deg) scale(${(
                  scale * depth
                ).toFixed(4)})`,
                willChange: 'transform, opacity, filter',
              }}
            >
              <NotificationCard {...n} />
            </div>
          );
        })}
      </AbsoluteFill>

      {/* the dark closes back in as everything is swept away */}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(70% 50% at 50% 50%, rgba(5,6,10,0) 0%, rgba(5,6,10,1) 100%)',
          opacity: sweep,
        }}
      />
    </AbsoluteFill>
  );
};
