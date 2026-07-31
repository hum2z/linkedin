import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {EASE, ramp, sceneFade} from '../anim';
import {Backdrop} from '../components/Backdrop';
import {theme} from '../theme';
import {AnimatedSubtitle} from './components/AnimatedSubtitle';
import {EndCard} from './components/EndCard';
import {Voiceover} from './components/Voiceover';
import {WorkflowSection} from './components/WorkflowSection';
import {E1Hook} from './scenes/E1Hook';
import {E2Problem} from './scenes/E2Problem';
import {E3Buried} from './scenes/E3Buried';
import {E4Intro} from './scenes/E4Intro';
import {E9BeforeAfter} from './scenes/E9BeforeAfter';
import {E10Comparison} from './scenes/E10Comparison';
import {E11System} from './scenes/E11System';
import {OPENING_FADE, SCENES, type SceneSlot} from './timing';
import {TOUR} from './tour';

/** Every cut dissolves over three frames — enough to not jar, too fast to see. */
const Scene: React.FC<{
  slot: SceneSlot;
  name: string;
  children: (duration: number) => React.ReactNode;
}> = ({slot, name, children}) => (
  <Sequence from={slot.from} durationInFrames={slot.duration} name={name}>
    <Fade duration={slot.duration}>{children(slot.duration)}</Fade>
  </Sequence>
);

const Fade: React.FC<{duration: number; children: React.ReactNode}> = ({
  duration,
  children,
}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{opacity: sceneFade(frame, duration, 4, 4)}}>
      {children}
    </AbsoluteFill>
  );
};

/**
 * The whole explainer. Nothing here decides *when* anything happens — every
 * slot comes from `timing.ts`, which reads the narration's word timings.
 */
export const ExplainerVideo: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{backgroundColor: theme.color.bg}}>
      <Voiceover />

      {/* one room for the whole video */}
      <Backdrop intensity={0.92} lightY={0.42} />

      <Scene slot={SCENES.HOOK} name="1 · Hook">
        {(d) => <E1Hook duration={d} />}
      </Scene>

      <Scene slot={SCENES.PROBLEM} name="2 · The problem">
        {(d) => <E2Problem duration={d} />}
      </Scene>

      <Scene slot={SCENES.BURIED} name="3 · Buried in the email">
        {(d) => <E3Buried duration={d} />}
      </Scene>

      <Scene slot={SCENES.INTRO} name="4 · Meet the workflow">
        {(d) => <E4Intro duration={d} />}
      </Scene>

      <Scene slot={SCENES.EMAIL_TRIGGER} name="5 · New email">
        {(d) => <WorkflowSection duration={d} {...TOUR.EMAIL_TRIGGER} />}
      </Scene>

      <Scene slot={SCENES.AI_PROCESSING} name="6 · AI analysis">
        {(d) => <WorkflowSection duration={d} {...TOUR.AI_PROCESSING} />}
      </Scene>

      <Scene slot={SCENES.EXTRACTION} name="7 · Extraction">
        {(d) => <WorkflowSection duration={d} {...TOUR.EXTRACTION} />}
      </Scene>

      <Scene slot={SCENES.SUMMARY} name="8 · Summary">
        {(d) => <WorkflowSection duration={d} {...TOUR.SUMMARY} />}
      </Scene>

      <Scene slot={SCENES.BEFORE_AFTER} name="9 · Before / after">
        {(d) => <E9BeforeAfter duration={d} />}
      </Scene>

      <Scene slot={SCENES.COMPARISON} name="10 · Side by side">
        {(d) => <E10Comparison duration={d} />}
      </Scene>

      {/* 11 and 12 share one shot — the anchor for the closing line is passed in */}
      <Sequence
        from={SCENES.FINAL.from}
        durationInFrames={SCENES.FINAL.duration + SCENES.CLOSING.duration}
        name="11 · The system"
      >
        <Fade duration={SCENES.FINAL.duration + SCENES.CLOSING.duration}>
          <E11System
            duration={SCENES.FINAL.duration + SCENES.CLOSING.duration}
            closingAt={SCENES.CLOSING.from - SCENES.FINAL.from}
          />
        </Fade>
      </Sequence>

      <Sequence
        from={SCENES.CTA.from}
        durationInFrames={SCENES.CTA.duration}
        name="12 · End card"
      >
        <EndCard duration={SCENES.CTA.duration} />
      </Sequence>

      {/* runs unbroken across every cut */}
      <AnimatedSubtitle />

      {/* fade up from black on the first beat */}
      <AbsoluteFill
        style={{
          backgroundColor: '#000',
          opacity: 1 - ramp(frame, 0, OPENING_FADE, EASE.soft),
          pointerEvents: 'none',
        }}
      />
    </AbsoluteFill>
  );
};
