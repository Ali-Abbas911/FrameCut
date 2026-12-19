import React from 'react';
import { ReconstructionConfig } from '../../types/project';
import { getAttentionTitleState } from '../../utils/timeline';

interface SceneProps {
  timeSec: number;
  config: ReconstructionConfig;
}

/**
 * Scene 2 (f=046..116, 1.533s..3.900s)
 * Measured on 1280x720 reference hi_2.5.png:
 *   "ATTENTION." y: 278..322 (h=45px), x: 426..876 (cx=651px)
 *   underscore "_" y: 328..330 (h=3px), x: 880..924 (w=45px)
 */
export const AttentionTitleScene: React.FC<SceneProps> = ({ timeSec, config }) => {
  const state = getAttentionTitleState(timeSec);

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#f7f7f7]">
      <div className="stage-paper-grain absolute inset-0" />
      <div
        className="absolute inset-x-0 flex items-center justify-center"
        style={{
          top: '271px',
          height: '62px',
          transform: `translate3d(0, ${state.entryOffsetY}px, 0) scale(${state.entryScale})`,
        }}
      >
        <div className="relative inline-flex items-baseline">
          <span
            className="font-stage-wide font-extrabold uppercase text-[#0a0a0a] select-none"
            style={{
              fontSize: '52px',
              lineHeight: 1,
              letterSpacing: '0.02em',
              transform: 'scaleX(1.08)',
              transformOrigin: 'center center',
              textShadow: '0 0 1px rgba(10,10,10,0.45)',
            }}
          >
            {config.attentionWord}
            {state.showDot ? '.' : ''}
          </span>
          {state.showCursor && (
            <span
              aria-hidden="true"
              className="absolute bg-[#111111]"
              style={{
                left: 'calc(100% + 18px)',
                bottom: '-2px',
                width: '44px',
                height: '3px',
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
};
