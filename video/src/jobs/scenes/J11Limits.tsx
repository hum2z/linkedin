import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {EASE, ramp} from '../../anim';
import {TextReveal} from '../../components/TextReveal';
import {hexA, theme} from '../../theme';
import {SCENES} from '../timing';
import {sec, timeOfPhrase} from '../transcript';

/**
 * The honest bit. Two lines, nothing else on screen — what it doesn't do, and
 * then the one thing it does.
 */
export const J11Limits: React.FC<{duration: number}> = ({duration}) => {
  const frame = useCurrentFrame();
  const local = (seconds: number) => sec(seconds) - SCENES.LIMITS.from;

  const secondAt = local(timeOfPhrase('It just makes sure'));
  const out = ramp(frame, duration - 12, 12, EASE.soft);

  return (
    <AbsoluteFill
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        padding: `0 ${theme.safe.x}px`,
        gap: 30,
        opacity: 1 - out,
        paddingBottom: 300,
      }}
    >
      <TextReveal
        delay={6}
        travel={22}
        blurAmount={14}
        exitAt={secondAt - 10}
        exitLen={12}
        style={{
          fontSize: 62,
          fontWeight: 700,
          letterSpacing: -1.6,
          lineHeight: 1.18,
          textAlign: 'center',
          color: theme.color.textMuted,
        }}
      >
        {"It doesn't apply for you.\nIt doesn't talk to anyone for you."}
      </TextReveal>

      <div
        style={{
          position: 'absolute',
          opacity: ramp(frame, secondAt, 16, EASE.out),
        }}
      >
        <TextReveal
          delay={secondAt}
          travel={24}
          blurAmount={16}
          glowStrength={0.9}
          style={{
            fontSize: 78,
            fontWeight: 700,
            letterSpacing: -2.4,
            lineHeight: 1.16,
            textAlign: 'center',
            color: theme.color.text,
            textShadow: `0 0 70px ${hexA(theme.color.accent, 0.4)}`,
            whiteSpace: 'pre-line',
          }}
        >
          {'It just makes sure\nyou never lose a week\nto forgetting.'}
        </TextReveal>
      </div>
    </AbsoluteFill>
  );
};
