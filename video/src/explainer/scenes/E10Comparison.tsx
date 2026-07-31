import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {EASE, ramp} from '../../anim';
import {TextReveal} from '../../components/TextReveal';
import {hexA, theme} from '../../theme';
import {BeforeAfterCompare} from '../components/BeforeAfterCompare';
import {SCENES} from '../timing';
import {sec, timeOfPhrase} from '../transcript';

/**
 * Both screenshots at the same width, at their real relative lengths, with the
 * line that sums the video up underneath. Cued off the narration: each panel
 * arrives on the words that introduce it.
 */
export const E10Comparison: React.FC<{duration: number}> = ({duration}) => {
  const frame = useCurrentFrame();
  const local = (seconds: number) => sec(seconds) - SCENES.COMPARISON.from;

  const beforeIn = ramp(frame, local(timeOfPhrase('So this is the original')) - 4, 14, EASE.out);
  const afterIn = ramp(frame, local(timeOfPhrase('And this is what comes out')) - 4, 14, EASE.out);
  const arrowIn = ramp(frame, local(timeOfPhrase('the other side')) - 6, 12, EASE.out);
  const noiseIn = ramp(frame, local(timeOfPhrase('without all the noise')) - 8, 14, EASE.out);

  return (
    <AbsoluteFill
      style={{
        alignItems: 'center',
        justifyContent: 'flex-start',
        paddingTop: 430,
      }}
    >
      <BeforeAfterCompare
        beforeIn={beforeIn}
        afterIn={afterIn}
        arrowIn={arrowIn}
      />

      <div style={{marginTop: 60, opacity: noiseIn}}>
        <TextReveal
          delay={Math.max(
            0,
            local(timeOfPhrase('without all the noise')) - 8,
          )}
          travel={16}
          blurAmount={12}
          style={{
            fontSize: 52,
            fontWeight: 700,
            letterSpacing: 3,
            textAlign: 'center',
            color: theme.color.text,
            textShadow: `0 0 60px ${hexA(theme.color.accent, 0.45)}`,
          }}
        >
          WITHOUT ALL THE NOISE
        </TextReveal>
      </div>
    </AbsoluteFill>
  );
};
