import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {EASE, ramp, springAt} from '../anim';
import {AFTER_EMAIL, BEFORE_EMAIL} from '../assets';
import {Backdrop} from '../components/Backdrop';
import {EmailWindow} from '../components/EmailWindow';
import {Tag} from '../components/Tag';
import {TextReveal} from '../components/TextReveal';
import {BEFORE_HIGHLIGHTS, SOURCE_EMAIL, SUMMARY} from '../content';
import {hexA, theme} from '../theme';

const CENTER_Y = 940;

const BEFORE_W = 940;
/** deliberately shorter than the message: it has to run off the bottom */
const BEFORE_BODY = 520;
const AFTER_W = 820;

/** the beats of the transformation */
const T = {
  scrollFrom: 4,
  scrollTo: 46,
  markA: 26,
  markB: 34,
  collapse: 58,
  collapseLen: 14,
  afterIn: 68,
  afterTag: 74,
  pillA: 88,
  pillB: 96,
  action: 104,
};

/**
 * The payoff. A long message runs off the bottom of its window, the two things
 * that actually matter light up, and then the whole thing compresses through a
 * line of light into the summary that was sent instead.
 */
export const S5BeforeAfter: React.FC<{duration: number}> = ({duration}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const afterBodyH = Math.round((AFTER_W * AFTER_EMAIL.height) / AFTER_EMAIL.width);
  const beforeH = BEFORE_BODY + 64;
  const afterH = afterBodyH + 64;

  const beforeIn = springAt({frame, fps, delay: 0, damping: 200, stiffness: 90});
  // stops short of the end — the message is still going when we cut away
  const scroll = interpolate(frame, [T.scrollFrom, T.scrollTo], [0, 0.78], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EASE.soft,
  });

  const collapse = ramp(frame, T.collapse, T.collapseLen, EASE.in);
  const beforeSquash = 1 - collapse * 0.96;
  const beforeOpacity =
    Math.min(beforeIn, 1) *
    interpolate(frame, [T.collapse + 6, T.collapse + T.collapseLen], [1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });

  const line = interpolate(
    frame,
    [T.collapse + 4, T.collapse + 12, T.afterIn + 6, T.afterIn + 14],
    [0, 1, 1, 0],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE.soft},
  );

  const afterIn = springAt({
    frame,
    fps,
    delay: T.afterIn,
    damping: 26,
    stiffness: 110,
    mass: 0.9,
  });
  const afterSquash = interpolate(afterIn, [0, 1], [0.06, 1], {
    extrapolateRight: 'clamp',
  });

  // A slow push through the "before", released as it collapses.
  const push =
    interpolate(frame, [0, T.collapse], [0.975, 1.06], {
      extrapolateRight: 'clamp',
      easing: EASE.soft,
    }) *
    interpolate(frame, [T.collapse, T.collapse + T.collapseLen], [1, 0.945], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: EASE.soft,
    });
  const rise = interpolate(frame, [0, T.collapse], [10, -22], {
    extrapolateRight: 'clamp',
    easing: EASE.soft,
  });

  const markProgress = (at: number) =>
    Math.max(
      0,
      ramp(frame, at, 12, EASE.out) - ramp(frame, T.collapse - 2, 8, EASE.soft),
    );

  return (
    <AbsoluteFill>
      <Backdrop
        intensity={interpolate(frame, [0, 16], [0.7, 1], {
          extrapolateRight: 'clamp',
        })}
        lightY={0.46}
      />

      <AbsoluteFill
        style={{
          transform: `translateY(${rise.toFixed(2)}px) scale(${push.toFixed(
            4,
          )})`,
          transformOrigin: '50% 48%',
        }}
      >
        {/* ── BEFORE ───────────────────────────────────────────────────── */}
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: CENTER_Y - beforeH / 2 - 104,
            transform: 'translateX(-50%)',
            opacity: beforeOpacity * (1 - collapse),
          }}
        >
          <Tag tone="neutral">BEFORE</Tag>
        </div>

        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: CENTER_Y - beforeH / 2,
            transform: `translateX(-50%) scale(${interpolate(
              beforeIn,
              [0, 1],
              [0.96, 1],
            ).toFixed(4)})`,
            opacity: beforeOpacity,
            filter: collapse > 0.02 ? `blur(${(collapse * 10).toFixed(2)}px)` : undefined,
          }}
        >
          <EmailWindow
            image={BEFORE_EMAIL}
            width={BEFORE_W}
            bodyHeight={BEFORE_BODY}
            scroll={scroll}
            squash={beforeSquash}
            glow={0.6}
            title={SOURCE_EMAIL.subject}
            highlights={[
              {...BEFORE_HIGHLIGHTS[0], progress: markProgress(T.markA)},
              {...BEFORE_HIGHLIGHTS[1], progress: markProgress(T.markB)},
            ]}
          />
        </div>

        {/* ── the compression itself ───────────────────────────────────── */}
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: CENTER_Y,
            width: interpolate(line, [0, 1], [180, 840]),
            height: 3,
            marginTop: -1.5,
            transform: 'translateX(-50%)',
            borderRadius: 999,
            background: `linear-gradient(90deg, rgba(0,0,0,0) 0%, ${theme.color.accentSoft} 50%, rgba(0,0,0,0) 100%)`,
            boxShadow: `0 0 60px ${hexA(theme.color.accent, 0.8 * line)}`,
            opacity: line,
          }}
        />

        {/* ── AFTER ────────────────────────────────────────────────────── */}
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: CENTER_Y - afterH / 2 - 104,
            transform: 'translateX(-50%)',
            display: 'flex',
            gap: 16,
            opacity: ramp(frame, T.afterTag, 12, EASE.out),
          }}
        >
          <Tag tone="accent">AFTER</Tag>
          <Tag tone="warn">
            {SUMMARY.type} · {SUMMARY.priority}
          </Tag>
        </div>

        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: CENTER_Y - afterH / 2,
            transform: 'translateX(-50%)',
            opacity: Math.min(1, afterIn * 2.2),
          }}
        >
          <EmailWindow
            image={AFTER_EMAIL}
            width={AFTER_W}
            bodyHeight={afterBodyH}
            title={`[Life Admin] ${SUMMARY.type}: ${SUMMARY.title}`}
            squash={afterSquash}
            glow={1}
          />
        </div>

        {/* ── what the summary actually says ───────────────────────────── */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: CENTER_Y + afterH / 2 + 56,
            display: 'flex',
            justifyContent: 'center',
            gap: 20,
          }}
        >
          <TextReveal delay={T.pillA} travel={16} blurAmount={10}>
            <Pill accent>{SUMMARY.amount}</Pill>
          </TextReveal>
          <TextReveal delay={T.pillB} travel={16} blurAmount={10}>
            <Pill>{SUMMARY.due}</Pill>
          </TextReveal>
        </div>

        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: CENTER_Y + afterH / 2 + 152,
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <TextReveal
            delay={T.action}
            travel={14}
            blurAmount={10}
            style={{
              fontSize: 32,
              fontWeight: 500,
              color: theme.color.textMuted,
              letterSpacing: -0.2,
            }}
          >
            {SUMMARY.action}
          </TextReveal>
        </div>
      </AbsoluteFill>

      {/* out on a dip to black so the next statement lands clean */}
      <AbsoluteFill
        style={{
          backgroundColor: theme.color.bg,
          opacity: ramp(frame, duration - 8, 8, EASE.soft),
        }}
      />
    </AbsoluteFill>
  );
};

const Pill: React.FC<{children: React.ReactNode; accent?: boolean}> = ({
  children,
  accent,
}) => (
  <div
    style={{
      padding: '18px 34px',
      borderRadius: 999,
      fontFamily: theme.font,
      fontSize: accent ? 46 : 38,
      fontWeight: accent ? 700 : 600,
      letterSpacing: -0.8,
      color: theme.color.text,
      border: `1px solid ${
        accent ? hexA(theme.color.accentSoft, 0.4) : theme.color.line
      }`,
      background: accent
        ? `linear-gradient(180deg, ${hexA(theme.color.accent, 0.22)} 0%, ${hexA(
            theme.color.accent,
            0.08,
          )} 100%)`
        : 'rgba(255,255,255,0.03)',
      boxShadow: accent
        ? `0 0 50px ${hexA(theme.color.accent, 0.3)}`
        : undefined,
      whiteSpace: 'nowrap',
    }}
  >
    {children}
  </div>
);
