import React from 'react';
import {AbsoluteFill} from 'remotion';
import type {CamState} from '../../anim';
import {CameraStage} from '../../components/CameraStage';
import {EmailWindow, type Rect} from '../../components/EmailWindow';
import {WIDTH} from '../../timing';

export const EMAIL_WINDOW = {
  width: 940,
  chrome: 64,
};

/**
 * Email scenes sit high in the frame: the subtitles own the bottom third, so
 * the message is lifted clear of them.
 */
export const EMAIL_OFFSET_Y = -210;

/** Full height of the window for a given image, at EMAIL_WINDOW.width. */
export const emailWindowHeight = (image: {width: number; height: number}) =>
  Math.round((EMAIL_WINDOW.width * image.height) / image.width) +
  EMAIL_WINDOW.chrome;

/** A shot where the whole message fits the frame, with air around it. */
export const wideShot = (image: {width: number; height: number}): CamState => ({
  x: 0.5,
  y: 0.5,
  s: (WIDTH * 0.86) / EMAIL_WINDOW.width,
});

/**
 * Frames a point on the message — `y` is a normalised position on the image,
 * so "the line with the amount on it" is 0.39 and the camera finds it.
 */
export const focusShot = (
  image: {width: number; height: number},
  y: number,
  scale: number,
  x = 0.5,
): CamState => {
  const imageHeight = (EMAIL_WINDOW.width * image.height) / image.width;
  const windowHeight = imageHeight + EMAIL_WINDOW.chrome;
  return {
    x,
    y: (EMAIL_WINDOW.chrome + y * imageHeight) / windowHeight,
    s: scale,
  };
};

type Props = {
  image: {src: string; width: number; height: number};
  title: string;
  cam: CamState;
  highlights?: (Rect & {progress: number})[];
  /** defaults to lifting the message clear of the subtitles */
  offsetY?: number;
  glow?: number;
  children?: React.ReactNode;
};

/**
 * The email screenshot as something the camera can move over: never stretched,
 * never redrawn — just framed.
 */
export const EmailShot: React.FC<Props> = ({
  image,
  title,
  cam,
  highlights,
  offsetY = EMAIL_OFFSET_Y,
  glow = 0.7,
  children,
}) => {
  const bodyHeight = Math.round(
    (EMAIL_WINDOW.width * image.height) / image.width,
  );

  return (
    <AbsoluteFill>
      <CameraStage
        stageWidth={EMAIL_WINDOW.width}
        stageHeight={bodyHeight + EMAIL_WINDOW.chrome}
        cam={cam}
        offsetY={offsetY}
      >
        <EmailWindow
          image={image}
          width={EMAIL_WINDOW.width}
          bodyHeight={bodyHeight}
          title={title}
          highlights={highlights}
          glow={glow}
        />
      </CameraStage>
      {children}
    </AbsoluteFill>
  );
};
