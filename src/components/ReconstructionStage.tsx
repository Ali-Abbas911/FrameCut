import React, { useEffect, useRef, useState } from 'react';
import {
  ReconstructionConfig,
  STAGE_HEIGHT,
  STAGE_WIDTH,
} from '../types/project';
import { getSceneAtTime } from '../utils/timeline';
import { AttentionTitleScene } from './scenes/AttentionTitleScene';
import { DailyViewsScene } from './scenes/DailyViewsScene';
import { FilmGateScene } from './scenes/FilmGateScene';
import { ShortFormScene } from './scenes/ShortFormScene';
import { SplitHookScene } from './scenes/SplitHookScene';

interface ReconstructionStageProps {
  timeSec: number;
  isPlaying: boolean;
  config: ReconstructionConfig;
  className?: string;
}

/**
 * Scales an exact 1280x720 logical stage responsively to fill any container
 * without altering typography ratios, pixel coordinates, or icon alignments.
 */
export const ReconstructionStage: React.FC<ReconstructionStageProps> = ({
  timeSec,
  isPlaying,
  config,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateScale = () => {
      const { width, height } = el.getBoundingClientRect();
      if (width > 0 && height > 0) {
        setScale(Math.min(width / STAGE_WIDTH, height / STAGE_HEIGHT));
      }
    };

    updateScale();
    const ro = new ResizeObserver(updateScale);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const activeScene = getSceneAtTime(timeSec);

  return (
    <div
      ref={containerRef}
      data-testid="reconstruction-stage"
      data-scene={activeScene.id}
      className={`relative aspect-video w-full overflow-hidden bg-[#0a0a0c] ${className}`}
    >
      <div
        className="absolute top-1/2 left-1/2 overflow-hidden"
        style={{
          width: `${STAGE_WIDTH}px`,
          height: `${STAGE_HEIGHT}px`,
          transform: `translate(-50%, -50%) scale(${scale})`,
          transformOrigin: 'center center',
        }}
      >
        {activeScene.id === 'split-hook' && (
          <SplitHookScene timeSec={timeSec} config={config} />
        )}
        {activeScene.id === 'attention-title' && (
          <AttentionTitleScene timeSec={timeSec} config={config} />
        )}
        {activeScene.id === 'daily-views' && (
          <DailyViewsScene timeSec={timeSec} config={config} />
        )}
        {activeScene.id === 'short-form' && (
          <ShortFormScene timeSec={timeSec} config={config} />
        )}
        {activeScene.id === 'film-gate' && (
          <FilmGateScene
            timeSec={timeSec}
            isPlaying={isPlaying}
            scanlineIntensity={config.scanlineIntensity}
          />
        )}

        {/* Global CRT scanline overlay (matched to measured luminance ripple) */}
        {config.scanlineIntensity > 0 && activeScene.id !== 'film-gate' && (
          <div
            className="stage-scanlines absolute inset-0"
            style={{
              opacity:
                activeScene.id === 'split-hook'
                  ? Math.min(1, config.scanlineIntensity * 0.55)
                  : Math.min(1.5, config.scanlineIntensity),
            }}
          />
        )}

        {/* Optional Reference watermark (fiverr.) top-right */}
        {config.showWatermark && (
          <div
            className="pointer-events-none absolute select-none font-bold tracking-tight"
            style={{
              top: '12px',
              right: '14px',
              fontSize: '26px',
              lineHeight: 1,
              color: '#ffffff',
              opacity:
                activeScene.id === 'split-hook' || activeScene.id === 'film-gate'
                  ? 0.85
                  : 0.92,
              textShadow:
                activeScene.id === 'split-hook' || activeScene.id === 'film-gate'
                  ? '0 1px 4px rgba(0,0,0,0.4)'
                  : '0 0 2px rgba(0,0,0,0.18)',
            }}
          >
            fiverr<span className="text-[18px]">.</span>
          </div>
        )}
      </div>
    </div>
  );
};
