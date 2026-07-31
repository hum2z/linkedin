import React from 'react';
import {hexA, theme} from '../theme';

type Props = {
  size?: number;
  glow?: number;
};

/**
 * The mark: three lines of noise resolving into one clear line.
 * Abstract on purpose — it is the product's whole argument in 24 pixels.
 */
export const LogoMark: React.FC<Props> = ({size = 108, glow = 1}) => {
  const bar = (w: number, top: number, color: string, blurGlow = 0) => (
    <div
      style={{
        position: 'absolute',
        left: size * 0.24,
        top,
        width: w,
        height: size * 0.055,
        borderRadius: 999,
        background: color,
        boxShadow: blurGlow
          ? `0 0 ${size * 0.22}px ${hexA(theme.color.accentSoft, blurGlow)}`
          : undefined,
      }}
    />
  );

  return (
    <div
      style={{
        position: 'relative',
        width: size,
        height: size,
        borderRadius: size * 0.29,
        background:
          'linear-gradient(155deg, rgba(46,52,80,0.95) 0%, rgba(14,17,25,0.95) 100%)',
        border: `1px solid ${hexA(theme.color.accentSoft, 0.28)}`,
        boxShadow: `0 20px 50px rgba(0,0,0,0.6), 0 0 ${
          size * 0.7
        }px ${hexA(theme.color.accent, 0.28 * glow)}, inset 0 1px 0 rgba(255,255,255,0.08)`,
      }}
    >
      {bar(size * 0.52, size * 0.235, 'rgba(245,247,250,0.22)')}
      {bar(size * 0.34, size * 0.375, 'rgba(245,247,250,0.22)')}
      {bar(size * 0.44, size * 0.515, 'rgba(245,247,250,0.22)')}
      {bar(size * 0.28, size * 0.665, theme.color.accentSoft, 0.9 * glow)}
    </div>
  );
};

export const Wordmark: React.FC<{size?: number; glow?: number}> = ({
  size = 96,
  glow = 1,
}) => (
  <div
    style={{
      fontFamily: theme.font,
      fontSize: size,
      fontWeight: 700,
      letterSpacing: -size * 0.035,
      color: theme.color.text,
      textShadow: `0 0 ${size * 0.75}px ${hexA(theme.color.accent, 0.4 * glow)}`,
    }}
  >
    Life Admin
  </div>
);
