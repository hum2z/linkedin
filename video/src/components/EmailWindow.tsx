import React from 'react';
import {Img} from 'remotion';
import {hexA, theme} from '../theme';

export type Rect = {x: number; y: number; w: number; h: number};

type Props = {
  image: {src: string; width: number; height: number};
  /** rendered width of the window, in stage px */
  width: number;
  /** visible height of the body; anything taller than this scrolls */
  bodyHeight: number;
  /** 0 → top of the message, 1 → bottom */
  scroll?: number;
  title: string;
  /** normalised rects on the image to glow, with their own 0–1 progress */
  highlights?: (Rect & {progress: number})[];
  /** vertical squash used by the collapse transition */
  squash?: number;
  glow?: number;
  style?: React.CSSProperties;
};

const CHROME = 64;

/**
 * A mail client window. The screenshot is never stretched: it is placed at the
 * window's width and the body clips it, so a long message really does run off
 * the bottom of the frame.
 */
export const EmailWindow: React.FC<Props> = ({
  image,
  width,
  bodyHeight,
  scroll = 0,
  title,
  highlights = [],
  squash = 1,
  glow = 1,
  style,
}) => {
  const imgHeight = (width * image.height) / image.width;
  const overflow = Math.max(0, imgHeight - bodyHeight);
  const offset = -overflow * scroll;

  return (
    <div
      style={{
        position: 'relative',
        width,
        transform: `scaleY(${squash.toFixed(4)})`,
        transformOrigin: '50% 50%',
        ...style,
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: -60,
          borderRadius: 120,
          background: `radial-gradient(50% 50% at 50% 50%, ${hexA(
            theme.color.accent,
            0.18 * glow,
          )} 0%, rgba(0,0,0,0) 72%)`,
        }}
      />
      <div
        style={{
          position: 'relative',
          borderRadius: theme.radius.md,
          overflow: 'hidden',
          border: `1px solid ${theme.color.lineStrong}`,
          boxShadow: theme.shadow.window,
          background: theme.color.surface,
        }}
      >
        <div
          style={{
            height: CHROME,
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '0 22px',
            borderBottom: `1px solid ${theme.color.line}`,
            background:
              'linear-gradient(180deg, rgba(30,34,48,0.92) 0%, rgba(16,19,28,0.92) 100%)',
          }}
        >
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              style={{
                width: 11,
                height: 11,
                borderRadius: 999,
                background: '#3A3F4D',
              }}
            />
          ))}
          <div
            style={{
              margin: '0 auto',
              maxWidth: '70%',
              overflow: 'hidden',
              whiteSpace: 'nowrap',
              textOverflow: 'ellipsis',
              color: theme.color.textFaint,
              fontFamily: theme.font,
              fontSize: 17,
            }}
          >
            {title}
          </div>
        </div>

        <div
          style={{
            position: 'relative',
            width,
            height: bodyHeight,
            overflow: 'hidden',
            background: '#FFFFFF',
          }}
        >
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: offset,
              width,
              height: imgHeight,
            }}
          >
            <Img
              src={image.src}
              style={{width: '100%', height: '100%', display: 'block'}}
            />
            {highlights.map((h, i) => (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: h.x * width,
                  top: h.y * imgHeight,
                  width: h.w * width,
                  height: h.h * imgHeight,
                  borderRadius: 6,
                  background: hexA(theme.color.accent, 0.16 * h.progress),
                  boxShadow: `0 0 ${26 * h.progress}px ${hexA(
                    theme.color.accent,
                    0.5 * h.progress,
                  )}`,
                  borderBottom: `2px solid ${hexA(
                    theme.color.accent,
                    0.85 * h.progress,
                  )}`,
                  opacity: h.progress,
                }}
              />
            ))}
          </div>

          {/* the message keeps going past the bottom of the window */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: 0,
              height: 90,
              background:
                'linear-gradient(180deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.9) 65%, #FFFFFF 100%)',
              opacity: overflow > 0 ? 1 : 0,
            }}
          />
        </div>
      </div>
    </div>
  );
};
