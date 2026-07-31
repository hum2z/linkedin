import React from 'react';
import {Composition} from 'remotion';
import {LifeAdminVideo} from './LifeAdminVideo';
import {ExplainerVideo} from './explainer/ExplainerVideo';
import {TOTAL_DURATION as EXPLAINER_DURATION} from './explainer/timing';
import {FPS, HEIGHT, TOTAL_DURATION, WIDTH} from './timing';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* ~25s product film */}
      <Composition
        id="LifeAdmin"
        component={LifeAdminVideo}
        durationInFrames={TOTAL_DURATION}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />

      {/* ~90s narrated explainer — length comes from the transcript */}
      <Composition
        id="LifeAdminExplainer"
        component={ExplainerVideo}
        durationInFrames={EXPLAINER_DURATION}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />
    </>
  );
};
