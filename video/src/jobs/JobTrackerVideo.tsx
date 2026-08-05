import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {EASE, ramp, sceneFade} from '../anim';
import {Backdrop} from '../components/Backdrop';
import {Subtitles} from '../components/Subtitles';
import {theme} from '../theme';
import {NODES} from './marks';
import {J11Limits} from './scenes/J11Limits';
import {J12Stack} from './scenes/J12Stack';
import {J1Hook} from './scenes/J1Hook';
import {J2Problem} from './scenes/J2Problem';
import {J4Form} from './scenes/J4Form';
import {J7Sheet} from './scenes/J7Sheet';
import {JEndCard} from './scenes/JEndCard';
import {JNode} from './scenes/JNode';
import {JReminder} from './scenes/JReminder';
import {JWorkflow} from './scenes/JWorkflow';
import {OPENING_FADE, SCENES, type SceneSlot} from './timing';
import {SUBTITLE_LINES, VOICEOVER_FILE, isEmphasised} from './transcript';

/** Mono narration split to stereo loses 3 dB; this puts it back. */
const VOICE_GAIN = 1.41;
/** The bed sits ~12 dB under the voice: present, never competing. */
const MUSIC_GAIN = 0.22;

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

const Scene: React.FC<{
  slot: SceneSlot;
  name: string;
  children: (duration: number) => React.ReactNode;
}> = ({slot, name, children}) => (
  <Sequence from={slot.from} durationInFrames={slot.duration} name={name}>
    <Fade duration={slot.duration}>{children(slot.duration)}</Fade>
  </Sequence>
);

/**
 * The job-application follow-up tracker, explained.
 *
 * Everything on screen is a real capture of the thing running — the intake
 * form, the n8n canvas, the sheet the row lands in, and the reminder that comes
 * back on day seven. No stock, nothing staged.
 *
 * Nothing here decides *when* anything happens: every slot comes from
 * `timing.ts`, which reads the narration's word timings.
 */
export const JobTrackerVideo: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{backgroundColor: theme.color.bg}}>
      <Audio src={staticFile(VOICEOVER_FILE)} volume={VOICE_GAIN} />
      <Audio src={staticFile('audio/jobs-music.mp3')} volume={MUSIC_GAIN} loop />

      <Backdrop intensity={0.92} lightY={0.42} />

      <Scene slot={SCENES.HOOK} name="1 · Hook">
        {(d) => <J1Hook duration={d} />}
      </Scene>

      <Scene slot={SCENES.PROBLEM} name="2 · The week goes by">
        {(d) => <J2Problem duration={d} />}
      </Scene>

      <Scene slot={SCENES.BUILD} name="3 · So I built it">
        {(d) => <JWorkflow duration={d} from={0.86} to={0.97} />}
      </Scene>

      <Scene slot={SCENES.FORM} name="4 · One form">
        {(d) => <J4Form duration={d} />}
      </Scene>

      <Scene slot={SCENES.N8N} name="5 · It runs in n8n">
        {(d) => (
          <JWorkflow duration={d} startAt={1.2} from={0.98} to={1.06} tag="n8n" />
        )}
      </Scene>

      <Scene slot={SCENES.GROQ} name="6 · Groq drafts it">
        {(d) => (
          <JNode
            duration={d}
            node={NODES.groq}
            scale={2.15}
            callout={{
              index: '2',
              title: 'GROQ DRAFTS THE FOLLOW-UP',
              subtitle: 'While the details are still fresh',
            }}
          />
        )}
      </Scene>

      <Scene slot={SCENES.SHEET} name="7 · The row">
        {(d) => <J7Sheet duration={d} />}
      </Scene>

      <Scene slot={SCENES.DAILY} name="8 · Every morning at nine">
        {(d) => (
          <JNode
            duration={d}
            node={NODES.dailyCheck}
            scale={2.0}
            callout={{
              index: '4',
              title: 'DAILY 9AM CHECK',
              subtitle: 'Reads the sheet, finds what is due',
            }}
          />
        )}
      </Scene>

      <Scene slot={SCENES.REMINDER} name="9 · The reminder">
        {(d) => <JReminder duration={d} beat="arrive" />}
      </Scene>

      <Scene slot={SCENES.SEND} name="10 · Tap to send">
        {(d) => <JReminder duration={d} beat="send" />}
      </Scene>

      <Scene slot={SCENES.LIMITS} name="11 · What it doesn't do">
        {(d) => <J11Limits duration={d} />}
      </Scene>

      <Scene slot={SCENES.STACK} name="12 · The stack">
        {(d) => <J12Stack duration={d} />}
      </Scene>

      <Sequence
        from={SCENES.CTA.from}
        durationInFrames={SCENES.CTA.duration}
        name="13 · End card"
      >
        <JEndCard duration={SCENES.CTA.duration} />
      </Sequence>

      <Subtitles lines={SUBTITLE_LINES} isEmphasised={isEmphasised} />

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
