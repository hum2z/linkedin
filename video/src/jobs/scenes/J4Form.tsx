import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {EASE, ramp, sampleCamera} from '../../anim';
import {Callout, MiniChip} from '../../explainer/components/Callout';
import {FORM_CLIP} from '../assets';
import {MediaShot} from '../components/MediaShot';
import {SCENES} from '../timing';
import {sec, timeOfPhrase} from '../transcript';

/** The fields, cued by the words that name them. */
const FIELDS = [
  {label: 'COMPANY', phrase: 'Company,'},
  {label: 'ROLE', phrase: 'role,'},
  {label: 'JOB LINK', phrase: 'link,'},
  {label: 'NOTES', phrase: 'notes.'},
];

/**
 * The one manual step in the whole system, at full size, with the fields named
 * as they are said.
 */
export const J4Form: React.FC<{duration: number}> = ({duration}) => {
  const frame = useCurrentFrame();
  const local = (seconds: number) => sec(seconds) - SCENES.FORM.from;

  const cam = sampleCamera(frame, [
    {at: 0, x: 0.5, y: 0.5, s: 0.9},
    {at: sec(3), x: 0.5, y: 0.42, s: 1.0, easing: EASE.soft},
    {at: duration, x: 0.5, y: 0.4, s: 1.06, easing: EASE.soft},
  ]);

  const manualAt = local(timeOfPhrase("That's the only manual step"));

  return (
    <AbsoluteFill>
      <MediaShot
        media={FORM_CLIP}
        stageWidth={540}
        cam={cam}
        offsetY={-190}
        glow={0.75}
      />

      <AbsoluteFill
        style={{
          alignItems: 'center',
          justifyContent: 'flex-start',
          paddingTop: 296,
          opacity: Math.max(
            0,
            ramp(frame, 14, 14, EASE.out) - ramp(frame, manualAt - 8, 12, EASE.soft),
          ),
        }}
      >
        <Callout
          index="1"
          title="ONE FORM"
          subtitle="Filled in right after you apply"
          progress={1}
          align="center"
        />
      </AbsoluteFill>

      {/* the fields, named as they are spoken */}
      <AbsoluteFill
        style={{
          alignItems: 'center',
          justifyContent: 'flex-start',
          paddingTop: 1200,
        }}
      >
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: 14,
            maxWidth: 820,
          }}
        >
          {FIELDS.map((field) => (
            <MiniChip
              key={field.label}
              label={field.label}
              progress={Math.max(
                0,
                ramp(frame, local(timeOfPhrase(field.phrase)) - 3, 11, EASE.out) -
                  ramp(frame, duration - 14, 10, EASE.soft),
              )}
            />
          ))}
        </div>
      </AbsoluteFill>

      {/* and the point of them */}
      <AbsoluteFill
        style={{
          alignItems: 'center',
          justifyContent: 'flex-start',
          paddingTop: 296,
          opacity: Math.max(
            0,
            ramp(frame, manualAt - 4, 14, EASE.out) -
              ramp(frame, duration - 10, 8, EASE.soft),
          ),
        }}
      >
        <Callout
          title="THE ONLY MANUAL STEP"
          subtitle="Everything after this runs on its own"
          progress={1}
          align="center"
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
