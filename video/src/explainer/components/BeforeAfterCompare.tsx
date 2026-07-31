import React from 'react';
import {Img, interpolate} from 'remotion';
import {EASE} from '../../anim';
import {AFTER_EMAIL, BEFORE_EMAIL} from '../../assets';
import {Tag} from '../../components/Tag';
import {hexA, theme} from '../../theme';

type Props = {
  /** 0 → nothing, 1 → both panels in place */
  beforeIn: number;
  afterIn: number;
  arrowIn: number;
};

const COLUMN = 462;

/**
 * Both panels are the same width, so the text in them is the same size and the
 * difference in height is the real difference between the two messages.
 */
const Panel: React.FC<{
  image: {src: string; width: number; height: number};
  progress: number;
}> = ({image, progress}) => (
  <div
    style={{
      width: COLUMN,
      height: Math.round((COLUMN * image.height) / image.width),
      borderRadius: theme.radius.md,
      overflow: 'hidden',
      border: `1px solid ${theme.color.lineStrong}`,
      background: '#FFFFFF',
      boxShadow: theme.shadow.window,
      position: 'relative',
      opacity: progress,
      transform: `translateY(${interpolate(progress, [0, 1], [18, 0], {
        easing: EASE.out,
      }).toFixed(2)}px)`,
    }}
  >
    <Img src={image.src} style={{width: COLUMN, display: 'block'}} />
  </div>
);

/**
 * The two screenshots at the same width, side by side, at their true relative
 * lengths. No clever transition here — the comparison is the argument.
 */
export const BeforeAfterCompare: React.FC<Props> = ({
  beforeIn,
  afterIn,
  arrowIn,
}) => {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        gap: 26,
      }}
    >
      <div style={{display: 'flex', flexDirection: 'column', gap: 22, alignItems: 'center'}}>
        <div style={{opacity: beforeIn}}>
          <Tag tone="neutral" size={22}>
            BEFORE
          </Tag>
        </div>
        <Panel image={BEFORE_EMAIL} progress={beforeIn} />
      </div>

      <div
        style={{
          alignSelf: 'center',
          marginTop: 30,
          opacity: arrowIn,
          transform: `translateX(${interpolate(
            arrowIn,
            [0, 1],
            [-14, 0],
          ).toFixed(2)}px)`,
          color: theme.color.accentSoft,
          fontFamily: theme.font,
          fontSize: 52,
          textShadow: `0 0 30px ${hexA(theme.color.accent, 0.6)}`,
        }}
      >
        →
      </div>

      <div style={{display: 'flex', flexDirection: 'column', gap: 22, alignItems: 'center'}}>
        <div style={{opacity: afterIn}}>
          <Tag tone="accent" size={22}>
            AFTER
          </Tag>
        </div>
        <Panel image={AFTER_EMAIL} progress={afterIn} />
      </div>
    </div>
  );
};
