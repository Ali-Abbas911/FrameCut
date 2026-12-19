import React from 'react';
import { ReconstructionConfig } from '../../types/project';
import { getShortFormState } from '../../utils/timeline';

interface SceneProps {
  timeSec: number;
  config: ReconstructionConfig;
}

/**
 * Scene 4 (f=255..310, 8.500s..10.367s)
 * Exact pixel bands measured from 1280x720 reference hi_9.2.png:
 *   Headline "Short Form Content." y=267..311 (h=45px), x=264..1013 (cx=638.5)
 *   Subline  "#EditShareDominate"  y=348..371 (h=24px), x=465..812  (cx=638.5)
 *   Bottom   "2023"                y=539..557 (h=19px), x=597..682  (cx=639.5)
 *   f=310 (10.333s): 1-frame blink-out leaving only "2023".
 */
export const ShortFormScene: React.FC<SceneProps> = ({ timeSec, config }) => {
  const state = getShortFormState(timeSec);

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#f7f7f7]">
      <div className="stage-paper-grain absolute inset-0" />

      {state.showHeadline && (
        <div
          className="absolute inset-x-0 flex justify-center select-none"
          style={{
            top: '266px',
            transform: `scale(${state.settleScale})`,
          }}
        >
          <span
            className="font-stage-wide font-extrabold text-[#0a0a0a] whitespace-nowrap"
            style={{
              fontSize: '54px',
              lineHeight: 1,
              letterSpacing: '0.005em',
              transform: 'scaleX(1.09)',
              transformOrigin: 'center center',
              textShadow: '0 0 1px rgba(10,10,10,0.35)',
            }}
          >
            {config.shortFormTitle}
          </span>
        </div>
      )}

      {state.showTag && (
        <div
          className="absolute inset-x-0 flex justify-center select-none"
          style={{ top: '348px' }}
        >
          <span
            className="font-stage-type font-normal text-[#3e4146] whitespace-nowrap"
            style={{
              fontSize: '31px',
              lineHeight: 1,
              letterSpacing: '0.025em',
              transform: 'scaleX(1.04)',
              transformOrigin: 'center center',
            }}
          >
            {config.shortFormTag}
          </span>
        </div>
      )}

      {state.showYear && (
        <div
          className="absolute inset-x-0 flex justify-center select-none"
          style={{ top: '538px' }}
        >
          <span
            className="font-stage-wide font-extrabold text-[#141414]"
            style={{
              fontSize: '23px',
              lineHeight: 1,
              letterSpacing: '0.04em',
              transform: 'scaleX(1.14)',
            }}
          >
            {config.yearLabel}
          </span>
        </div>
      )}
    </div>
  );
};
