import React from 'react';
import { FPS, TOTAL_FRAMES } from '../types/project';
import { SCENES, formatSeconds, getSceneAtTime } from '../utils/timeline';

interface TimelinePanelProps {
  timeSec: number;
  onJumpToTime: (timeSec: number) => void;
}

export const TimelinePanel: React.FC<TimelinePanelProps> = ({
  timeSec,
  onJumpToTime,
}) => {
  const activeScene = getSceneAtTime(timeSec);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-zinc-100">
            Frame-Accurate Shot Breakdown
          </h2>
          <p className="mt-1 text-sm text-zinc-400">
            Measured at 30 fps across all 330 frames of the 11.00-second reference clip.
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs text-zinc-400 font-studio-mono">
          <span>1280 × 720</span>
          <span aria-hidden="true">·</span>
          <span>30 fps</span>
          <span aria-hidden="true">·</span>
          <span>330 frames</span>
        </div>
      </div>

      {/* Visual multi-scene bar */}
      <div className="space-y-2">
        <div className="flex h-12 w-full overflow-hidden rounded-lg border border-white/10">
          {SCENES.map((scene) => {
            const widthPct = ((scene.endFrame - scene.startFrame) / TOTAL_FRAMES) * 100;
            const isActive = scene.id === activeScene.id;
            return (
              <button
                key={scene.id}
                type="button"
                onClick={() => onJumpToTime(scene.jumpTime)}
                style={{ width: `${widthPct}%` }}
                className={`group relative flex h-full flex-col justify-between border-r border-black/40 px-2.5 py-1.5 text-left transition-colors last:border-r-0 cursor-pointer ${
                  isActive
                    ? 'bg-[#d61128] text-white'
                    : 'bg-zinc-900 text-zinc-300 hover:bg-zinc-800'
                }`}
                title={`Jump to ${scene.title} (${formatSeconds(scene.jumpTime)})`}
              >
                <span className="font-studio-mono truncate text-[10px] opacity-80">
                  0{scene.index}
                </span>
                <span className="truncate text-[11px] font-medium">
                  {scene.title}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Scene rows table */}
      <div className="divide-y divide-white/10 border-t border-b border-white/10">
        {SCENES.map((scene) => {
          const isActive = scene.id === activeScene.id;
          const duration = (scene.endFrame - scene.startFrame) / FPS;

          return (
            <div
              key={scene.id}
              className={`grid grid-cols-1 gap-4 py-5 transition-colors md:grid-cols-12 md:items-start ${
                isActive ? 'bg-white/[0.03] -mx-4 px-4 rounded-md' : ''
              }`}
            >
              <div className="md:col-span-2">
                <div className="font-studio-mono text-xs text-zinc-400">
                  0{scene.index} · {formatSeconds(scene.startTime)}–{formatSeconds(scene.endTime)}
                </div>
                <div className="font-studio-mono mt-1 text-[11px] text-zinc-500">
                  f{String(scene.startFrame).padStart(3, '0')}–f{String(scene.endFrame - 1).padStart(3, '0')} ({duration.toFixed(2)}s)
                </div>
              </div>

              <div className="md:col-span-4 space-y-1">
                <h3 className="text-sm font-semibold text-zinc-100">
                  {scene.title}
                </h3>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  {scene.subtitle}
                </p>
                <p className="text-xs text-zinc-500 pt-1">
                  {scene.typography}
                </p>
              </div>

              <div className="md:col-span-4 space-y-2">
                <p className="text-xs leading-relaxed text-zinc-300">
                  {scene.notes}
                </p>
                <div className="flex items-center gap-4 text-[11px] text-zinc-400 font-studio-mono">
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      className="inline-block h-2.5 w-2.5 rounded-xs border border-white/20"
                      style={{ backgroundColor: scene.backgroundHex }}
                      aria-hidden="true"
                    />
                    {scene.backgroundHex}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      className="inline-block h-2.5 w-2.5 rounded-xs border border-white/20"
                      style={{ backgroundColor: scene.accentHex }}
                      aria-hidden="true"
                    />
                    {scene.accentHex}
                  </span>
                </div>
              </div>

              <div className="flex md:col-span-2 md:justify-end">
                <button
                  type="button"
                  onClick={() => onJumpToTime(scene.jumpTime)}
                  className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#d61128] text-white'
                      : 'border border-white/15 text-zinc-200 hover:bg-white/10'
                  }`}
                >
                  {isActive ? 'Active Scene' : 'Jump to Frame'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
