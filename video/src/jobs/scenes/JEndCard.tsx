import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {EASE, ramp} from '../../anim';
import {LogoMark} from '../../components/Logo';
import {TextReveal} from '../../components/TextReveal';
import {hexA, theme} from '../../theme';

/** Quiet close: what it is, and how to ask for it. */
export const JEndCard: React.FC<{duration: number}> = ({duration}) => {
  const frame = useCurrentFrame();
  const out = ramp(frame, duration - 10, 10, EASE.soft);

  return (
    <AbsoluteFill style={{opacity: 1 - out}}>
      <AbsoluteFill
        style={{
          alignItems: 'center',
          justifyContent: 'center',
          padding: `0 ${theme.safe.x}px`,
          paddingBottom: 260,
        }}
      >
        <div style={{opacity: ramp(frame, 0, 14, EASE.out)}}>
          <LogoMark size={104} />
        </div>

        <TextReveal
          delay={4}
          travel={18}
          blurAmount={12}
          style={{
            marginTop: 34,
            fontSize: 76,
            fontWeight: 700,
            letterSpacing: 2,
            textAlign: 'center',
          }}
        >
          JOB TRACKER
        </TextReveal>

        <TextReveal
          delay={12}
          travel={16}
          blurAmount={10}
          style={{
            marginTop: 16,
            fontSize: 34,
            fontWeight: 500,
            letterSpacing: -0.3,
            color: theme.color.textMuted,
            textAlign: 'center',
          }}
        >
          One form. It handles the follow-up.
        </TextReveal>

        <TextReveal delay={24} travel={14} blurAmount={10}>
          <div
            style={{
              marginTop: 58,
              padding: '20px 38px',
              borderRadius: 999,
              border: `1px solid ${hexA(theme.color.accentSoft, 0.34)}`,
              background: 'rgba(255,255,255,0.03)',
              fontFamily: theme.font,
              fontSize: 30,
              fontWeight: 600,
              letterSpacing: -0.2,
              color: theme.color.text,
            }}
          >
            DM me for the workflow.
          </div>
        </TextReveal>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
