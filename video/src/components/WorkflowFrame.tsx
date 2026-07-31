import React from 'react';
import {OffthreadVideo} from 'remotion';
import {WORKFLOW_RECORDING} from '../assets';
import {hexA, theme} from '../theme';

/** Stage geometry for the product section. The camera works in these units. */
export const FRAME = {
  width: 1240,
  chrome: 58,
  get videoHeight() {
    return Math.round(
      (this.width * WORKFLOW_RECORDING.height) / WORKFLOW_RECORDING.width,
    );
  },
  get height() {
    return this.chrome + this.videoHeight;
  },
};

/** normalised point inside the recording → normalised point inside the frame */
export const videoToStage = (vx: number, vy: number) => ({
  x: vx,
  y: (FRAME.chrome + vy * FRAME.videoHeight) / FRAME.height,
});

type Props = {
  /** frames of video already consumed before this component mounted */
  trimBefore: number;
  playbackRate: number;
  /** 0 → invisible, 1 → fully present */
  presence?: number;
  blur?: number;
  children?: React.ReactNode;
};

/**
 * The application window the recording lives inside: real chrome, a hairline
 * border, a deep shadow and a low accent bloom behind the glass.
 */
export const WorkflowFrame: React.FC<Props> = ({
  trimBefore,
  playbackRate,
  presence = 1,
  blur = 0,
  children,
}) => {
  return (
    <div
      style={{
        position: 'relative',
        width: FRAME.width,
        height: FRAME.height,
        borderRadius: theme.radius.md,
        opacity: presence,
        filter: blur > 0.2 ? `blur(${blur.toFixed(2)}px)` : undefined,
        willChange: 'filter, opacity',
      }}
    >
      {/* bloom behind the glass */}
      <div
        style={{
          position: 'absolute',
          inset: -80,
          borderRadius: 120,
          background: `radial-gradient(52% 60% at 50% 50%, ${hexA(
            theme.color.accent,
            0.2 * presence,
          )} 0%, rgba(0,0,0,0) 70%)`,
        }}
      />

      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: theme.radius.md,
          overflow: 'hidden',
          border: `1px solid ${theme.color.lineStrong}`,
          background: theme.color.surface,
          boxShadow: theme.shadow.window,
        }}
      >
        {/* chrome */}
        <div
          style={{
            height: FRAME.chrome,
            display: 'flex',
            alignItems: 'center',
            padding: '0 22px',
            gap: 10,
            borderBottom: `1px solid ${theme.color.line}`,
            background:
              'linear-gradient(180deg, rgba(30,34,48,0.9) 0%, rgba(16,19,28,0.9) 100%)',
          }}
        >
          {['#3A3F4D', '#3A3F4D', '#3A3F4D'].map((c, i) => (
            <div
              key={i}
              style={{
                width: 11,
                height: 11,
                borderRadius: 999,
                background: c,
              }}
            />
          ))}
          <div
            style={{
              margin: '0 auto',
              padding: '5px 18px',
              borderRadius: 999,
              background: 'rgba(255,255,255,0.04)',
              border: `1px solid ${theme.color.line}`,
              color: theme.color.textFaint,
              fontFamily: theme.font,
              fontSize: 15,
              letterSpacing: 0.2,
            }}
          >
            life-admin · automation
          </div>
        </div>

        {/* the recording, plus anything drawn on top of it */}
        <div
          style={{
            position: 'relative',
            width: FRAME.width,
            height: FRAME.videoHeight,
            overflow: 'hidden',
            backgroundColor: '#000',
          }}
        >
          <OffthreadVideo
            src={WORKFLOW_RECORDING.src}
            trimBefore={trimBefore}
            playbackRate={playbackRate}
            muted
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              display: 'block',
            }}
          />
          {children}
        </div>
      </div>

      {/* top edge highlight — sells the glass */}
      <div
        style={{
          position: 'absolute',
          left: 24,
          right: 24,
          top: 0,
          height: 1,
          background:
            'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.22) 50%, rgba(255,255,255,0) 100%)',
        }}
      />
    </div>
  );
};
