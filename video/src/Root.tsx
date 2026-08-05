import React from 'react';
import {Composition} from 'remotion';
import {LifeAdminVideo} from './LifeAdminVideo';
import {ExplainerVideo} from './explainer/ExplainerVideo';
import {TOTAL_DURATION as EXPLAINER_DURATION} from './explainer/timing';
import {JobTrackerVideo} from './jobs/JobTrackerVideo';
import {TOTAL_DURATION as JOBS_DURATION} from './jobs/timing';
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

      {/* ~82s narrated explainer for the job-application tracker */}
      <Composition
        id="JobTracker"
        component={JobTrackerVideo}
        durationInFrames={JOBS_DURATION}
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
