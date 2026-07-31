import type {NodeRect, VideoPoint} from './components/WorkflowSection';
import {NODES} from './marks';

export type TourSection = {
  /** where in the recording this section starts, in seconds */
  startAtSeconds: number;
  from: VideoPoint;
  to: VideoPoint;
  node: NodeRect;
  callout: {index?: string; title: string; subtitle?: string};
  chips?: string[];
  pulse?: boolean;
};

/**
 * The recording is 16 seconds long and the tour is nearly forty, so the footage
 * is cut into four sections and each one is used while its part of the system
 * is being explained. The sections run forwards through the recording, so the
 * execution log behind the nodes keeps moving in the right direction.
 */
export const TOUR: Record<
  'EMAIL_TRIGGER' | 'AI_PROCESSING' | 'EXTRACTION' | 'SUMMARY',
  TourSection
> = {
  EMAIL_TRIGGER: {
    startAtSeconds: 3.0,
    from: {x: 0.34, y: 0.24, s: 0.92},
    to: {x: NODES.trigger.x, y: NODES.trigger.y, s: 2.5},
    node: NODES.trigger,
    callout: {index: '1', title: 'NEW EMAIL', subtitle: 'Checks the inbox'},
    pulse: true,
  },
  AI_PROCESSING: {
    startAtSeconds: 5.0,
    from: {x: 0.30, y: 0.235, s: 1.5},
    to: {x: NODES.ai.x, y: NODES.ai.y, s: 2.7},
    node: NODES.ai,
    callout: {index: '2', title: 'AI ANALYSIS', subtitle: 'Understands the email'},
  },
  EXTRACTION: {
    startAtSeconds: 6.5,
    from: {x: NODES.ai.x, y: NODES.ai.y, s: 2.7},
    to: {x: NODES.extract.x, y: NODES.extract.y, s: 2.7},
    node: NODES.extract,
    callout: {title: 'THE USEFUL PART', subtitle: 'Pulled out of the email'},
    chips: ['ACTION', 'DEADLINE', 'DATE', 'AMOUNT'],
  },
  SUMMARY: {
    startAtSeconds: 11.0,
    from: {x: 0.74, y: 0.2, s: 1.5},
    to: {x: NODES.send.x, y: NODES.send.y, s: 2.5},
    node: NODES.send,
    callout: {
      index: '3',
      title: 'SUMMARY',
      subtitle: 'Important information only',
    },
  },
};
