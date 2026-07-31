import React from 'react';
import {hexA, theme} from '../theme';

type Props = {
  children: React.ReactNode;
  tone?: 'neutral' | 'accent' | 'warn';
  size?: number;
  style?: React.CSSProperties;
};

const TONES = {
  neutral: {fg: theme.color.textMuted, bd: theme.color.line, dot: '#6B7280'},
  accent: {fg: theme.color.text, bd: hexA(theme.color.accentSoft, 0.34), dot: theme.color.accentSoft},
  warn: {fg: theme.color.text, bd: hexA(theme.color.warn, 0.34), dot: theme.color.warn},
};

/** The small uppercase label used for BEFORE / AFTER and status chips. */
export const Tag: React.FC<Props> = ({
  children,
  tone = 'neutral',
  size = 24,
  style,
}) => {
  const t = TONES[tone];
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 12,
        padding: `${size * 0.42}px ${size * 0.95}px`,
        borderRadius: 999,
        border: `1px solid ${t.bd}`,
        background: 'rgba(255,255,255,0.03)',
        fontFamily: theme.font,
        fontSize: size,
        fontWeight: 600,
        letterSpacing: size * 0.13,
        color: t.fg,
        whiteSpace: 'nowrap',
        ...style,
      }}
    >
      <span
        style={{
          width: size * 0.3,
          height: size * 0.3,
          borderRadius: 999,
          background: t.dot,
          boxShadow: `0 0 ${size * 0.6}px ${hexA(t.dot, 0.9)}`,
        }}
      />
      {children}
    </div>
  );
};
