import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {Backdrop} from '../components/Backdrop';
import {TextReveal} from '../components/TextReveal';
import {PAIN_LINES} from '../content';
import {theme} from '../theme';
import {interpolate} from 'remotion';
import {EASE} from '../anim';

const STEP = 24;

/**
 * Three statements, one at a time, in the same optical position. The cut
 * between them is the beat — nothing else moves.
 */
export const S2Pain: React.FC<{duration: number}> = ({duration}) => {
  const frame = useCurrentFrame();

  const ambient = interpolate(frame, [0, 20], [0.25, 0.75], {
    extrapolateRight: 'clamp',
    easing: EASE.soft,
  });

  return (
    <AbsoluteFill>
      <Backdrop intensity={ambient} lightY={0.48} />

      <AbsoluteFill
        style={{
          alignItems: 'center',
          justifyContent: 'center',
          padding: `0 ${theme.safe.x}px`,
        }}
      >
        {PAIN_LINES.map((line, i) => {
          const start = i * STEP;
          const isLast = i === PAIN_LINES.length - 1;
          return (
            <Sequence
              key={i}
              from={start}
              durationInFrames={isLast ? duration - start : STEP + 8}
              layout="none"
            >
              <AbsoluteFill
                style={{alignItems: 'center', justifyContent: 'center'}}
              >
                <TextReveal
                  travel={22}
                  blurAmount={16}
                  exitAt={isLast ? duration - start - 9 : STEP - 4}
                  exitLen={9}
                  style={{
                    fontSize: 92,
                    fontWeight: 700,
                    lineHeight: 1.12,
                    letterSpacing: -2.4,
                    textAlign: 'center',
                    whiteSpace: 'pre-line',
                    color: theme.color.text,
                  }}
                >
                  {line}
                </TextReveal>
              </AbsoluteFill>
            </Sequence>
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
