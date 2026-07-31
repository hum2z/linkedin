import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {S1Overload} from './scenes/S1Overload';
import {S2Pain} from './scenes/S2Pain';
import {S3S4Product} from './scenes/S3S4Product';
import {S5BeforeAfter} from './scenes/S5BeforeAfter';
import {S6Value} from './scenes/S6Value';
import {S7CTA} from './scenes/S7CTA';
import {theme} from './theme';
import {PRODUCT_DURATION, SCENES, START} from './timing';

/**
 * Problem → overload → product → automation → transformation → value → CTA.
 * Every start frame comes from `timing.ts`; nothing here is hardcoded.
 */
export const LifeAdminVideo: React.FC = () => {
  return (
    <AbsoluteFill style={{backgroundColor: theme.color.bg}}>
      <Sequence
        from={START.overload}
        durationInFrames={SCENES.overload}
        name="1 · Overload"
      >
        <S1Overload duration={SCENES.overload} />
      </Sequence>

      <Sequence
        from={START.pain}
        durationInFrames={SCENES.pain}
        name="2 · The pain"
      >
        <S2Pain duration={SCENES.pain} />
      </Sequence>

      <Sequence
        from={START.product}
        durationInFrames={PRODUCT_DURATION}
        name="3+4 · Meet Life Admin / the workflow"
      >
        <S3S4Product
          revealDuration={SCENES.reveal}
          tourDuration={SCENES.workflow}
        />
      </Sequence>

      <Sequence
        from={START.beforeAfter}
        durationInFrames={SCENES.beforeAfter}
        name="5 · Before / after"
      >
        <S5BeforeAfter duration={SCENES.beforeAfter} />
      </Sequence>

      <Sequence
        from={START.value}
        durationInFrames={SCENES.value}
        name="6 · Value"
      >
        <S6Value duration={SCENES.value} />
      </Sequence>

      <Sequence from={START.cta} durationInFrames={SCENES.cta} name="7 · CTA">
        <S7CTA duration={SCENES.cta} />
      </Sequence>
    </AbsoluteFill>
  );
};
