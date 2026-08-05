import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {EASE, ramp, sampleCamera} from '../../anim';
import {TextReveal} from '../../components/TextReveal';
import {hexA, theme} from '../../theme';
import {SHEET_CLIP} from '../assets';
import {MediaShot} from '../components/MediaShot';
import {SHEET_ROW} from '../marks';
import {SCENES} from '../timing';
import {sec, timeOfPhrase} from '../transcript';

const DateCard: React.FC<{
  label: string;
  value: string;
  accent?: boolean;
  progress: number;
}> = ({label, value, accent, progress}) => (
  <div
    style={{
      minWidth: 340,
      padding: '26px 34px',
      borderRadius: theme.radius.md,
      border: `1px solid ${
        accent ? hexA(theme.color.accentSoft, 0.4) : theme.color.line
      }`,
      background: accent
        ? `linear-gradient(180deg, ${hexA(theme.color.accent, 0.18)} 0%, ${hexA(
            theme.color.accent,
            0.06,
          )} 100%)`
        : 'rgba(255,255,255,0.03)',
      boxShadow: accent
        ? `0 0 50px ${hexA(theme.color.accent, 0.24 * progress)}`
        : undefined,
      textAlign: 'center',
      fontFamily: theme.font,
      opacity: progress,
      transform: `translateY(${((1 - progress) * 14).toFixed(2)}px)`,
    }}
  >
    <div
      style={{
        fontSize: 22,
        fontWeight: 600,
        letterSpacing: 2.4,
        color: theme.color.textFaint,
      }}
    >
      {label}
    </div>
    <div
      style={{
        marginTop: 10,
        fontSize: 46,
        fontWeight: 700,
        letterSpacing: -1,
        color: theme.color.text,
        fontVariantNumeric: 'tabular-nums',
      }}
    >
      {value}
    </div>
  </div>
);

/**
 * The week, made concrete with the two dates that are actually in the sheet:
 * applied on the fourth, due on the eleventh. Then the sheet itself, which is
 * where the question "which one is due today" really lives.
 */
export const J2Problem: React.FC<{duration: number}> = ({duration}) => {
  const frame = useCurrentFrame();
  const local = (seconds: number) => sec(seconds) - SCENES.PROBLEM.from;

  const appliedIn = ramp(frame, sec(0.5), 14, EASE.out);
  const gapIn = ramp(frame, sec(1.7), 14, EASE.out);
  const dueIn = ramp(frame, sec(2.6), 14, EASE.out);

  const sheetAt = local(timeOfPhrase('Nobody follows up'));
  const datesOut = ramp(frame, sheetAt - 6, 14, EASE.in);
  const sheetIn = ramp(frame, sheetAt, 16, EASE.out);

  const cam = sampleCamera(frame, [
    {at: sheetAt, x: 0.34, y: 0.5, s: 1.28},
    {at: duration, x: 0.62, y: 0.5, s: 1.28, easing: EASE.soft},
  ]);

  return (
    <AbsoluteFill>
      {/* the two dates, seven days apart */}
      <AbsoluteFill
        style={{
          alignItems: 'center',
          justifyContent: 'flex-start',
          paddingTop: 470,
          gap: 22,
          opacity: 1 - datesOut,
          transform: `scale(${(1 - datesOut * 0.05).toFixed(4)})`,
        }}
      >
        <DateCard label="APPLIED" value={SHEET_ROW.applied} progress={appliedIn} />
        <div
          style={{
            opacity: gapIn,
            fontFamily: theme.font,
            fontSize: 26,
            fontWeight: 600,
            letterSpacing: 3,
            color: theme.color.textMuted,
          }}
        >
          + 7 DAYS
        </div>
        <DateCard
          label="FOLLOW-UP DUE"
          value={SHEET_ROW.followUp}
          accent
          progress={dueIn}
        />
      </AbsoluteFill>

      {/* and the sheet those dates live in */}
      <AbsoluteFill style={{opacity: sheetIn}}>
        <MediaShot
          media={SHEET_CLIP}
          stageWidth={1240}
          cam={cam}
          offsetY={-300}
          glow={0.5}
        />
      </AbsoluteFill>

      <AbsoluteFill
        style={{
          alignItems: 'center',
          justifyContent: 'flex-start',
          paddingTop: 1080,
          opacity: sheetIn,
        }}
      >
        <TextReveal delay={sheetAt + 10} travel={14} blurAmount={10}>
          <div
            style={{
              padding: '14px 26px',
              borderRadius: 999,
              border: `1px solid ${theme.color.line}`,
              background: 'rgba(255,255,255,0.03)',
              fontFamily: theme.font,
              fontSize: 26,
              fontWeight: 600,
              letterSpacing: 2,
              color: theme.color.textMuted,
            }}
          >
            WHICH ONE IS DUE TODAY?
          </div>
        </TextReveal>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
