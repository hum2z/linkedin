import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {EASE, ramp} from '../../anim';
import {Backdrop} from '../../components/Backdrop';
import {LogoMark} from '../../components/Logo';
import {TextReveal} from '../../components/TextReveal';
import {hexA, theme} from '../../theme';

type Props = {duration: number};

/**
 * Quiet close: the name, what it does, and how to ask for it. No button that
 * looks like it wants to be clicked on YouTube.
 */
export const EndCard: React.FC<Props> = ({duration}) => {
  const frame = useCurrentFrame();
  const out = ramp(frame, duration - 8, 8, EASE.soft);

  return (
    <AbsoluteFill style={{opacity: 1 - out}}>
      <Backdrop intensity={0.9} lightY={0.44} />
      <AbsoluteFill
        style={{
          alignItems: 'center',
          justifyContent: 'center',
          padding: `0 ${theme.safe.x}px`,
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
            fontSize: 82,
            fontWeight: 700,
            letterSpacing: 4,
            textAlign: 'center',
          }}
        >
          LIFE ADMIN
        </TextReveal>

        <TextReveal
          delay={12}
          travel={16}
          blurAmount={10}
          style={{
            marginTop: 18,
            fontSize: 36,
            fontWeight: 500,
            letterSpacing: -0.3,
            color: theme.color.textMuted,
            textAlign: 'center',
          }}
        >
          Turn emails into actions.
        </TextReveal>

        <TextReveal delay={24} travel={14} blurAmount={10}>
          <div
            style={{
              marginTop: 64,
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
            DM me if you want the workflow.
          </div>
        </TextReveal>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
