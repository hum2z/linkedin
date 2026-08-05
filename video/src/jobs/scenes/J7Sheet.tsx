import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {EASE, ramp, sampleCamera} from '../../anim';
import {Callout, MiniChip} from '../../explainer/components/Callout';
import {SHEET_CLIP} from '../assets';
import {MediaShot} from '../components/MediaShot';
import {SCENES} from '../timing';
import {sec, timeOfPhrase} from '../transcript';

/** The columns, cued by the words that describe them. */
const COLUMNS = [
  {label: 'applied_date', phrase: 'when I applied,'},
  {label: 'follow_up_date', phrase: 'when the follow-up is due,'},
  {label: 'status', phrase: 'the status,'},
  {label: 'follow_up_draft', phrase: 'the draft itself.'},
];

/**
 * The row landing in the sheet. The camera walks left to right along it, so the
 * columns arrive in the order the narration names them — and the last thing it
 * reaches is the drafted message, which is the whole point of the row.
 */
export const J7Sheet: React.FC<{duration: number}> = ({duration}) => {
  const frame = useCurrentFrame();
  const local = (seconds: number) => sec(seconds) - SCENES.SHEET.from;

  const cam = sampleCamera(frame, [
    {at: 0, x: 0.5, y: 0.5, s: 0.82},
    {at: sec(1.6), x: 0.42, y: 0.5, s: 1.35, easing: EASE.soft},
    {at: local(timeOfPhrase('the status,')), x: 0.66, y: 0.5, s: 1.5, easing: EASE.soft},
    {at: duration, x: 0.85, y: 0.5, s: 1.62, easing: EASE.soft},
  ]);

  return (
    <AbsoluteFill>
      <MediaShot
        media={SHEET_CLIP}
        stageWidth={1240}
        cam={cam}
        offsetY={-230}
        glow={0.55}
      />

      <AbsoluteFill
        style={{
          alignItems: 'center',
          justifyContent: 'flex-start',
          paddingTop: 1165,
          opacity: Math.max(
            0,
            ramp(frame, 12, 14, EASE.out) - ramp(frame, duration - 12, 10, EASE.soft),
          ),
        }}
      >
        <Callout
          index="3"
          title="ONE ROW PER APPLICATION"
          subtitle="Appended to a Google Sheet"
          progress={1}
          align="center"
        />
      </AbsoluteFill>

      <AbsoluteFill
        style={{
          alignItems: 'center',
          justifyContent: 'flex-start',
          paddingTop: 1285,
        }}
      >
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: 14,
            maxWidth: 900,
          }}
        >
          {COLUMNS.map((column) => (
            <MiniChip
              key={column.label}
              label={column.label}
              progress={Math.max(
                0,
                ramp(frame, local(timeOfPhrase(column.phrase)) - 3, 11, EASE.out) -
                  ramp(frame, duration - 10, 8, EASE.soft),
              )}
            />
          ))}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
