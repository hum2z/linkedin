import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {EASE, drift, ramp, sampleCamera} from '../../anim';
import {hexA, theme} from '../../theme';
import {WORKFLOW_CLIP} from '../assets';
import {MediaShot} from '../components/MediaShot';
import {STACK} from '../marks';

/**
 * The whole thing, named. Three pieces, the canvas running quietly behind them.
 */
export const J12Stack: React.FC<{duration: number}> = ({duration}) => {
  const frame = useCurrentFrame();
  const d = drift(frame, 4);

  const cam = sampleCamera(frame, [
    {at: 0, x: 0.5, y: 0.5, s: 0.98},
    {at: duration, x: 0.5, y: 0.5, s: 0.88, easing: EASE.soft},
  ]);

  const recede = ramp(frame, 6, 20, EASE.soft);

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{opacity: 1 - recede * 0.62}}>
        <MediaShot
          media={WORKFLOW_CLIP}
          stageWidth={1120}
          trimBefore={20}
          cam={cam}
          offsetX={d.x}
          offsetY={-330 + d.y}
          tilt={4}
          glow={0.5}
        />
      </AbsoluteFill>

      <AbsoluteFill
        style={{
          alignItems: 'center',
          justifyContent: 'flex-start',
          paddingTop: 850,
          gap: 18,
        }}
      >
        {STACK.map((item, i) => {
          const p = ramp(frame, 10 + i * 9, 14, EASE.out);
          return (
            <div
              key={item}
              style={{
                width: 560,
                padding: '22px 30px',
                borderRadius: theme.radius.md,
                border: `1px solid ${
                  i === 2 ? hexA(theme.color.accentSoft, 0.38) : theme.color.line
                }`,
                background:
                  i === 2
                    ? `linear-gradient(180deg, ${hexA(
                        theme.color.accent,
                        0.18,
                      )} 0%, ${hexA(theme.color.accent, 0.06)} 100%)`
                    : 'rgba(14,17,25,0.88)',
                boxShadow:
                  i === 2
                    ? `0 0 46px ${hexA(theme.color.accent, 0.22 * p)}`
                    : '0 16px 40px rgba(0,0,0,0.4)',
                textAlign: 'center',
                fontFamily: theme.font,
                fontSize: 40,
                fontWeight: 700,
                letterSpacing: -0.6,
                color: theme.color.text,
                opacity: p,
                transform: `translateY(${((1 - p) * 14).toFixed(2)}px)`,
              }}
            >
              {item}
            </div>
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
