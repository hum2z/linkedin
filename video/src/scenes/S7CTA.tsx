import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {EASE, ramp} from '../anim';
import {Backdrop} from '../components/Backdrop';
import {LogoMark, Wordmark} from '../components/Logo';
import {TextReveal} from '../components/TextReveal';
import {PRODUCT} from '../content';
import {hexA, theme} from '../theme';

/**
 * The landing. Everything supporting the name leaves first, the mark holds
 * alone for a beat, and then the light goes out.
 */
export const S7CTA: React.FC<{duration: number}> = ({duration}) => {
  const frame = useCurrentFrame();

  /** supporting copy leaves before the logo does */
  const supportOut = ramp(frame, duration - 30, 12, EASE.soft);
  const logoOut = ramp(frame, duration - 12, 12, EASE.soft);
  const blackout = ramp(frame, duration - 14, 14, EASE.soft);

  const markIn = ramp(frame, 0, 22, EASE.out);

  return (
    <AbsoluteFill>
      <Backdrop
        intensity={interpolate(frame, [0, 24], [0.55, 1], {
          extrapolateRight: 'clamp',
        }) * (1 - blackout)}
        lightY={0.44}
      />

      <AbsoluteFill
        style={{
          alignItems: 'center',
          justifyContent: 'center',
          padding: `0 ${theme.safe.x}px`,
        }}
      >
        <div
          style={{
            opacity: (1 - logoOut) * markIn,
            transform: `translateY(${interpolate(
              markIn,
              [0, 1],
              [18, 0],
            ).toFixed(2)}px) scale(${(1 - logoOut * 0.04).toFixed(4)})`,
            filter: markIn < 1 ? `blur(${((1 - markIn) * 10).toFixed(2)}px)` : undefined,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 40,
          }}
        >
          <LogoMark size={124} glow={1 - logoOut} />
          <Wordmark size={104} glow={1 - logoOut} />
        </div>

        <div
          style={{
            opacity: 1 - supportOut,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <TextReveal
            delay={14}
            travel={18}
            blurAmount={12}
            style={{
              marginTop: 34,
              fontSize: 38,
              fontWeight: 500,
              color: theme.color.textMuted,
              letterSpacing: -0.4,
              textAlign: 'center',
            }}
          >
            {PRODUCT.ctaLine}
          </TextReveal>

          <TextReveal delay={28} travel={16} blurAmount={10}>
            <div
              style={{
                marginTop: 76,
                display: 'flex',
                alignItems: 'center',
                gap: 16,
                padding: '24px 44px',
                borderRadius: 999,
                border: `1px solid ${hexA(theme.color.accentSoft, 0.38)}`,
                background: `linear-gradient(180deg, ${hexA(
                  theme.color.accent,
                  0.2,
                )} 0%, ${hexA(theme.color.accent, 0.07)} 100%)`,
                boxShadow: `0 20px 60px rgba(0,0,0,0.5), 0 0 60px ${hexA(
                  theme.color.accent,
                  0.28,
                )}`,
                fontFamily: theme.font,
                fontSize: 34,
                fontWeight: 600,
                letterSpacing: -0.2,
                color: theme.color.text,
              }}
            >
              {PRODUCT.cta}
              <span style={{color: theme.color.accentSoft}}>→</span>
            </div>
          </TextReveal>
        </div>
      </AbsoluteFill>

      <AbsoluteFill
        style={{backgroundColor: '#000', opacity: blackout}}
      />
    </AbsoluteFill>
  );
};
