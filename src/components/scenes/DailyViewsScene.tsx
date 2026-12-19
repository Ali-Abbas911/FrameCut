import React from 'react';
import { ReconstructionConfig } from '../../types/project';
import { getDailyViewsState } from '../../utils/timeline';
import {
  InstagramOutlineIcon,
  TikTokBadgeIcon,
  YouTubeShortsIcon,
} from './PlatformIcons';

interface SceneProps {
  timeSec: number;
  config: ReconstructionConfig;
}

/**
 * Scene 3 (f=117..254, 3.900s..8.500s)
 * Exact pixel bands measured from 1280x720 reference hi_7.8.png:
 *   Heading "Daily Views:" y=260..314 (h=55px), x=427..854 (cx=640.5)
 *   Row 1 (TikTok 1B)      y=347..380 (h=34px), x=413..751
 *   Row 2 (Shorts 50B)     y=395..426 (h=32px), x=412..742
 *   Row 3 (Instagram 200B) y=442..470 (h=29px), x=411..777
 *   Bottom "2023"          y=539..557 (h=19px), x=597..682 (cx=639.5)
 *   Red accent: #d61128 rgb(214,17,40) with crisp #111 stroke
 */
export const DailyViewsScene: React.FC<SceneProps> = ({ timeSec, config }) => {
  const state = getDailyViewsState(timeSec);

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#f7f7f7]">
      <div className="stage-paper-grain absolute inset-0" />

      {/* Heading: Daily Views: */}
      <div
        className="absolute inset-x-0 flex items-baseline justify-center"
        style={{
          top: '256px',
          transform: `scale(${state.headingSettle})`,
        }}
      >
        <div
          className="inline-flex items-baseline"
          style={{ transform: 'scaleX(1.07)', transformOrigin: 'center center' }}
        >
          <span
            className="font-stage-wide font-extrabold text-[#0a0a0a] select-none"
            style={{
              fontSize: '58px',
              lineHeight: 1.0,
              letterSpacing: '-0.01em',
              textShadow: '0 0 1px rgba(0,0,0,0.35)',
            }}
          >
            {config.dailyHeading}
          </span>
          <span
            className="font-stage-wide font-bold text-[#0a0a0a] select-none"
            style={{
              fontSize: '28px',
              lineHeight: 1,
              marginLeft: '2px',
            }}
          >
            :
          </span>
        </div>
      </div>

      {/* Metrics rows anchored left-aligned at x=411px matching reference */}
      <div
        className="absolute select-none"
        style={{
          left: '411px',
          top: '346px',
          width: '560px',
        }}
      >
        {/* Row 1: TikTok 1 billion/ daily */}
        {state.row1Visible && (
          <div
            className="flex items-center"
            style={{
              height: '36px',
              marginBottom: '12px',
              transform: `rotate(${state.row1TiltDeg}deg)`,
              transformOrigin: 'left center',
            }}
          >
            <div
              className="flex shrink-0 items-center justify-center"
              style={{
                width: '32px',
                height: '32px',
                marginRight: '10px',
                transform: `scale(${state.row1IconScale})`,
              }}
            >
              <TikTokBadgeIcon className="h-[30px] w-[30px]" />
            </div>
            <div
              className="flex items-baseline whitespace-nowrap"
              style={{ transform: 'scaleX(1.13)', transformOrigin: 'left center' }}
            >
              <span
                className="font-stage-wide stage-red-num italic font-extrabold"
                style={{
                  fontSize: '34px',
                  lineHeight: 1,
                  marginRight: '10px',
                  letterSpacing: '-0.01em',
                }}
              >
                {config.metric1Value}
              </span>
              <span
                className="font-stage-wide italic font-extrabold text-[#0b0b0b]"
                style={{
                  fontSize: '27px',
                  lineHeight: 1,
                  letterSpacing: '0.005em',
                }}
              >
                {config.metric1Unit}
              </span>
            </div>
          </div>
        )}

        {/* Row 2: YouTube Shorts 50 billion/ daily (text f=146, icon f=149) */}
        {state.row2TextVisible && (
          <div
            className="flex items-center"
            style={{
              height: '36px',
              marginBottom: '11px',
              transform: `translate3d(${state.row2OffsetX}px, 0, 0)`,
            }}
          >
            <div
              className="flex shrink-0 items-center justify-center"
              style={{
                width: '32px',
                height: '32px',
                marginRight: '10px',
                opacity: state.row2IconVisible ? 1 : 0,
              }}
            >
              <YouTubeShortsIcon className="h-[30px] w-[30px]" />
            </div>
            <div
              className="flex items-baseline whitespace-nowrap"
              style={{ transform: 'scaleX(1.13)', transformOrigin: 'left center' }}
            >
              <span
                className="font-stage-wide stage-red-num italic font-extrabold"
                style={{
                  fontSize: '34px',
                  lineHeight: 1,
                  marginRight: '10px',
                  letterSpacing: '-0.01em',
                }}
              >
                {config.metric2Value}
              </span>
              <span
                className="font-stage-wide italic font-extrabold text-[#0b0b0b]"
                style={{
                  fontSize: '27px',
                  lineHeight: 1,
                  letterSpacing: '0.005em',
                }}
              >
                {config.metric2Unit}
              </span>
            </div>
          </div>
        )}

        {/* Row 3: Instagram 200 billion/ daily (f=203) */}
        {state.row3Visible && (
          <div
            className="flex items-center"
            style={{
              height: '36px',
              transform: `translate3d(0, ${state.row3OffsetY}px, 0)`,
            }}
          >
            <div
              className="flex shrink-0 items-center justify-center"
              style={{
                width: '32px',
                height: '32px',
                marginRight: '10px',
                transform: `scale(${state.row3IconScale})`,
              }}
            >
              <InstagramOutlineIcon className="h-[29px] w-[29px]" />
            </div>
            <div
              className="flex items-baseline whitespace-nowrap"
              style={{ transform: 'scaleX(1.13)', transformOrigin: 'left center' }}
            >
              <span
                className="font-stage-wide stage-red-num italic font-extrabold"
                style={{
                  fontSize: '34px',
                  lineHeight: 1,
                  marginRight: '10px',
                  letterSpacing: '-0.01em',
                }}
              >
                {config.metric3Value}
              </span>
              <span
                className="font-stage-wide italic font-extrabold text-[#0b0b0b]"
                style={{
                  fontSize: '27px',
                  lineHeight: 1,
                  letterSpacing: '0.005em',
                }}
              >
                {config.metric3Unit}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Persistent bottom year "2023" */}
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
    </div>
  );
};
