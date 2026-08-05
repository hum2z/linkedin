import React from 'react';
import {Subtitles} from '../../components/Subtitles';
import {SUBTITLE_LINES, isEmphasised} from '../transcript';

/** The explainer's subtitles — see `components/Subtitles` for the mechanics. */
export const AnimatedSubtitle: React.FC<{
  bottom?: number;
  maxWidth?: number;
}> = ({bottom, maxWidth}) => (
  <Subtitles
    lines={SUBTITLE_LINES}
    isEmphasised={isEmphasised}
    bottom={bottom}
    maxWidth={maxWidth}
  />
);
