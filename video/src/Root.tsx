import React from 'react';
import {Composition} from 'remotion';
import {LifeAdminVideo} from './LifeAdminVideo';
import {FPS, HEIGHT, TOTAL_DURATION, WIDTH} from './timing';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="LifeAdmin"
        component={LifeAdminVideo}
        durationInFrames={TOTAL_DURATION}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />
    </>
  );
};
