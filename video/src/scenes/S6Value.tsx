import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {EASE, ramp} from '../anim';
import {Backdrop} from '../components/Backdrop';
import {TextReveal} from '../components/TextReveal';
import {VALUE_LINES} from '../content';
import {hexA, theme} from '../theme';

const STEP = 15;

/**
 * Nothing on screen but the argument. The lines build instead of replacing each
 * other — by the last one you are reading a small manifesto.
 */
export const S6Value: React.FC<{duration: number}> = ({duration}) => {
  const frame = useCurrentFrame();
  const out = ramp(frame, duration - 12, 12, EASE.soft);

  return (
    <AbsoluteFill>
      <Backdrop
        intensity={interpolate(frame, [0, 20], [0.5, 0.85], {
          extrapolateRight: 'clamp',
        })}
        lightY={0.5}
      />

      <AbsoluteFill
        style={{
          alignItems: 'center',
          justifyContent: 'center',
          gap: 26,
          opacity: 1 - out,
          transform: `scale(${(1 + out * 0.03).toFixed(4)})`,
          padding: `0 ${theme.safe.x}px`,
        }}
      >
        {VALUE_LINES.map((line, i) => {
          const isLast = i === VALUE_LINES.length - 1;
          const settled = ramp(frame, i * STEP + 10, 20, EASE.soft);
          return (
            <TextReveal
              key={i}
              delay={i * STEP}
              travel={24}
              blurAmount={14}
              glowStrength={isLast ? 0.9 : 0}
              style={{
                fontSize: 96,
                fontWeight: 700,
                letterSpacing: -3,
                textAlign: 'center',
                color: isLast
                  ? theme.color.text
                  : `rgba(245, 247, 250, ${(1 - settled * 0.28).toFixed(3)})`,
                textShadow: isLast
                  ? `0 0 70px ${hexA(theme.color.accent, 0.45)}`
                  : undefined,
              }}
            >
              {line}
            </TextReveal>
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
