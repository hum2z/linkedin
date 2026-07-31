import React from 'react';
import {AbsoluteFill} from 'remotion';
import {hexA, theme} from '../theme';

/** Rasterised once by the compositor, then it is just a tiled bitmap. */
const NOISE =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter><rect width='180' height='180' filter='url(%23n)' opacity='0.55'/></svg>\")";

type Props = {
  /** 0 → flat black, 1 → full ambient light */
  intensity?: number;
  /** where the main light sits, in fractions of the frame */
  lightX?: number;
  lightY?: number;
  tint?: string;
  children?: React.ReactNode;
};

/**
 * The room the whole film is shot in: near-black, one soft light source, a
 * vignette and a whisper of grain. Every scene sits on top of this.
 */
export const Backdrop: React.FC<Props> = ({
  intensity = 1,
  lightX = 0.5,
  lightY = 0.42,
  tint = theme.color.accent,
  children,
}) => {
  return (
    <AbsoluteFill style={{backgroundColor: theme.color.bg}}>
      <AbsoluteFill
        style={{
          opacity: intensity,
          background: `radial-gradient(60% 42% at ${lightX * 100}% ${
            lightY * 100
          }%, ${hexA(tint, 0.16)} 0%, ${hexA(tint, 0.05)} 38%, rgba(0,0,0,0) 72%)`,
        }}
      />
      <AbsoluteFill
        style={{
          opacity: intensity * 0.8,
          background: `radial-gradient(46% 30% at 18% 82%, ${hexA(
            '#2B1E5A',
            0.28,
          )} 0%, rgba(0,0,0,0) 70%)`,
        }}
      />
      {children}
      {/* vignette */}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(82% 58% at 50% 48%, rgba(0,0,0,0) 48%, rgba(0,0,0,0.45) 100%)',
          pointerEvents: 'none',
        }}
      />
      {/* grain */}
      <AbsoluteFill
        style={{
          backgroundImage: NOISE,
          backgroundRepeat: 'repeat',
          opacity: 0.05,
          mixBlendMode: 'overlay',
          pointerEvents: 'none',
        }}
      />
    </AbsoluteFill>
  );
};
