import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {CamKey, EASE, drift, ramp, sampleCamera} from '../anim';
import {WORKFLOW_RECORDING} from '../assets';
import {Backdrop} from '../components/Backdrop';
import {CameraStage} from '../components/CameraStage';
import {DataPulse} from '../components/DataPulse';
import {NodeHighlight} from '../components/NodeHighlight';
import {Tag} from '../components/Tag';
import {TextReveal} from '../components/TextReveal';
import {FRAME, WorkflowFrame, videoToStage} from '../components/WorkflowFrame';
import {PRODUCT, WORKFLOW_STOPS} from '../content';
import {theme} from '../theme';
import {FPS, WIDTH} from '../timing';

/** How far in the camera goes at each stop — close enough to read a node. */
const STOP_SCALE = [3.0, 3.15, 3.15, 2.9];
/** Wide shot: the whole workflow, with air around it. */
const WIDE = 0.82;

/** Never let the window's own edge slide into shot during a close-up. */
const clampX = (x: number, s: number) => {
  const half = WIDTH / 2 / (FRAME.width * s);
  if (half >= 0.5) return 0.5;
  return Math.min(Math.max(x, half), 1 - half);
};

type Props = {
  revealDuration: number;
  tourDuration: number;
};

/**
 * Scenes 3 and 4 are one unbroken shot: the title resolves, the interface
 * materialises behind it, and the camera keeps going — through the window and
 * into the system. One mounted frame, one camera path, no cut.
 */
export const S3S4Product: React.FC<Props> = ({
  revealDuration,
  tourDuration,
}) => {
  const frame = useCurrentFrame();
  const duration = revealDuration + tourDuration;

  // ── the tour's schedule, derived from the scene length ───────────────────
  const tourStart = revealDuration;
  const establishEnd = tourStart + tourDuration * 0.16;
  const pullBackStart = tourStart + tourDuration * 0.86;
  const per = (pullBackStart - establishEnd) / WORKFLOW_STOPS.length;

  const stops = WORKFLOW_STOPS.map((stop, i) => {
    const arrive = establishEnd + per * i + per * 0.45;
    const leave = establishEnd + per * (i + 1);
    const stage = videoToStage(stop.x, stop.y);
    return {...stop, arrive, leave, stage, scale: STOP_SCALE[i] ?? 2};
  });

  const keys: CamKey[] = [
    {at: 0, x: 0.5, y: 0.5, s: 0.3},
    {at: revealDuration * 0.55, x: 0.5, y: 0.5, s: 0.45},
    {at: tourStart, x: 0.5, y: 0.5, s: WIDE, easing: EASE.soft},
    {at: establishEnd, x: 0.5, y: 0.5, s: WIDE + 0.04},
    ...stops.flatMap((stop): CamKey[] => [
      {
        at: stop.arrive,
        x: clampX(stop.stage.x, stop.scale),
        y: stop.stage.y,
        s: stop.scale,
      },
      {
        at: stop.leave,
        x: clampX(stop.stage.x, stop.scale),
        y: stop.stage.y,
        s: stop.scale,
      },
    ]),
    {at: duration - 8, x: 0.5, y: 0.5, s: WIDE + 0.06, easing: EASE.camera},
    {at: duration, x: 0.5, y: 0.5, s: WIDE + 0.06},
  ];

  const cam = sampleCamera(frame, keys);
  const d = drift(frame, 6);

  // ── the frame materialising during the title ─────────────────────────────
  const presence = interpolate(frame, [0, revealDuration * 0.75], [0.25, 1], {
    extrapolateRight: 'clamp',
    easing: EASE.soft,
  });
  const frameBlur = interpolate(
    frame,
    [0, revealDuration * 0.5, revealDuration * 0.92],
    [22, 16, 0],
    {extrapolateRight: 'clamp', easing: EASE.soft},
  );
  /** keeps the title readable, then lifts as the interface takes over */
  const scrim = interpolate(
    frame,
    [revealDuration * 0.35, revealDuration * 0.95],
    [0.62, 0],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE.soft},
  );

  // ── the pulse: once as we arrive, once as we leave ───────────────────────
  const pulseA = ramp(frame, tourStart - 14, 46, EASE.soft);
  const pulseAOpacity = interpolate(
    frame,
    [tourStart - 14, tourStart - 4, tourStart + 24, tourStart + 34],
    [0, 0.9, 0.9, 0],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
  );
  const pulseB = ramp(frame, pullBackStart + 2, 34, EASE.soft);
  const pulseBOpacity = interpolate(
    frame,
    [pullBackStart + 2, pullBackStart + 10, duration - 10, duration - 2],
    [0, 0.9, 0.9, 0],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
  );

  const titleExit = revealDuration - 26;

  // Honest wording only — no invented timings.
  const statusIn = interpolate(
    frame,
    [tourStart + 4, tourStart + 16, duration - 18, duration - 8],
    [0, 1, 1, 0],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE.soft},
  );

  return (
    <AbsoluteFill>
      <Backdrop
        intensity={interpolate(frame, [0, 30], [0.45, 1], {
          extrapolateRight: 'clamp',
        })}
        lightY={0.46}
      />

      <CameraStage
        stageWidth={FRAME.width}
        stageHeight={FRAME.height}
        cam={cam}
        offsetX={d.x}
        offsetY={d.y}
        /* the window is an object in space when we are wide, and flat once we
           are inside it */
        tilt={interpolate(cam.s, [0.9, 1.9], [5.5, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })}
        pan={interpolate(cam.s, [0.9, 1.9], [-1.4, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })}
      >
        <WorkflowFrame
          trimBefore={Math.round(WORKFLOW_RECORDING.startAtSeconds * FPS)}
          playbackRate={WORKFLOW_RECORDING.playbackRate}
          presence={presence}
          blur={frameBlur}
        >
          <DataPulse progress={pulseA} opacity={pulseAOpacity} />
          <DataPulse progress={pulseB} opacity={pulseBOpacity} />

          {stops.map((stop, i) => {
            const on = ramp(frame, stop.arrive - 7, 13, EASE.out);
            const off = ramp(frame, stop.leave - 4, 10, EASE.soft);
            return (
              <NodeHighlight
                key={i}
                x={stop.x}
                y={stop.y}
                w={stop.w}
                h={stop.h}
                label={stop.label}
                labelSide={stop.labelSide}
                progress={Math.max(0, on - off)}
              />
            );
          })}
        </WorkflowFrame>
      </CameraStage>

      {/* holds the interface back while the title owns the frame */}
      <AbsoluteFill
        style={{backgroundColor: theme.color.bg, opacity: scrim}}
      />

      {/* the title, in front of the interface it is introducing */}
      <AbsoluteFill
        style={{
          alignItems: 'center',
          justifyContent: 'center',
          padding: `0 ${theme.safe.x}px`,
          pointerEvents: 'none',
        }}
      >
        <TextReveal
          delay={4}
          exitAt={titleExit}
          exitLen={16}
          travel={30}
          blurAmount={20}
          glowStrength={1}
          style={{
            fontSize: 104,
            fontWeight: 700,
            letterSpacing: -3,
            textAlign: 'center',
          }}
        >
          Meet {PRODUCT.name}.
        </TextReveal>
        <TextReveal
          delay={16}
          exitAt={titleExit - 4}
          exitLen={14}
          travel={20}
          blurAmount={12}
          style={{
            marginTop: 30,
            fontSize: 38,
            fontWeight: 500,
            letterSpacing: -0.4,
            color: theme.color.textMuted,
            textAlign: 'center',
          }}
        >
          {PRODUCT.tagline}
        </TextReveal>
      </AbsoluteFill>

      {/* one restrained status line, held above the window at every zoom */}
      <AbsoluteFill
        style={{
          alignItems: 'center',
          justifyContent: 'flex-start',
          paddingTop: theme.safe.top,
          opacity: statusIn,
          pointerEvents: 'none',
        }}
      >
        <Tag tone="accent" size={26}>
          AUTOMATICALLY PROCESSED
        </Tag>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
