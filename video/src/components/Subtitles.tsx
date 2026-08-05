import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {EASE} from '../anim';
import type {SubtitleLine} from '../lib/transcript';
import {hexA, theme} from '../theme';

type Props = {
  lines: SubtitleLine[];
  isEmphasised?: (word: string) => boolean;
  /** distance from the bottom of the frame to the bottom of the subtitle */
  bottom?: number;
  maxWidth?: number;
  fontSize?: number;
};

/**
 * Subtitles built from word timings, not typed by hand: two to five words at a
 * time, with the word currently being said lifted out of the line. Everything
 * else stays still — the eye should never have to chase the caption.
 *
 * Mounted outside the scene sequences so it runs unbroken across every cut.
 */
export const Subtitles: React.FC<Props> = ({
  lines,
  isEmphasised,
  bottom = 380,
  maxWidth = 880,
  fontSize = 52,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  const index = lines.findIndex(
    (line) => t >= line.start - 0.14 && t < line.end,
  );
  if (index === -1) return null;
  const line = lines[index];

  const enter = interpolate(t, [line.start - 0.14, line.start + 0.08], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EASE.out,
  });
  const exit = interpolate(t, [line.end - 0.12, line.end], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EASE.soft,
  });
  const alpha = Math.min(enter, 1 - exit);

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'flex-end',
        alignItems: 'center',
        paddingBottom: bottom,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          maxWidth,
          padding: '20px 34px',
          borderRadius: theme.radius.md,
          background: 'rgba(8, 10, 16, 0.62)',
          border: `1px solid ${theme.color.line}`,
          boxShadow: '0 20px 60px rgba(0,0,0,0.45)',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: `0 ${Math.round(fontSize * 0.3)}px`,
          opacity: alpha,
          transform: `translateY(${((1 - enter) * 12).toFixed(2)}px)`,
        }}
      >
        {line.words.map((w, i) => {
          const active = t >= w.start && t < w.end;
          const spoken = t >= w.end;
          const accent = isEmphasised?.(w.word) ?? false;

          const color = active
            ? accent
              ? theme.color.accentSoft
              : '#FFFFFF'
            : spoken
              ? 'rgba(245,247,250,0.92)'
              : 'rgba(245,247,250,0.5)';

          return (
            <span
              key={i}
              style={{
                fontFamily: theme.font,
                fontSize,
                fontWeight: 600,
                letterSpacing: -1,
                lineHeight: 1.24,
                color,
                textShadow: active
                  ? `0 0 28px ${hexA(
                      accent ? theme.color.accent : '#FFFFFF',
                      0.45,
                    )}`
                  : undefined,
                transform: `scale(${active ? 1.045 : 1})`,
                transformOrigin: 'center bottom',
                display: 'inline-block',
                whiteSpace: 'pre',
              }}
            >
              {w.word}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
