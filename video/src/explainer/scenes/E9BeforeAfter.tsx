import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {EASE, ramp, sampleCamera, springAt} from '../../anim';
import {AFTER_EMAIL, BEFORE_EMAIL} from '../../assets';
import {Tag} from '../../components/Tag';
import {SOURCE_EMAIL, SUMMARY} from '../../content';
import {hexA, theme} from '../../theme';
import {EmailShot, focusShot, wideShot} from '../components/EmailShot';
import {AFTER_MARKS, BEFORE_MARKS} from '../marks';
import {sec} from '../transcript';

/** the beats, in seconds from the start of the scene */
const T = {
  compress: 2.9,
  compressLen: 1.1,
  afterIn: 3.7,
  afterTag: 4.3,
  markAmount: 6.2,
  markDue: 7.0,
  markAction: 7.8,
};

/**
 * The long message is squeezed out of the frame through a line of light and the
 * summary opens in its place, then the camera goes in on the three lines that
 * replaced the whole email.
 */
export const E9BeforeAfter: React.FC<{duration: number}> = ({duration}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const compress = ramp(frame, sec(T.compress), sec(T.compressLen), EASE.in);
  const beforeWide = wideShot(BEFORE_EMAIL);
  const beforeCam = sampleCamera(frame, [
    {at: 0, x: beforeWide.x, y: beforeWide.y, s: beforeWide.s * 0.98},
    {at: sec(T.compress), x: beforeWide.x, y: beforeWide.y, s: beforeWide.s * 1.05},
  ]);

  const afterIn = springAt({
    frame,
    fps,
    delay: sec(T.afterIn),
    damping: 26,
    stiffness: 100,
    mass: 0.9,
  });
  const afterWide = wideShot(AFTER_EMAIL);
  const afterCam = sampleCamera(frame, [
    {at: sec(T.afterIn), x: afterWide.x, y: afterWide.y, s: afterWide.s},
    {
      at: sec(T.markAmount),
      x: afterWide.x,
      y: afterWide.y,
      s: afterWide.s * 1.04,
      easing: EASE.soft,
    },
    {
      at: duration - sec(0.4),
      // pulled left so the text stays inside the frame at this zoom
      ...focusShot(AFTER_EMAIL, 0.5, 2.15, 0.34),
      easing: EASE.soft,
    },
  ]);

  const line = interpolate(
    frame,
    [
      sec(T.compress + 0.3),
      sec(T.compress + 0.7),
      sec(T.afterIn + 0.25),
      sec(T.afterIn + 0.6),
    ],
    [0, 1, 1, 0],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE.soft},
  );

  return (
    <AbsoluteFill>
      {/* BEFORE */}
      <AbsoluteFill
        style={{
          opacity: Math.max(0, 1 - compress * 1.6),
          transform: `scaleY(${(1 - compress * 0.94).toFixed(4)})`,
          transformOrigin: '50% 50%',
          filter: compress > 0.02 ? `blur(${(compress * 12).toFixed(2)}px)` : undefined,
        }}
      >
        <EmailShot
          image={BEFORE_EMAIL}
          title={SOURCE_EMAIL.subject}
          cam={beforeCam}
          glow={0.5}
          highlights={[
            {...BEFORE_MARKS.amount, progress: ramp(frame, sec(0.6), 12)},
            {...BEFORE_MARKS.deadline, progress: ramp(frame, sec(1.2), 12)},
          ]}
        />
      </AbsoluteFill>

      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
        <div
          style={{
            position: 'absolute',
            top: 930,
            width: interpolate(line, [0, 1], [200, 900]),
            height: 3,
            borderRadius: 999,
            background: `linear-gradient(90deg, rgba(0,0,0,0) 0%, ${theme.color.accentSoft} 50%, rgba(0,0,0,0) 100%)`,
            boxShadow: `0 0 60px ${hexA(theme.color.accent, 0.8 * line)}`,
            opacity: line,
          }}
        />
      </AbsoluteFill>

      {/* AFTER */}
      <AbsoluteFill
        style={{
          opacity: Math.min(1, afterIn * 2.4),
          transform: `scaleY(${interpolate(afterIn, [0, 1], [0.06, 1], {
            extrapolateRight: 'clamp',
          }).toFixed(4)})`,
          transformOrigin: '50% 50%',
        }}
      >
        <EmailShot
          image={AFTER_EMAIL}
          title={`[Life Admin] ${SUMMARY.type}: ${SUMMARY.title}`}
          cam={afterCam}
          glow={1}
          highlights={[
            {...AFTER_MARKS.amount, progress: ramp(frame, sec(T.markAmount), 10)},
            {...AFTER_MARKS.due, progress: ramp(frame, sec(T.markDue), 10)},
            {...AFTER_MARKS.action, progress: ramp(frame, sec(T.markAction), 10)},
          ]}
        />
      </AbsoluteFill>

      {/* labels */}
      <AbsoluteFill
        style={{
          alignItems: 'center',
          justifyContent: 'flex-start',
          paddingTop: 1195,
        }}
      >
        <div style={{opacity: 1 - compress * 1.6}}>
          <Tag tone="neutral">BEFORE</Tag>
        </div>
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          alignItems: 'center',
          justifyContent: 'flex-start',
          paddingTop: 1195,
        }}
      >
        <div style={{opacity: ramp(frame, sec(T.afterTag), 12, EASE.out)}}>
          <Tag tone="accent">AFTER</Tag>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
