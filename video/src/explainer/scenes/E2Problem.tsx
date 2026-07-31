import React from 'react';
import {AbsoluteFill, Img, interpolate, useCurrentFrame} from 'remotion';
import {EASE, ramp, sampleCamera} from '../../anim';
import {BEFORE_EMAIL} from '../../assets';
import {CameraStage} from '../../components/CameraStage';
import {EmailWindow} from '../../components/EmailWindow';
import {SOURCE_EMAIL} from '../../content';
import {theme} from '../../theme';
import {MiniChip} from '../components/Callout';
import {EMAIL_OFFSET_Y, EMAIL_WINDOW, focusShot, wideShot} from '../components/EmailShot';
import {BEFORE_MARKS} from '../marks';
import {SCENES} from '../timing';
import {sec, timeOfPhrase} from '../transcript';

/**
 * The categories the narration lists. Each chip is cued by the words that name
 * it, and they are labels for the kinds of email that arrive — not claims about
 * the message on screen.
 */
const CATEGORIES = [
  {label: 'PAYMENT DEADLINE', phrase: 'a payment deadline'},
  {label: 'EVENT', phrase: 'an event'},
  {label: 'APPOINTMENT', phrase: 'an appointment'},
  {label: 'DOCUMENT', phrase: 'a document'},
];

/** Copies stacked behind, in stage units — blurred, so they read as volume. */
const GHOSTS = [
  {left: -78, top: -60, rotate: -2.4, scale: 0.95, at: 4.6},
  {left: 86, top: -104, rotate: 2.1, scale: 0.9, at: 5.2},
  {left: -34, top: -146, rotate: -1.1, scale: 0.85, at: 5.8},
];

/**
 * The message we have been reading turns out to be one of many. The camera
 * pulls back off it, copies stack up behind, and the kinds of thing buried in
 * them get named as they are said.
 */
export const E2Problem: React.FC<{duration: number}> = ({duration}) => {
  const frame = useCurrentFrame();
  /** transcript times are absolute; this scene's frames are not */
  const local = (seconds: number) => sec(seconds) - SCENES.PROBLEM.from;

  const wide = wideShot(BEFORE_EMAIL);
  const cam = sampleCamera(frame, [
    {at: 0, ...focusShot(BEFORE_EMAIL, 0.44, 1.26)},
    {at: sec(2.6), ...focusShot(BEFORE_EMAIL, 0.38, 1.06), easing: EASE.soft},
    {at: sec(4.8), x: wide.x, y: wide.y, s: wide.s, easing: EASE.soft},
    {at: sec(7.4), x: wide.x, y: wide.y, s: wide.s * 0.72, easing: EASE.soft},
  ]);

  // as the camera pulls back, the whole stack drops down the frame to open up
  // clear space at the top for the labels
  const offsetY = interpolate(
    frame,
    [sec(5.4), sec(7.4)],
    [EMAIL_OFFSET_Y, 120],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE.soft},
  );

  const bodyHeight = Math.round(
    (EMAIL_WINDOW.width * BEFORE_EMAIL.height) / BEFORE_EMAIL.width,
  );
  const windowHeight = bodyHeight + EMAIL_WINDOW.chrome;

  const clear = ramp(frame, duration - sec(0.75), sec(0.55), EASE.in);

  return (
    <AbsoluteFill
      style={{
        opacity: 1 - clear,
        transform: `scale(${(1 - clear * 0.06).toFixed(4)})`,
      }}
    >
      <CameraStage
        stageWidth={EMAIL_WINDOW.width}
        stageHeight={windowHeight}
        cam={cam}
        offsetY={offsetY}
      >
        {/* the pile behind the one we were reading */}
        {GHOSTS.map((ghost, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: ghost.left,
              top: ghost.top,
              width: EMAIL_WINDOW.width,
              height: windowHeight,
              transform: `rotate(${ghost.rotate}deg) scale(${ghost.scale})`,
              transformOrigin: '50% 100%',
              borderRadius: theme.radius.md,
              overflow: 'hidden',
              border: `1px solid ${theme.color.line}`,
              boxShadow: theme.shadow.window,
              opacity: ramp(frame, sec(ghost.at), 16, EASE.out) * 0.6,
              filter: 'blur(6px) saturate(0.55)',
            }}
          >
            <Img
              src={BEFORE_EMAIL.src}
              style={{width: '100%', display: 'block'}}
            />
            <AbsoluteFill style={{background: 'rgba(5,6,10,0.45)'}} />
          </div>
        ))}

        <EmailWindow
          image={BEFORE_EMAIL}
          width={EMAIL_WINDOW.width}
          bodyHeight={bodyHeight}
          title={SOURCE_EMAIL.subject}
          glow={0.7}
          highlights={[
            {...BEFORE_MARKS.amount, progress: 1 - ramp(frame, sec(2.2), 14)},
            {...BEFORE_MARKS.deadline, progress: 1 - ramp(frame, sec(1.8), 14)},
          ]}
        />
      </CameraStage>

      {/* what tends to be inside them, named as it is said */}
      <AbsoluteFill
        style={{
          alignItems: 'center',
          justifyContent: 'flex-start',
          paddingTop: 300,
        }}
      >
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: 18,
            maxWidth: 900,
          }}
        >
          {CATEGORIES.map((category) => (
            <MiniChip
              key={category.label}
              label={category.label}
              progress={ramp(
                frame,
                local(timeOfPhrase(category.phrase)) - 4,
                12,
                EASE.out,
              )}
            />
          ))}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
