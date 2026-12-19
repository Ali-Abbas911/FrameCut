import React from 'react';
import { RotateCcw } from 'lucide-react';
import { DEFAULT_CONFIG, ReconstructionConfig } from '../types/project';

interface InspectorPanelProps {
  config: ReconstructionConfig;
  onChange: (next: ReconstructionConfig) => void;
  onReset: () => void;
}

export const InspectorPanel: React.FC<InspectorPanelProps> = ({
  config,
  onChange,
  onReset,
}) => {
  const update = <K extends keyof ReconstructionConfig>(
    key: K,
    value: ReconstructionConfig[K],
  ) => {
    onChange({ ...config, [key]: value });
  };

  const isDirty = JSON.stringify(config) !== JSON.stringify(DEFAULT_CONFIG);

  return (
    <aside className="space-y-6 border-t border-white/10 pt-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-zinc-100">Stage Controls</h2>
        {isDirty && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" />
            Reset
          </button>
        )}
      </div>

      {/* Overlays */}
      <div className="space-y-4 border-b border-white/10 pb-5">
        <label className="block space-y-2 text-xs text-zinc-300">
          <div className="flex items-center justify-between">
            <span>CRT Scanlines</span>
            <span className="font-studio-mono text-zinc-400">
              {Math.round(config.scanlineIntensity * 100)}%
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={150}
            step={5}
            value={Math.round(config.scanlineIntensity * 100)}
            onChange={(e) => update('scanlineIntensity', Number(e.target.value) / 100)}
            className="studio-range w-full"
          />
        </label>

        <label className="flex items-center justify-between text-xs text-zinc-300 cursor-pointer">
          <span>Reference Audio Track</span>
          <input
            type="checkbox"
            checked={config.audioEnabled}
            onChange={(e) => update('audioEnabled', e.target.checked)}
            className="h-4 w-4 accent-[#d61128] cursor-pointer"
          />
        </label>

        <label className="flex items-center justify-between text-xs text-zinc-300 cursor-pointer">
          <span>Reference Watermark</span>
          <input
            type="checkbox"
            checked={config.showWatermark}
            onChange={(e) => update('showWatermark', e.target.checked)}
            className="h-4 w-4 accent-[#d61128] cursor-pointer"
          />
        </label>
      </div>

      {/* Live Copy Overrides */}
      <div className="space-y-3">
        <h3 className="text-xs font-medium text-zinc-400">On-Screen Copy</h3>

        <label className="block space-y-1 text-xs">
          <span className="text-zinc-400">Hook Word</span>
          <input
            type="text"
            value={config.attentionWord}
            onChange={(e) => update('attentionWord', e.target.value)}
            className="w-full rounded border border-white/15 bg-white/[0.04] px-2.5 py-1.5 text-xs text-zinc-100 focus:border-[#d61128] focus:outline-none"
          />
        </label>

        <label className="block space-y-1 text-xs">
          <span className="text-zinc-400">Metrics Heading</span>
          <input
            type="text"
            value={config.dailyHeading}
            onChange={(e) => update('dailyHeading', e.target.value)}
            className="w-full rounded border border-white/15 bg-white/[0.04] px-2.5 py-1.5 text-xs text-zinc-100 focus:border-[#d61128] focus:outline-none"
          />
        </label>

        <div className="grid grid-cols-3 gap-2">
          <label className="block space-y-1 text-xs">
            <span className="text-zinc-400">TikTok</span>
            <input
              type="text"
              value={config.metric1Value}
              onChange={(e) => update('metric1Value', e.target.value)}
              className="font-studio-mono w-full rounded border border-white/15 bg-white/[0.04] px-2 py-1.5 text-xs text-zinc-100 focus:border-[#d61128] focus:outline-none"
            />
          </label>
          <label className="block space-y-1 text-xs">
            <span className="text-zinc-400">Shorts</span>
            <input
              type="text"
              value={config.metric2Value}
              onChange={(e) => update('metric2Value', e.target.value)}
              className="font-studio-mono w-full rounded border border-white/15 bg-white/[0.04] px-2 py-1.5 text-xs text-zinc-100 focus:border-[#d61128] focus:outline-none"
            />
          </label>
          <label className="block space-y-1 text-xs">
            <span className="text-zinc-400">Reels</span>
            <input
              type="text"
              value={config.metric3Value}
              onChange={(e) => update('metric3Value', e.target.value)}
              className="font-studio-mono w-full rounded border border-white/15 bg-white/[0.04] px-2 py-1.5 text-xs text-zinc-100 focus:border-[#d61128] focus:outline-none"
            />
          </label>
        </div>

        <label className="block space-y-1 text-xs">
          <span className="text-zinc-400">Closing Headline</span>
          <input
            type="text"
            value={config.shortFormTitle}
            onChange={(e) => update('shortFormTitle', e.target.value)}
            className="w-full rounded border border-white/15 bg-white/[0.04] px-2.5 py-1.5 text-xs text-zinc-100 focus:border-[#d61128] focus:outline-none"
          />
        </label>

        <div className="grid grid-cols-3 gap-2">
          <label className="col-span-2 block space-y-1 text-xs">
            <span className="text-zinc-400">Hashtag</span>
            <input
              type="text"
              value={config.shortFormTag}
              onChange={(e) => update('shortFormTag', e.target.value)}
              className="font-stage-type w-full rounded border border-white/15 bg-white/[0.04] px-2 py-1.5 text-xs text-zinc-100 focus:border-[#d61128] focus:outline-none"
            />
          </label>
          <label className="block space-y-1 text-xs">
            <span className="text-zinc-400">Year</span>
            <input
              type="text"
              value={config.yearLabel}
              onChange={(e) => update('yearLabel', e.target.value)}
              className="font-studio-mono w-full rounded border border-white/15 bg-white/[0.04] px-2 py-1.5 text-xs text-zinc-100 focus:border-[#d61128] focus:outline-none"
            />
          </label>
        </div>
      </div>

      {/* Shortcuts guide */}
      <div className="border-t border-white/10 pt-4 text-[11px] text-zinc-500 space-y-1">
        <div className="flex justify-between">
          <span>Play / Pause</span>
          <span className="font-studio-mono text-zinc-400">Space</span>
        </div>
        <div className="flex justify-between">
          <span>Step ±1 frame</span>
          <span className="font-studio-mono text-zinc-400">← / →</span>
        </div>
        <div className="flex justify-between">
          <span>Jump scene 1–5</span>
          <span className="font-studio-mono text-zinc-400">1–5</span>
        </div>
        <div className="flex justify-between">
          <span>Toggle Compare</span>
          <span className="font-studio-mono text-zinc-400">C</span>
        </div>
      </div>
    </aside>
  );
};
