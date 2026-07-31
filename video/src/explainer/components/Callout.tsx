import React from 'react';
import {interpolate} from 'remotion';
import {EASE} from '../../anim';
import {hexA, theme} from '../../theme';

type Props = {
  /** "1", "2", "3" — the step this callout is explaining */
  index?: string;
  title: string;
  subtitle?: string;
  /** 0 → gone, 1 → fully in */
  progress: number;
  align?: 'left' | 'center';
  style?: React.CSSProperties;
};

/**
 * ┌────────────────────────┐
 * │ 2 · AI ANALYSIS        │
 * │ Understands the email  │
 * └────────────────────────┘
 *
 * Fades in, rises a few pixels, sits still while it is being talked about,
 * fades out. It is always placed clear of the node it belongs to.
 */
export const Callout: React.FC<Props> = ({
  index,
  title,
  subtitle,
  progress,
  align = 'left',
  style,
}) => {
  const p = Math.max(0, Math.min(1, progress));
  if (p <= 0.001) return null;

  const y = interpolate(p, [0, 1], [16, 0], {easing: EASE.out});

  return (
    <div
      style={{
        display: 'inline-flex',
        flexDirection: 'column',
        alignItems: align === 'center' ? 'center' : 'flex-start',
        gap: 6,
        padding: '22px 30px 24px',
        borderRadius: theme.radius.md,
        background: 'rgba(12, 15, 23, 0.9)',
        border: `1px solid ${hexA(theme.color.accentSoft, 0.26)}`,
        boxShadow: `0 24px 60px rgba(0,0,0,0.55), 0 0 46px ${hexA(
          theme.color.accent,
          0.18 * p,
        )}`,
        borderLeft:
          align === 'left'
            ? `3px solid ${hexA(theme.color.accentSoft, 0.85)}`
            : undefined,
        opacity: p,
        transform: `translateY(${y.toFixed(2)}px)`,
        fontFamily: theme.font,
        ...style,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          fontSize: 30,
          fontWeight: 700,
          letterSpacing: 2.2,
          color: theme.color.text,
          whiteSpace: 'nowrap',
        }}
      >
        {index ? (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 36,
              height: 36,
              borderRadius: 10,
              background: hexA(theme.color.accent, 0.22),
              border: `1px solid ${hexA(theme.color.accentSoft, 0.35)}`,
              color: theme.color.accentSoft,
              fontSize: 22,
              letterSpacing: 0,
            }}
          >
            {index}
          </span>
        ) : null}
        {title}
      </div>
      {subtitle ? (
        <div
          style={{
            fontSize: 26,
            fontWeight: 500,
            letterSpacing: -0.2,
            color: theme.color.textMuted,
            whiteSpace: 'nowrap',
          }}
        >
          {subtitle}
        </div>
      ) : null}
    </div>
  );
};

/** The small labels that pop around the extraction node. */
export const MiniChip: React.FC<{label: string; progress: number}> = ({
  label,
  progress,
}) => {
  const p = Math.max(0, Math.min(1, progress));
  if (p <= 0.001) return null;
  return (
    <div
      style={{
        padding: '12px 22px',
        borderRadius: 999,
        background: 'rgba(12, 15, 23, 0.92)',
        border: `1px solid ${hexA(theme.color.accentSoft, 0.3)}`,
        boxShadow: `0 0 30px ${hexA(theme.color.accent, 0.22 * p)}`,
        fontFamily: theme.font,
        fontSize: 26,
        fontWeight: 600,
        letterSpacing: 2,
        color: theme.color.text,
        whiteSpace: 'nowrap',
        opacity: p,
        transform: `translateY(${((1 - p) * 12).toFixed(2)}px) scale(${(
          0.94 +
          p * 0.06
        ).toFixed(3)})`,
      }}
    >
      {label}
    </div>
  );
};
