import React from 'react';
import {hexA, theme} from '../../theme';

export type FlowStep = {label: string; hint?: string};

type Props = {
  steps: FlowStep[];
  /** 0–1 per step */
  progress: number[];
  width?: number;
};

/**
 * EMAIL → AI → IMPORTANT INFORMATION → SUMMARY, drawn as the plainest possible
 * chain. It exists to name what the viewer has just watched happen, so it must
 * not compete with the recording behind it.
 */
export const FlowDiagram: React.FC<Props> = ({steps, progress, width = 620}) => (
  <div
    style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      width,
    }}
  >
    {steps.map((step, i) => {
      const p = Math.max(0, Math.min(1, progress[i] ?? 0));
      const isLast = i === steps.length - 1;
      return (
        <React.Fragment key={step.label}>
          <div
            style={{
              width: '100%',
              padding: '18px 28px',
              borderRadius: theme.radius.md,
              background: isLast
                ? `linear-gradient(180deg, ${hexA(
                    theme.color.accent,
                    0.22,
                  )} 0%, ${hexA(theme.color.accent, 0.08)} 100%)`
                : 'rgba(14, 17, 25, 0.88)',
              border: `1px solid ${
                isLast
                  ? hexA(theme.color.accentSoft, 0.4)
                  : theme.color.line
              }`,
              boxShadow: isLast
                ? `0 0 50px ${hexA(theme.color.accent, 0.26 * p)}`
                : '0 16px 40px rgba(0,0,0,0.4)',
              textAlign: 'center',
              opacity: p,
              transform: `translateY(${((1 - p) * 12).toFixed(2)}px)`,
              fontFamily: theme.font,
            }}
          >
            <div
              style={{
                fontSize: 32,
                fontWeight: 700,
                letterSpacing: 2,
                color: theme.color.text,
              }}
            >
              {step.label}
            </div>
            {step.hint ? (
              <div
                style={{
                  marginTop: 4,
                  fontSize: 24,
                  fontWeight: 500,
                  letterSpacing: -0.2,
                  color: theme.color.textMuted,
                }}
              >
                {step.hint}
              </div>
            ) : null}
          </div>

          {!isLast ? (
            <div
              style={{
                width: 2,
                height: 30,
                margin: '8px 0',
                background: `linear-gradient(180deg, ${hexA(
                  theme.color.accentSoft,
                  0.5,
                )} 0%, ${hexA(theme.color.accentSoft, 0.08)} 100%)`,
                opacity: p,
              }}
            />
          ) : null}
        </React.Fragment>
      );
    })}
  </div>
);
