import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  CompareMode,
  REFERENCE_VIDEO_URL,
  ReconstructionConfig,
} from '../types/project';
import { ReconstructionStage } from './ReconstructionStage';

interface CompareViewerProps {
  timeSec: number;
  isPlaying: boolean;
  config: ReconstructionConfig;
  compareMode: CompareMode;
  onCompareModeChange: (mode: CompareMode) => void;
}

const MODES: { id: CompareMode; label: string }[] = [
  { id: 'split', label: 'Split Wipe' },
  { id: 'side-by-side', label: 'Side by Side' },
  { id: 'onion', label: 'Onion Skin' },
  { id: 'diff', label: 'Difference' },
];

export const CompareViewer: React.FC<CompareViewerProps> = ({
  timeSec,
  isPlaying,
  config,
  compareMode,
  onCompareModeChange,
}) => {
  const [splitPct, setSplitPct] = useState(50);
  const [onionOpacity, setOnionOpacity] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Sync reference video strictly to studio playhead
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const clamped = Math.max(0, Math.min(10.96, timeSec));
    if (isPlaying) {
      if (Math.abs(video.currentTime - clamped) > 0.16) {
        video.currentTime = clamped;
      }
      if (video.paused) {
        video.play().catch(() => {});
      }
    } else {
      if (!video.paused) video.pause();
      if (Math.abs(video.currentTime - clamped) > 0.025) {
        video.currentTime = clamped;
      }
    }
  }, [timeSec, isPlaying, compareMode]);

  const updateSplitFromClientX = useCallback((clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSplitPct(Math.max(2, Math.min(98, pct)));
  }, []);

  useEffect(() => {
    if (!isDragging) return;
    const onMove = (e: PointerEvent) => updateSplitFromClientX(e.clientX);
    const onUp = () => setIsDragging(false);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [isDragging, updateSplitFromClientX]);

  return (
    <div className="space-y-4">
      {/* Sub-toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-3">
        <div
          className="inline-flex items-center gap-1 rounded-md bg-white/[0.05] p-1"
          role="tablist"
          aria-label="Comparison modes"
        >
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              role="tab"
              aria-selected={compareMode === m.id}
              onClick={() => onCompareModeChange(m.id)}
              className={`whitespace-nowrap shrink-0 rounded px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                compareMode === m.id
                  ? 'bg-[#f4f4f5] text-[#0c0c0e]'
                  : 'text-zinc-400 hover:text-zinc-100'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        {compareMode === 'onion' && (
          <label className="flex items-center gap-3 text-xs text-zinc-400">
            <span className="whitespace-nowrap">Overlay Opacity</span>
            <input
              type="range"
              min={0}
              max={100}
              value={onionOpacity}
              onChange={(e) => setOnionOpacity(Number(e.target.value))}
              className="studio-range w-28"
              aria-label="Reference overlay opacity"
            />
            <span className="font-studio-mono w-9 text-right text-zinc-200">
              {onionOpacity}%
            </span>
          </label>
        )}

        {compareMode === 'split' && (
          <div className="flex items-center gap-3 text-xs text-zinc-400">
            <span>Left: Reconstructed</span>
            <span aria-hidden="true">·</span>
            <span>Right: Reference</span>
            <span aria-hidden="true">·</span>
            <span className="font-studio-mono text-zinc-200">{Math.round(splitPct)}%</span>
          </div>
        )}

        {compareMode === 'diff' && (
          <p className="text-xs text-zinc-400">
            Matching pixels appear dark; offset geometry highlights bright.
          </p>
        )}
      </div>

      {/* Mode views */}
      {compareMode === 'side-by-side' ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span className="font-medium text-zinc-200">Reconstructed Output</span>
              <span className="font-studio-mono">1280 × 720</span>
            </div>
            <div className="overflow-hidden rounded-lg border border-white/10 bg-black">
              <ReconstructionStage
                timeSec={timeSec}
                isPlaying={isPlaying}
                config={config}
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span className="font-medium text-zinc-200">Reference Video</span>
              <span className="font-studio-mono">Ref_Clip_23s_to_34s</span>
            </div>
            <div className="aspect-video overflow-hidden rounded-lg border border-white/10 bg-black">
              <video
                ref={videoRef}
                src={REFERENCE_VIDEO_URL}
                muted
                playsInline
                preload="auto"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      ) : (
        <div
          ref={containerRef}
          className="relative mx-auto aspect-video w-full max-w-[1060px] overflow-hidden rounded-lg border border-white/10 bg-black select-none shadow-2xl"
          onPointerDown={(e) => {
            if (compareMode !== 'split') return;
            setIsDragging(true);
            updateSplitFromClientX(e.clientX);
          }}
        >
          {/* Base layer: Reference video */}
          <video
            ref={videoRef}
            src={REFERENCE_VIDEO_URL}
            muted
            playsInline
            preload="auto"
            className="absolute inset-0 h-full w-full object-cover"
          />

          {/* Top layer: Reconstructed stage */}
          <div
            className="absolute inset-0"
            style={
              compareMode === 'split'
                ? { clipPath: `inset(0 ${100 - splitPct}% 0 0)` }
                : compareMode === 'onion'
                  ? { opacity: onionOpacity / 100 }
                  : { mixBlendMode: 'difference' }
            }
          >
            <ReconstructionStage
              timeSec={timeSec}
              isPlaying={isPlaying}
              config={config}
            />
          </div>

          {/* Draggable divider handle for split wipe */}
          {compareMode === 'split' && (
            <div
              className="absolute inset-y-0 z-10 w-[2px] -translate-x-1/2 cursor-ew-resize bg-white shadow-[0_0_12px_rgba(0,0,0,0.85)]"
              style={{ left: `${splitPct}%` }}
            >
              <button
                type="button"
                aria-label="Drag split comparison divider"
                className="absolute top-1/2 left-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/60 bg-[#0c0c0e]/90 text-xs font-semibold text-white shadow-lg focus-visible:outline-2 focus-visible:outline-[#d61128]"
              >
                ↔
              </button>
            </div>
          )}

          {/* Clean unboxed corner labels */}
          <div className="pointer-events-none absolute bottom-3 left-3 text-[11px] font-medium text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]">
            {compareMode === 'diff'
              ? 'Difference Blend'
              : compareMode === 'onion'
                ? `Reconstructed (${onionOpacity}%)`
                : 'Reconstructed'}
          </div>
          {compareMode === 'split' && (
            <div className="pointer-events-none absolute right-3 bottom-3 text-[11px] font-medium text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]">
              Reference
            </div>
          )}
        </div>
      )}
    </div>
  );
};
