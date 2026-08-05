import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {EASE, ramp, springAt} from '../../anim';
import {Callout} from '../../explainer/components/Callout';
import {REMINDER_CARD} from '../assets';
import {MediaShot} from '../components/MediaShot';

type Props = {
  duration: number;
  /** 'arrive' springs the card in; 'send' goes in on the draft line */
  beat: 'arrive' | 'send';
};

/**
 * What actually lands on the phone on day seven: the reminder, with the message
 * already drafted. Two beats — it arriving, and the line at the bottom of it
 * that says the draft is ready.
 */
export const JReminder: React.FC<Props> = ({duration, beat}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const arrive = springAt({
    frame,
    fps,
    delay: 2,
    damping: 24,
    stiffness: 95,
    mass: 0.9,
  });

  const cam =
    beat === 'arrive'
      ? {
          x: 0.5,
          y: 0.5,
          s: 0.9 + arrive * 0.06,
        }
      : {
          // in on the "Draft ready · tap to send" line at the foot of the card,
          // but never so far that the message itself falls off the edge
          x: 0.5,
          y: 0.74,
          s: 1.1 + ramp(frame, 0, duration, EASE.soft) * 0.1,
        };

  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{
          opacity: beat === 'arrive' ? Math.min(1, arrive * 2) : 1,
          transform:
            beat === 'arrive'
              ? `translateY(${((1 - arrive) * 40).toFixed(1)}px)`
              : undefined,
        }}
      >
        <MediaShot
          media={REMINDER_CARD}
          kind="image"
          stageWidth={960}
          cam={cam}
          offsetY={beat === 'arrive' ? -190 : -120}
          glow={0.8}
        />
      </AbsoluteFill>

      {beat === 'arrive' ? (
        <AbsoluteFill
          style={{
            alignItems: 'center',
            justifyContent: 'flex-start',
            paddingTop: 1090,
            opacity: Math.max(
              0,
              ramp(frame, 16, 14, EASE.out) -
                ramp(frame, duration - 10, 8, EASE.soft),
            ),
          }}
        >
          <Callout
            index="5"
            title="DAY 7 — REMINDER"
            subtitle="With the follow-up already drafted"
            progress={1}
            align="center"
          />
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};
